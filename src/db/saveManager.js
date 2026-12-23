import { db } from './database.js';

/**
 * Coordinates automatic (debounced) and manual saving to IndexedDB.
 *
 * Supports both upserts and deletions atomically in the same transaction.
 * Reports `saved` ONLY after the IndexedDB transaction genuinely resolves.
 * Failed batches stay queued so Retry never loses edits.
 */

const TABLES = [
  'nodes',
  'connections',
  'documents',
  'documentLinks',
  'pathways',
  'suggestions',
];

export function createSaveManager(database = db, options = {}) {
  const debounceMs = options.debounceMs ?? 800;

  const dirty = Object.fromEntries(TABLES.map((t) => [t, new Map()]));
  const deleted = Object.fromEntries(TABLES.map((t) => [t, new Set()]));

  let timerId = null;
  let inFlight = false;
  let status = 'saved'; // 'unsaved' | 'saving' | 'saved' | 'error'
  let lastSavedAt = null;
  let lastError = null;
  const listeners = new Set();

  function getPendingCount() {
    let total = 0;
    for (const t of TABLES) {
      total += dirty[t].size + deleted[t].size;
    }
    return total;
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
    deleted[tableName].delete(record.id);
    dirty[tableName].set(record.id, record);
    if (!inFlight) status = 'unsaved';
    notify();
    scheduleAutosave();
  }

  function markDeleted(tableName, id) {
    if (!deleted[tableName] || !id) return;
    dirty[tableName].delete(id);
    deleted[tableName].add(id);
    if (!inFlight) status = 'unsaved';
    notify();
    scheduleAutosave();
  }

  async function flushNow() {
    clearTimer();

    if (inFlight) {
      return snapshot();
    }

    if (getPendingCount() === 0) {
      if (status !== 'error') {
        status = 'saved';
        notify();
      }
      return snapshot();
    }

    const batchPut = {};
    const batchDel = {};

    for (const t of TABLES) {
      batchPut[t] = [...dirty[t].values()];
      batchDel[t] = [...deleted[t].values()];

      for (const item of batchPut[t]) {
        if (dirty[t].get(item.id) === item) dirty[t].delete(item.id);
      }
      for (const id of batchDel[t]) {
        deleted[t].delete(id);
      }
    }

    inFlight = true;
    status = 'saving';
    lastError = null;
    notify();

    try {
      await database.transaction(
        'rw',
        TABLES.map((t) => database[t]),
        async () => {
          for (const t of TABLES) {
            if (batchPut[t].length) await database[t].bulkPut(batchPut[t]);
            if (batchDel[t].length) await database[t].bulkDelete(batchDel[t]);
          }
        }
      );

      inFlight = false;
      lastSavedAt = new Date().toISOString();

      if (getPendingCount() > 0) {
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

      for (const t of TABLES) {
        for (const item of batchPut[t]) {
          if (!dirty[t].has(item.id) && !deleted[t].has(item.id)) {
            dirty[t].set(item.id, item);
          }
        }
        for (const id of batchDel[t]) {
          if (!dirty[t].has(id)) {
            deleted[t].add(id);
          }
        }
      }

      notify();
    }

    return snapshot();
  }

  return {
    markDirty,
    markDeleted,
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
