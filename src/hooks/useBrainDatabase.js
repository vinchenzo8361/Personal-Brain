import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteTrashEntry, saveTrashEntry } from '../db/repositories/metaRepo.js';
import { createSaveManager } from '../db/saveManager.js';
import { initializeBrainDatabase } from '../db/seedDatabase.js';
import {
  computeResetNodePositions,
  findRadialSlot,
  settleLocalNodes,
} from '../features/network/layoutEngine.js';
import {
  deriveSourceTitleFromUrl,
  normalizeUrl,
} from '../features/knowledge/linkExtractor.js';
import { createConnection, createNode } from '../models/factories.js';
import { createId } from '../utils/id.js';

/**
 * Connects React state to IndexedDB (Dexie.js) with automatic debounced saving,
 * explicit manual Save / Retry, creation batches, connection editing,
 * safe deletion with trash snapshots, and undo recovery.
 */
export function useBrainDatabase() {
  const saveManagerRef = useRef(null);
  const nodesRef = useRef([]);
  const connsRef = useRef([]);

  const [loadState, setLoadState] = useState('loading');
  const [loadError, setLoadError] = useState(null);
  const [storagePersistence, setStoragePersistence] = useState('unsupported');

  const [nodes, setNodes] = useState([]);
  const [connections, setConnections] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [documentLinks, setDocumentLinks] = useState([]);
  const [pathways, setPathways] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [undoEntry, setUndoEntry] = useState(null);

  const [saveState, setSaveState] = useState({
    status: 'saved',
    pendingCount: 0,
    lastSavedAt: null,
    lastError: null,
    inFlight: false,
  });

  const commitState = useCallback((nextNodes, nextConns) => {
    if (nextNodes) {
      nodesRef.current = nextNodes;
      setNodes(nextNodes);
    }
    if (nextConns) {
      connsRef.current = nextConns;
      setConnections(nextConns);
    }
  }, []);

  const loadFromDatabase = useCallback(async () => {
    setLoadState('loading');
    setLoadError(null);
    try {
      const loaded = await initializeBrainDatabase();
      nodesRef.current = loaded.nodes;
      connsRef.current = loaded.connections;
      setNodes(loaded.nodes);
      setConnections(loaded.connections);
      setDocuments(loaded.documents);
      setDocumentLinks(loaded.documentLinks);
      setPathways(loaded.pathways);
      setSuggestions(loaded.suggestions);
      setStoragePersistence(loaded.storagePersistence);
      setLoadState('ready');
    } catch (error) {
      setLoadError(error?.message || 'Could not open local IndexedDB database.');
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    const manager = createSaveManager();
    saveManagerRef.current = manager;
    const unsubscribe = manager.subscribe(setSaveState);
    void loadFromDatabase();

    const handleBeforeUnload = (event) => {
      if (manager.hasPendingChanges()) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      unsubscribe();
      manager.dispose();
    };
  }, [loadFromDatabase]);

  // Helper: find an existing source node matching a normalized URL
  function findSourceByUrl(list, rawUrl) {
    const target = normalizeUrl(rawUrl).toLowerCase();
    if (!target) return null;
    return (
      list.find(
        (n) =>
          n.type === 'source' &&
          normalizeUrl(n.sourceMeta?.url).toLowerCase() === target
      ) || null
    );
  }

  /**
   * Batch-creates one or more knowledge entries (plus any inline new topics/subtopics,
   * optional extracted Source nodes from pasted URLs, primary `part_of` links, and
   * extra cross-topic links). Existing nodes keep their coordinates strictly untouched.
   */
  const addKnowledgeBatch = useCallback(
    async (items) => {
      if (!items?.length) return [];

      let workingNodes = [...nodesRef.current];
      let workingConns = [...connsRef.current];
      const createdNodes = [];
      const createdConns = [];
      const movingIds = [];

      const findNode = (id) => workingNodes.find((n) => n.id === id);

      const addNodeInternal = (nodeDef, preferredDistance) => {
        const parentNode = nodeDef.parentTopicId
          ? findNode(nodeDef.parentTopicId)
          : findNode('node-central');
        const slot =
          nodeDef.type === 'central'
            ? { x: 0, y: 0 }
            : findRadialSlot(parentNode, workingNodes, preferredDistance);

        const created = createNode({
          ...nodeDef,
          position: { x: slot.x, y: slot.y, locked: false },
          isSample: false,
        });
        workingNodes.push(created);
        createdNodes.push(created);
        movingIds.push(created.id);

        if (created.parentTopicId) {
          const edge = createConnection({
            sourceId: created.id,
            targetId: created.parentTopicId,
            relationshipType: 'part_of',
            note: '',
            origin: 'manual',
            isSample: false,
          });
          workingConns.push(edge);
          createdConns.push(edge);
        }
        return created;
      };

      const addEdgeUnique = (sourceId, targetId, relationshipType, note = '') => {
        if (!sourceId || !targetId || sourceId === targetId) return;
        const exists = workingConns.some(
          (c) =>
            c.sourceId === sourceId &&
            c.targetId === targetId &&
            c.relationshipType === relationshipType
        );
        if (exists) return;
        const edge = createConnection({
          sourceId,
          targetId,
          relationshipType,
          note,
          origin: 'manual',
          isSample: false,
        });
        workingConns.push(edge);
        createdConns.push(edge);
      };

      for (const item of items) {
        let parentId = item.parentTopicId || 'node-central';

        // Support creating a brand-new topic or subtopic inline inside Add Knowledge
        if (item.newTopicTitle?.trim()) {
          const topic = addNodeInternal(
            {
              type: 'topic',
              title: item.newTopicTitle.trim(),
              content: '',
              parentTopicId: 'node-central',
            },
            360
          );
          parentId = topic.id;
        }

        if (item.newSubtopicTitle?.trim()) {
          const sub = addNodeInternal(
            {
              type: 'subtopic',
              title: item.newSubtopicTitle.trim(),
              content: '',
              parentTopicId: parentId,
            },
            175
          );
          parentId = sub.id;
        }

        const isTopic = item.type === 'topic';
        const effectiveParent = isTopic ? 'node-central' : parentId;
        const dist = isTopic ? 360 : item.type === 'subtopic' ? 175 : 112;

        const node = addNodeInternal(
          {
            type: item.type || 'note',
            title: (item.title || '').trim() || 'Untitled entry',
            content: item.content || '',
            parentTopicId: effectiveParent,
            sourceMeta: item.type === 'source' ? item.sourceMeta : null,
          },
          dist
        );

        // Multi-topic links (creates real connections — zero duplicate nodes)
        if (Array.isArray(item.extraTopicIds)) {
          for (const extraId of item.extraTopicIds) {
            if (extraId && extraId !== effectiveParent && extraId !== node.id) {
              addEdgeUnique(node.id, extraId, 'related_to', '');
            }
          }
        }

        // Optional hyperlink extraction into separate Source nodes (original text untouched)
        if (item.extractUrls && Array.isArray(item.detectedUrls)) {
          for (const rawUrl of item.detectedUrls) {
            const url = normalizeUrl(rawUrl);
            if (!url) continue;
            let sourceNode = findSourceByUrl(workingNodes, url);
            if (!sourceNode) {
              sourceNode = addNodeInternal(
                {
                  type: 'source',
                  title: deriveSourceTitleFromUrl(url),
                  content: `External reference linked from "${node.title}".`,
                  parentTopicId: isTopic ? node.id : effectiveParent,
                  sourceMeta: {
                    url,
                    creator: '',
                    publicationInfo: '',
                    sourceKind: 'website',
                    personalNotes: '',
                  },
                },
                95
              );
            }
            addEdgeUnique(
              sourceNode.id,
              node.id,
              'supports',
              'Reference extracted from pasted link.'
            );
          }
        }
      }

      // Run fast local settle ONLY on the newly created nodes; existing nodes stay frozen
      workingNodes = settleLocalNodes(workingNodes, workingConns, movingIds);

      commitState(workingNodes, workingConns);

      if (saveManagerRef.current) {
        const finalById = new Map(workingNodes.map((n) => [n.id, n]));
        for (const n of createdNodes) {
          saveManagerRef.current.markDirty('nodes', finalById.get(n.id) || n);
        }
        for (const c of createdConns) {
          saveManagerRef.current.markDirty('connections', c);
        }
        await saveManagerRef.current.flushNow();
      }

      return createdNodes;
    },
    [commitState]
  );

  // Updates any field on an existing node (title, content, type, sourceMeta, parentTopicId)
  const updateNode = useCallback(
    (nodeId, patch) => {
      const prevNodes = nodesRef.current;
      const target = prevNodes.find((n) => n.id === nodeId);
      if (!target) return;

      const isCentral = target.type === 'central';
      const nextType = isCentral ? 'central' : (patch.type ?? target.type);
      const nextParent = isCentral
        ? null
        : (patch.parentTopicId !== undefined ? patch.parentTopicId : target.parentTopicId);

      const updated = {
        ...target,
        ...patch,
        type: nextType,
        parentTopicId: nextParent,
        sourceMeta:
          nextType === 'source'
            ? {
                url: '',
                creator: '',
                publicationInfo: '',
                sourceKind: 'website',
                personalNotes: '',
                ...(target.sourceMeta || {}),
                ...(patch.sourceMeta || {}),
              }
            : (patch.sourceMeta !== undefined ? patch.sourceMeta : target.sourceMeta),
        position: isCentral
          ? { x: 0, y: 0, locked: true }
          : (patch.position ?? target.position),
        updatedAt: new Date().toISOString(),
      };

      const nextNodes = prevNodes.map((n) => (n.id === nodeId ? updated : n));
      let nextConns = connsRef.current;

      // Keep primary structural `part_of` connection in sync if user moves parent branch
      if (!isCentral && patch.parentTopicId !== undefined && patch.parentTopicId !== target.parentTopicId) {
        const oldParentConn = nextConns.find(
          (c) =>
            c.sourceId === nodeId &&
            c.targetId === target.parentTopicId &&
            c.relationshipType === 'part_of'
        );
        if (oldParentConn) {
          nextConns = nextConns.filter((c) => c.id !== oldParentConn.id);
          saveManagerRef.current?.markDeleted('connections', oldParentConn.id);
        }
        if (nextParent) {
          const alreadyExists = nextConns.some(
            (c) =>
              c.sourceId === nodeId &&
              c.targetId === nextParent &&
              c.relationshipType === 'part_of'
          );
          if (!alreadyExists) {
            const newParentEdge = createConnection({
              sourceId: nodeId,
              targetId: nextParent,
              relationshipType: 'part_of',
              note: '',
              origin: 'manual',
              isSample: false,
            });
            nextConns = [...nextConns, newParentEdge];
            saveManagerRef.current?.markDirty('connections', newParentEdge);
          }
        }
      }

      commitState(nextNodes, nextConns);
      saveManagerRef.current?.markDirty('nodes', updated);
    },
    [commitState]
  );

  const moveNode = useCallback(
    (nodeId, nextPos) => {
      const prev = nodesRef.current;
      const target = prev.find((n) => n.id === nodeId);
      if (!target || target.type === 'central') return;

      const moved = {
        ...target,
        position: { x: nextPos.x, y: nextPos.y, locked: true },
        updatedAt: new Date().toISOString(),
      };
      commitState(
        prev.map((n) => (n.id === nodeId ? moved : n)),
        null
      );
      saveManagerRef.current?.markDirty('nodes', moved);
    },
    [commitState]
  );

  const addConnection = useCallback(
    ({ sourceId, targetId, relationshipType = 'related_to', note = '' }) => {
      if (!sourceId || !targetId || sourceId === targetId) return null;
      const exists = connsRef.current.some(
        (c) =>
          c.sourceId === sourceId &&
          c.targetId === targetId &&
          c.relationshipType === relationshipType
      );
      if (exists) return null;

      const conn = createConnection({
        sourceId,
        targetId,
        relationshipType,
        note,
        origin: 'manual',
        isSample: false,
      });
      commitState(null, [...connsRef.current, conn]);
      saveManagerRef.current?.markDirty('connections', conn);
      return conn;
    },
    [commitState]
  );

  const updateConnection = useCallback(
    (connId, patch) => {
      const target = connsRef.current.find((c) => c.id === connId);
      if (!target) return;
      const updated = {
        ...target,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      commitState(
        null,
        connsRef.current.map((c) => (c.id === connId ? updated : c))
      );
      saveManagerRef.current?.markDirty('connections', updated);
    },
    [commitState]
  );

  const deleteConnection = useCallback(
    (connId) => {
      const exists = connsRef.current.some((c) => c.id === connId);
      if (!exists) return;
      commitState(
        null,
        connsRef.current.filter((c) => c.id !== connId)
      );
      saveManagerRef.current?.markDeleted('connections', connId);
    },
    [commitState]
  );

  // Extracts a pasted URL from an existing node into a linked Source node (text untouched)
  const extractUrlAsSource = useCallback(
    async (nodeId, rawUrl) => {
      const hostNode = nodesRef.current.find((n) => n.id === nodeId);
      const url = normalizeUrl(rawUrl);
      if (!hostNode || !url) return null;

      let sourceNode = findSourceByUrl(nodesRef.current, url);
      if (!sourceNode) {
        const parentId =
          hostNode.type === 'topic' || hostNode.type === 'subtopic'
            ? hostNode.id
            : (hostNode.parentTopicId || 'node-central');
        const created = await addKnowledgeBatch([
          {
            type: 'source',
            title: deriveSourceTitleFromUrl(url),
            content: `External reference linked from "${hostNode.title}".`,
            parentTopicId: parentId,
            sourceMeta: {
              url,
              creator: '',
              publicationInfo: '',
              sourceKind: 'website',
              personalNotes: '',
            },
          },
        ]);
        sourceNode = created[0] || null;
      }

      if (sourceNode) {
        addConnection({
          sourceId: sourceNode.id,
          targetId: hostNode.id,
          relationshipType: 'supports',
          note: 'Reference extracted from link.',
        });
      }
      return sourceNode;
    },
    [addConnection, addKnowledgeBatch]
  );

  /**
   * Safe deletion supporting 3 strategies when deleting a node with children:
   * - 'preserve': delete node only; re-parent direct children to node's parent (or central)
   * - 'move':     delete node only; move direct children under `moveTargetId`
   * - 'cascade':  delete node AND all recursive descendants
   *
   * Stores a full snapshot in IndexedDB `trash` for Undo recovery.
   */
  const deleteNodeWithStrategy = useCallback(
    async (nodeId, strategy = 'preserve', moveTargetId = 'node-central') => {
      const prevNodes = nodesRef.current;
      const prevConns = connsRef.current;
      const target = prevNodes.find((n) => n.id === nodeId);
      if (!target || target.type === 'central') return false;

      // Gather recursive descendants safely
      const childrenByParent = new Map();
      for (const n of prevNodes) {
        if (!n.parentTopicId) continue;
        const list = childrenByParent.get(n.parentTopicId) || [];
        list.push(n);
        childrenByParent.set(n.parentTopicId, list);
      }

      const deletedNodeIds = new Set([nodeId]);
      if (strategy === 'cascade') {
        const queue = [...(childrenByParent.get(nodeId) || [])];
        while (queue.length > 0) {
          const cur = queue.shift();
          if (!cur || deletedNodeIds.has(cur.id)) continue;
          deletedNodeIds.add(cur.id);
          for (const kid of childrenByParent.get(cur.id) || []) {
            if (!deletedNodeIds.has(kid.id)) queue.push(kid);
          }
        }
      }

      const deletedNodes = prevNodes.filter((n) => deletedNodeIds.has(n.id));
      const directKids = childrenByParent.get(nodeId) || [];

      const reparentTarget =
        strategy === 'move' && moveTargetId && !deletedNodeIds.has(moveTargetId)
          ? moveTargetId
          : (target.parentTopicId || 'node-central');

      const modifiedNodesBefore = [];
      const modifiedNodesAfter = [];
      const addedConns = [];

      let nextNodes = prevNodes.filter((n) => !deletedNodeIds.has(n.id));
      let nextConns = prevConns.filter(
        (c) => !deletedNodeIds.has(c.sourceId) && !deletedNodeIds.has(c.targetId)
      );
      const deletedConns = prevConns.filter(
        (c) => deletedNodeIds.has(c.sourceId) || deletedNodeIds.has(c.targetId)
      );

      if (strategy !== 'cascade' && directKids.length > 0) {
        const kidIdSet = new Set(directKids.map((k) => k.id));
        nextNodes = nextNodes.map((n) => {
          if (!kidIdSet.has(n.id)) return n;
          modifiedNodesBefore.push(n);
          const updated = {
            ...n,
            parentTopicId: reparentTarget,
            updatedAt: new Date().toISOString(),
          };
          modifiedNodesAfter.push(updated);

          // Add new `part_of` connection linking preserved child to its new parent
          const edgeExists = nextConns.some(
            (c) =>
              c.sourceId === n.id &&
              c.targetId === reparentTarget &&
              c.relationshipType === 'part_of'
          );
          if (!edgeExists) {
            const newEdge = createConnection({
              sourceId: n.id,
              targetId: reparentTarget,
              relationshipType: 'part_of',
              note: '',
              origin: 'manual',
              isSample: false,
            });
            nextConns.push(newEdge);
            addedConns.push(newEdge);
          }
          return updated;
        });
      }

      const trashRecord = {
        id: createId('trash'),
        kind: 'node-delete',
        label:
          deletedNodes.length > 1
            ? `${target.title} (+${deletedNodes.length - 1} items)`
            : target.title,
        deletedAt: new Date().toISOString(),
        deletedNodes,
        deletedConns,
        modifiedNodesBefore,
        addedConnIds: addedConns.map((c) => c.id),
      };

      commitState(nextNodes, nextConns);

      if (saveManagerRef.current) {
        for (const id of deletedNodeIds) {
          saveManagerRef.current.markDeleted('nodes', id);
        }
        for (const c of deletedConns) {
          saveManagerRef.current.markDeleted('connections', c.id);
        }
        for (const n of modifiedNodesAfter) {
          saveManagerRef.current.markDirty('nodes', n);
        }
        for (const c of addedConns) {
          saveManagerRef.current.markDirty('connections', c);
        }
        await saveManagerRef.current.flushNow();
      }

      try {
        await saveTrashEntry(trashRecord);
      } catch {
        // Non-fatal: in-memory undo still works
      }

      setUndoEntry(trashRecord);
      return true;
    },
    [commitState]
  );

  const undoLastDelete = useCallback(async () => {
    if (!undoEntry) return false;
    const snap = undoEntry;
    setUndoEntry(null);

    const restoredById = new Map(nodesRef.current.map((n) => [n.id, n]));
    for (const n of snap.modifiedNodesBefore || []) {
      restoredById.set(n.id, n);
    }
    for (const n of snap.deletedNodes || []) {
      restoredById.set(n.id, n);
    }

    const addedIds = new Set(snap.addedConnIds || []);
    const connById = new Map(
      connsRef.current.filter((c) => !addedIds.has(c.id)).map((c) => [c.id, c])
    );
    for (const c of snap.deletedConns || []) {
      connById.set(c.id, c);
    }

    commitState([...restoredById.values()], [...connById.values()]);

    if (saveManagerRef.current) {
      for (const id of addedIds) {
        saveManagerRef.current.markDeleted('connections', id);
      }
      for (const n of [...(snap.modifiedNodesBefore || []), ...(snap.deletedNodes || [])]) {
        saveManagerRef.current.markDirty('nodes', n);
      }
      for (const c of snap.deletedConns || []) {
        saveManagerRef.current.markDirty('connections', c);
      }
      await saveManagerRef.current.flushNow();
    }

    try {
      await deleteTrashEntry(snap.id);
    } catch {
      // Non-fatal
    }
    return true;
  }, [commitState, undoEntry]);

  const dismissUndo = useCallback(() => setUndoEntry(null), []);

  const saveNow = useCallback(async () => {
    if (!saveManagerRef.current) return;
    await saveManagerRef.current.flushNow();
  }, []);

  const resetNodePositions = useCallback(async () => {
    const prev = nodesRef.current;
    const next = computeResetNodePositions(prev);
    const changedNodes = next.filter((node, idx) => {
      const old = prev[idx];
      return (
        old.position?.x !== node.position?.x ||
        old.position?.y !== node.position?.y ||
        Boolean(old.position?.locked) !== Boolean(node.position?.locked)
      );
    });

    commitState(next, null);

    if (saveManagerRef.current && changedNodes.length > 0) {
      for (const node of changedNodes) {
        saveManagerRef.current.markDirty('nodes', node);
      }
      await saveManagerRef.current.flushNow();
    }
  }, [commitState]);

  return {
    loadState,
    loadError,
    retryLoad: loadFromDatabase,
    storagePersistence,
    nodes,
    connections,
    documents,
    documentLinks,
    pathways,
    suggestions,
    saveState,
    undoEntry,
    dismissUndo,
    undoLastDelete,
    addKnowledgeBatch,
    updateNode,
    moveNode,
    addConnection,
    updateConnection,
    deleteConnection,
    extractUrlAsSource,
    deleteNodeWithStrategy,
    resetNodePositions,
    saveNow,
  };
}
