import { useCallback, useEffect, useMemo, useState } from 'react';
import TopNav from './components/TopNav.jsx';
import WorkspacePlaceholder from './components/WorkspacePlaceholder.jsx';
import NodeSidePanel from './features/knowledge/NodeSidePanel.jsx';
import TopicWorkspaceView from './features/knowledge/TopicWorkspaceView.jsx';
import BrainCanvas from './features/network/BrainCanvas.jsx';
import { useBrainDatabase } from './hooks/useBrainDatabase.js';

/**
 * Personal Knowledge Brain — Part B (Database, Neuron Layout & Full Topic View)
 *
 * Loads and persists all knowledge locally in IndexedDB via Dexie.js.
 * Supports switching seamlessly between the biological neuron network and a
 * full-screen dedicated Topic Workspace using the exact same underlying data.
 */
export default function App() {
  const {
    loadState,
    loadError,
    retryLoad,
    storagePersistence,
    nodes,
    connections,
    saveState,
    updateNode,
    moveNode,
    resetNodePositions,
    saveNow,
  } = useBrainDatabase();

  const [activeView, setActiveView] = useState('brain');
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [openTopicId, setOpenTopicId] = useState(null);
  const [focusRequest, setFocusRequest] = useState(null);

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

  const handleChangeView = useCallback((nextView) => {
    setActiveView(nextView);
    setOpenTopicId(null);
  }, []);

  // Allow Escape to close the side panel cleanly
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !openTopicId) {
        setSelectedNodeId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openTopicId]);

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
  const showingWorkspacePanel = !showingTopicWorkspace && activeView !== 'brain';

  return (
    <div className="app-shell">
      <TopNav
        activeView={activeView}
        onChangeView={handleChangeView}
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
          />
        </main>
      ) : (
        <main
          className={`workspace-main ${showingWorkspacePanel ? 'has-workspace-panel' : ''}`}
        >
          {showingWorkspacePanel && (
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
              onOpenTopic={handleOpenTopic}
            />
          )}
        </main>
      )}
    </div>
  );
}
