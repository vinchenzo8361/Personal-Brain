import { db } from './database.js';

/**
 * Coordinates automatic (debounced) and manual saving to IndexedDB.
 *
 * Guarantees:
 * - Only modified records are written (avoids rewriting hundreds of unchanged items).
 * - Reports `saved` ONLY after the IndexedDB transaction genuinely resolves.
 * - On failure, keeps failed items queued so clicking "Retry" actually saves them.
 * - Exposes `hasPendingChanges()` for the browser close warning safeguard.
 */

export function createSaveManager(database = db, options = {}) {
  const debounceMs = options.debounceMs ?? 800;

  const dirty = {
    nodes: new Map(),
    connections: new Map(),
    documents: new Map(),
    documentLinks: new Map(),
    pathways: new Map(),
    suggestions: new Map(),
  };

  let timerId = null;
  let inFlight = false;
  let status = 'saved'; // 'unsaved' | 'saving' | 'saved' | 'error'
  let lastSavedAt = null;
  let lastError = null;
  const listeners = new Set();

  function getPendingCount() {
    return (
      dirty.nodes.size +
      dirty.connections.size +
      dirty.documents.size +
      dirty.documentLinks.size +
      dirty.pathways.size +
      dirty.suggestions.size
    );
  }

  function snapshot() {
    return {
      status,
      pendingCount: getPendingCount(),
      lastSavedAt,
      lastError,
      inFlight,
    };
  }

  function notify() {
    const snap = snapshot();
    for (const listener of listeners) {
      listener(snap);
    }
  }

  function clearTimer() {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function scheduleAutosave() {
    clearTimer();
    timerId = setTimeout(() => {
      timerId = null;
      void flushNow();
    }, debounceMs);
  }

  function markDirty(tableName, record) {
    if (!dirty[tableName] || !record?.id) return;
    dirty[tableName].set(record.id, record);
    if (!inFlight) {
      status = 'unsaved';
    }
    notify();
    scheduleAutosave();
  }

  async function flushNow() {
    clearTimer();

    if (inFlight) {
      // Wait for current write to settle; any newly queued items remain dirty
      return snapshot();
    }

    if (getPendingCount() === 0) {
      if (status !== 'error') {
        status = 'saved';
        notify();
      }
      return snapshot();
    }

    // Grab current batch while allowing further edits to queue separately
    const batch = {
      nodes: [...dirty.nodes.values()],
      connections: [...dirty.connections.values()],
      documents: [...dirty.documents.values()],
      documentLinks: [...dirty.documentLinks.values()],
      pathways: [...dirty.pathways.values()],
      suggestions: [...dirty.suggestions.values()],
    };

    // Clear captured IDs optimistically only for matching object refs; restore on failure
    const clearMatched = (map, items) => {
      for (const item of items) {
        if (map.get(item.id) === item) map.delete(item.id);
      }
    };

    clearMatched(dirty.nodes, batch.nodes);
    clearMatched(dirty.connections, batch.connections);
    clearMatched(dirty.documents, batch.documents);
    clearMatched(dirty.documentLinks, batch.documentLinks);
    clearMatched(dirty.pathways, batch.pathways);
    clearMatched(dirty.suggestions, batch.suggestions);

    inFlight = true;
    status = 'saving';
    lastError = null;
    notify();

    try {
      await database.transaction(
        'rw',
        [
          database.nodes,
          database.connections,
          database.documents,
          database.documentLinks,
          database.pathways,
          database.suggestions,
        ],
        async () => {
          if (batch.nodes.length) await database.nodes.bulkPut(batch.nodes);
          if (batch.connections.length) await database.connections.bulkPut(batch.connections);
          if (batch.documents.length) await database.documents.bulkPut(batch.documents);
          if (batch.documentLinks.length) await database.documentLinks.bulkPut(batch.documentLinks);
          if (batch.pathways.length) await database.pathways.bulkPut(batch.pathways);
          if (batch.suggestions.length) await database.suggestions.bulkPut(batch.suggestions);
        }
      );

      inFlight = false;
      lastSavedAt = new Date().toISOString();

      if (getPendingCount() > 0) {
        // More edits arrived during the transaction — save them right after
        status = 'unsaved';
        notify();
        scheduleAutosave();
      } else {
        status = 'saved';
        notify();
      }
    } catch (error) {
      inFlight = false;
      lastError = error?.message || 'IndexedDB write failed.';
      status = 'error';

      // Restore failed items back to dirty queue so retry never loses edits
      const restore = (map, items) => {
        for (const item of items) {
          if (!map.has(item.id)) map.set(item.id, item);
        }
      };

      restore(dirty.nodes, batch.nodes);
      restore(dirty.connections, batch.connections);
      restore(dirty.documents, batch.documents);
      restore(dirty.documentLinks, batch.documentLinks);
      restore(dirty.pathways, batch.pathways);
      restore(dirty.suggestions, batch.suggestions);

      notify();
    }

    return snapshot();
  }

  return {
    markDirty,
    flushNow,
    getSnapshot: snapshot,
    hasPendingChanges: () => inFlight || getPendingCount() > 0,
    subscribe(listener) {
      listeners.add(listener);
      listener(snapshot());
      return () => listeners.delete(listener);
    },
    dispose() {
      clearTimer();
      listeners.clear();
    },
  };
}
