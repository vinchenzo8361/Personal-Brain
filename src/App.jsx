import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmDeleteModal from './components/ConfirmDeleteModal.jsx';
import TopNav from './components/TopNav.jsx';
import UndoToast from './components/UndoToast.jsx';
import WorkspacePlaceholder from './components/WorkspacePlaceholder.jsx';
import LibraryView from './features/discovery/LibraryView.jsx';
import AddKnowledgeModal from './features/knowledge/AddKnowledgeModal.jsx';
import NodeSidePanel from './features/knowledge/NodeSidePanel.jsx';
import TopicWorkspaceView from './features/knowledge/TopicWorkspaceView.jsx';
import BrainCanvas from './features/network/BrainCanvas.jsx';
import { useBrainDatabase } from './hooks/useBrainDatabase.js';

/**
 * Personal Knowledge Brain — Part C (Knowledge Creation & Editing)
 *
 * Uses one shared IndexedDB (Dexie.js) source of truth across the Brain Canvas,
 * full-screen Topic Workspace, Library view, Add Knowledge workflow, and
 * right-side node inspector/editor.
 */
export default function App() {
  const {
    loadState,
    loadError,
    retryLoad,
    storagePersistence,
    nodes,
    connections,
    documents,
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
  } = useBrainDatabase();

  const [activeView, setActiveView] = useState('brain');
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [openTopicId, setOpenTopicId] = useState(null);
  const [focusRequest, setFocusRequest] = useState(null);
  const [addModalState, setAddModalState] = useState({ open: false, defaultParentId: '' });
  const [deleteTargetNode, setDeleteTargetNode] = useState(null);

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  );

  const handleSelectNode = useCallback((nodeId, shouldFocus = false) => {
    setSelectedNodeId(nodeId);
    if (shouldFocus && nodeId) {
      setFocusRequest({ nodeId, stamp: Date.now() });
    }
  }, []);

  const handleOpenTopic = useCallback((topicId) => {
    setOpenTopicId(topicId);
    setActiveView('brain');
  }, []);

  const handleBackToBrain = useCallback(() => {
    const returnNodeId = openTopicId;
    setOpenTopicId(null);
    setActiveView('brain');
    if (returnNodeId) {
      setSelectedNodeId(returnNodeId);
    }
  }, [openTopicId]);

  const handleShowOnBrain = useCallback((nodeId) => {
    setOpenTopicId(null);
    setActiveView('brain');
    setSelectedNodeId(nodeId);
    setFocusRequest({ nodeId, stamp: Date.now() });
  }, []);

  const handleChangeView = useCallback((nextView) => {
    setActiveView(nextView);
    setOpenTopicId(null);
  }, []);

  const handleOpenAddKnowledge = useCallback((parentId = '') => {
    setAddModalState({ open: true, defaultParentId: parentId || '' });
  }, []);

  const handleSubmitKnowledgeBatch = useCallback(
    async (items) => {
      const created = await addKnowledgeBatch(items);
      if (created.length > 0 && !openTopicId) {
        const first = created[0];
        setSelectedNodeId(first.id);
        setFocusRequest({ nodeId: first.id, stamp: Date.now() });
      }
    },
    [addKnowledgeBatch, openTopicId]
  );

  const handleConfirmDelete = useCallback(
    async (nodeId, strategy, moveTargetId) => {
      setDeleteTargetNode(null);
      await deleteNodeWithStrategy(nodeId, strategy, moveTargetId);
      if (selectedNodeId === nodeId) {
        setSelectedNodeId(null);
      }
      if (openTopicId === nodeId) {
        setOpenTopicId(null);
      }
    },
    [deleteNodeWithStrategy, selectedNodeId, openTopicId]
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      if (
        event.key === 'Escape' &&
        !openTopicId &&
        !addModalState.open &&
        !deleteTargetNode
      ) {
        setSelectedNodeId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openTopicId, addModalState.open, deleteTargetNode]);

  if (loadState === 'loading') {
    return (
      <main className="db-state-screen" aria-busy="true">
        <section className="db-state-card">
          <div className="db-spinner" aria-hidden="true" />
          <h1 className="db-state-title">Loading Personal Brain</h1>
          <p className="db-state-text">
            Opening your local IndexedDB database...
          </p>
        </section>
      </main>
    );
  }

  if (loadState === 'error') {
    return (
      <main className="db-state-screen" role="alert">
        <section className="db-state-card">
          <span className="workspace-phase-badge">Database Error</span>
          <h1 className="db-state-title">Could not load your brain</h1>
          <p className="db-state-text">
            {loadError ||
              'IndexedDB may be blocked by browser privacy settings or another window.'}
          </p>
          <button type="button" className="primary-btn" onClick={retryLoad}>
            Retry Loading Database
          </button>
        </section>
      </main>
    );
  }

  const showingTopicWorkspace = Boolean(openTopicId);
  const showingLibrary = !showingTopicWorkspace && activeView === 'library';
  const showingPlaceholder =
    !showingTopicWorkspace && activeView !== 'brain' && activeView !== 'library';
  const showingWorkspacePanel = showingLibrary || showingPlaceholder;

  return (
    <div className="app-shell">
      <TopNav
        activeView={activeView}
        onChangeView={handleChangeView}
        onOpenAddKnowledge={handleOpenAddKnowledge}
        saveState={saveState}
        storagePersistence={storagePersistence}
        onSaveNow={saveNow}
      />

      {showingTopicWorkspace ? (
        <main className="workspace-main is-fullscreen-topic">
          <TopicWorkspaceView
            topicId={openTopicId}
            nodes={nodes}
            connections={connections}
            onBackToBrain={handleBackToBrain}
            onOpenTopic={handleOpenTopic}
            onUpdateNode={updateNode}
            onAddConnection={addConnection}
            onUpdateConnection={updateConnection}
            onDeleteConnection={deleteConnection}
            onExtractUrl={extractUrlAsSource}
            onRequestDeleteNode={setDeleteTargetNode}
            onOpenAddKnowledge={handleOpenAddKnowledge}
          />
        </main>
      ) : (
        <main
          className={`workspace-main ${showingWorkspacePanel ? 'has-workspace-panel' : ''}`}
        >
          {showingLibrary && (
            <LibraryView
              nodes={nodes}
              connections={connections}
              documents={documents}
              selectedNodeId={selectedNodeId}
              onSelectNode={(id) => handleSelectNode(id, false)}
              onShowOnBrain={handleShowOnBrain}
              onOpenTopic={handleOpenTopic}
              onOpenAddKnowledge={handleOpenAddKnowledge}
            />
          )}

          {showingPlaceholder && (
            <WorkspacePlaceholder
              viewId={activeView}
              onBackToBrain={() => setActiveView('brain')}
            />
          )}

          <div className="brain-stage">
            <BrainCanvas
              nodes={nodes}
              connections={connections}
              selectedNodeId={selectedNodeId}
              onSelectNode={(id) => handleSelectNode(id, false)}
              onOpenTopic={handleOpenTopic}
              onMoveNode={moveNode}
              onResetPositions={resetNodePositions}
              focusRequest={focusRequest}
              compactMode={showingWorkspacePanel}
            />
          </div>

          {selectedNode && (
            <NodeSidePanel
              node={selectedNode}
              nodes={nodes}
              connections={connections}
              onClose={() => setSelectedNodeId(null)}
              onSelectNode={(id) => handleSelectNode(id, true)}
              onUpdateNode={updateNode}
              onAddConnection={addConnection}
              onUpdateConnection={updateConnection}
              onDeleteConnection={deleteConnection}
              onExtractUrl={extractUrlAsSource}
              onRequestDeleteNode={setDeleteTargetNode}
              onOpenTopic={handleOpenTopic}
              onOpenAddKnowledge={handleOpenAddKnowledge}
            />
          )}
        </main>
      )}

      <AddKnowledgeModal
        open={addModalState.open}
        nodes={nodes}
        defaultParentId={addModalState.defaultParentId}
        onClose={() => setAddModalState({ open: false, defaultParentId: '' })}
        onSubmitBatch={handleSubmitKnowledgeBatch}
      />

      <ConfirmDeleteModal
        node={deleteTargetNode}
        nodes={nodes}
        connections={connections}
        onCancel={() => setDeleteTargetNode(null)}
        onConfirm={handleConfirmDelete}
      />

      <UndoToast
        undoEntry={undoEntry}
        onUndo={undoLastDelete}
        onDismiss={dismissUndo}
      />
    </div>
  );
}
