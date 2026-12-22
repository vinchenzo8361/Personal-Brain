import { useCallback, useEffect, useMemo, useState } from 'react';
import TopNav from './components/TopNav.jsx';
import WorkspacePlaceholder from './components/WorkspacePlaceholder.jsx';
import { buildSampleBrain } from './data/sampleBrain.js';
import NodeSidePanel from './features/knowledge/NodeSidePanel.jsx';
import BrainCanvas from './features/network/BrainCanvas.jsx';

/**
 * Personal Knowledge Brain — Part A (Visual Foundation & Main Brain)
 *
 * Uses the starter sample brain in memory while matching the exact record shapes
 * that will move into IndexedDB (Dexie.js) in Part B.
 */
export default function App() {
  const initialBrain = useMemo(() => buildSampleBrain(), []);

  const [nodes, setNodes] = useState(initialBrain.nodes);
  const [connections] = useState(initialBrain.connections);
  const [activeView, setActiveView] = useState('brain');
  const [selectedNodeId, setSelectedNodeId] = useState(null);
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

  // Allow Escape to close the selected node side panel cleanly
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedNodeId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Dragging a non-central node updates its coordinates and locks it there.
  // The central `Personal Brain` node is permanently pinned at (0, 0).
  const handleMoveNode = useCallback((nodeId, nextPos) => {
    setNodes((prev) =>
      prev.map((node) => {
        if (node.id !== nodeId || node.type === 'central') return node;
        return {
          ...node,
          position: {
            x: nextPos.x,
            y: nextPos.y,
            locked: true,
          },
        };
      })
    );
  }, []);

  const showingWorkspacePanel = activeView !== 'brain';

  return (
    <div className="app-shell">
      <TopNav activeView={activeView} onChangeView={setActiveView} />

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
            onMoveNode={handleMoveNode}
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
          />
        )}
      </main>
    </div>
  );
}
