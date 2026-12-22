import { useCallback, useEffect, useRef, useState } from 'react';
import { createSaveManager } from '../db/saveManager.js';
import { initializeBrainDatabase } from '../db/seedDatabase.js';

/**
 * Connects React state to IndexedDB (Dexie.js) with automatic debounced saving,
 * explicit manual Save / Retry support, and tab-close protection for pending writes.
 */
export function useBrainDatabase() {
  const saveManagerRef = useRef(null);

  const [loadState, setLoadState] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [loadError, setLoadError] = useState(null);
  const [storagePersistence, setStoragePersistence] = useState('unsupported');

  const [nodes, setNodes] = useState([]);
  const [connections, setConnections] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [documentLinks, setDocumentLinks] = useState([]);
  const [pathways, setPathways] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  const [saveState, setSaveState] = useState({
    status: 'saved',
    pendingCount: 0,
    lastSavedAt: null,
    lastError: null,
    inFlight: false,
  });

  const loadFromDatabase = useCallback(async () => {
    setLoadState('loading');
    setLoadError(null);

    try {
      const loaded = await initializeBrainDatabase();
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

    // Extra safeguard: warn only if changes are genuinely unsaved or saving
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

  // Updates any field on an existing node (title, content, etc.) and queues auto-save
  const updateNode = useCallback((nodeId, patch) => {
    setNodes((prev) => {
      let updatedRecord = null;
      const next = prev.map((node) => {
        if (node.id !== nodeId) return node;
        const isCentral = node.type === 'central';
        updatedRecord = {
          ...node,
          ...patch,
          // Keep the central anchor permanently fixed at (0, 0)
          position: isCentral
            ? { x: 0, y: 0, locked: true }
            : (patch.position ?? node.position),
          updatedAt: new Date().toISOString(),
        };
        return updatedRecord;
      });
      if (updatedRecord && saveManagerRef.current) {
        saveManagerRef.current.markDirty('nodes', updatedRecord);
      }
      return next;
    });
  }, []);

  // Repositions a non-central node, locks it there, and queues auto-save
  const moveNode = useCallback(
    (nodeId, nextPos) => {
      setNodes((prev) => {
        let movedRecord = null;
        const next = prev.map((node) => {
          if (node.id !== nodeId || node.type === 'central') return node;
          movedRecord = {
            ...node,
            position: {
              x: nextPos.x,
              y: nextPos.y,
              locked: true,
            },
            updatedAt: new Date().toISOString(),
          };
          return movedRecord;
        });
        if (movedRecord && saveManagerRef.current) {
          saveManagerRef.current.markDirty('nodes', movedRecord);
        }
        return next;
      });
    },
    []
  );

  // Records lastViewedAt for Dashboard browsing history (never changes node color/brightness)
  const saveNow = useCallback(async () => {
    if (!saveManagerRef.current) return;
    await saveManagerRef.current.flushNow();
  }, []);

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
    updateNode,
    moveNode,
    saveNow,
  };
}
