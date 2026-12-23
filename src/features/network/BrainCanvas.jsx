import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  GitBranch,
  Info,
} from 'lucide-react';
import ConfirmResetModal from '../../components/ConfirmResetModal.jsx';
import { NODE_TYPES, NODE_TYPE_ORDER } from '../../data/nodeTypes.js';
import { createActivationEngine } from './activationEngine.js';
import {
  findConnectionAtWorld,
  findNodeAtWorld,
  getEdgeControlPoint,
  screenToWorld,
} from './hitTest.js';
import { computeNodeBounds, getZoomTier } from './layoutEngine.js';
import { renderBrainFrame } from './renderer.js';

const MIN_ZOOM = 0.24;
const MAX_ZOOM = 2.6;

/**
 * Interactive HTML5 Canvas 2D neural network visualization.
 *
 * Keeps camera transforms and animation time inside refs so panning,
 * zooming, and subtle pulsing run smoothly without triggering React re-renders
 * on every frame.
 */
export default function BrainCanvas({
  nodes,
  connections,
  selectedNodeId,
  onSelectNode,
  onOpenTopic,
  onMoveNode,
  onResetPositions,
  focusRequest,
  compactMode = false,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const cameraRef = useRef({ x: 0, y: -10, zoom: 0.78 });
  const targetCameraRef = useRef(null);
  const sizeRef = useRef({ width: 960, height: 640 });
  const dragRef = useRef(null);
  const hoverNodeIdRef = useRef(null);
  const hoverConnIdRef = useRef(null);
  const hasFittedOnceRef = useRef(false);
  const activationRef = useRef(null);

  const [zoomReadout, setZoomReadout] = useState(0.78);
  const [animate, setAnimate] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [showCrossLinks, setShowCrossLinks] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [cursorStyle, setCursorStyle] = useState('grab');

  const nodeById = useMemo(
    () => new Map(nodes.map((node) => [node.id, node])),
    [nodes]
  );

  // Keep latest props available inside the animation loop without restarting it
  const latestRef = useRef({
    nodes,
    connections,
    nodeById,
    selectedNodeId,
    animate,
    showCrossLinks,
  });

  useEffect(() => {
    latestRef.current = {
      nodes,
      connections,
      nodeById,
      selectedNodeId,
      animate,
      showCrossLinks,
    };
  }, [nodes, connections, nodeById, selectedNodeId, animate, showCrossLinks]);

  const animateCameraTo = (next) => {
    targetCameraRef.current = {
      x: next.x,
      y: next.y,
      zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next.zoom)),
    };
  };

  const fitBrainToView = (instant = false) => {
    const { width, height } = sizeRef.current;
    const bounds = computeNodeBounds(latestRef.current.nodes, 85);
    const scaleX = width / bounds.width;
    const scaleY = height / bounds.height;
    const zoom = Math.min(1.05, Math.max(MIN_ZOOM, Math.min(scaleX, scaleY) * 0.94));
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;

    if (instant) {
      cameraRef.current = { x: cx, y: cy, zoom };
      targetCameraRef.current = null;
      setZoomReadout(zoom);
    } else {
      animateCameraTo({ x: cx, y: cy, zoom });
    }
  };

  const centerOnPersonalBrain = () => {
    animateCameraTo({
      x: 0,
      y: 0,
      zoom: Math.max(cameraRef.current.zoom, 0.82),
    });
  };

  const stepZoom = (factor) => {
    animateCameraTo({
      x: cameraRef.current.x,
      y: cameraRef.current.y,
      zoom: cameraRef.current.zoom * factor,
    });
  };

  // Fit once async IndexedDB nodes finish loading
  useEffect(() => {
    if (!hasFittedOnceRef.current && nodes.length > 0) {
      hasFittedOnceRef.current = true;
      fitBrainToView(true);
    }
  }, [nodes.length]);

  // Smoothly focus camera when parent requests jumping to a specific node
  useEffect(() => {
    if (!focusRequest?.nodeId) return;
    const target = nodeById.get(focusRequest.nodeId);
    if (!target) return;
    animateCameraTo({
      x: target.position?.x ?? 0,
      y: target.position?.y ?? 0,
      zoom: Math.max(cameraRef.current.zoom, target.type === 'central' ? 0.85 : 1.05),
    });
  }, [focusRequest, nodeById]);

  // ResizeObserver keeps canvas crisp and responsive when side panels open/close
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(100, Math.floor(rect.width));
      const height = Math.max(100, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      sizeRef.current = { width, height };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!hasFittedOnceRef.current && latestRef.current.nodes.length > 0) {
        hasFittedOnceRef.current = true;
        fitBrainToView(true);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Main render loop (smooth 60fps activation cascades & camera easing)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!activationRef.current) {
      activationRef.current = createActivationEngine();
    }
    const engine = activationRef.current;
    let rafId = null;
    let lastZoomUpdate = 0;

    const isCrossEdge = (conn) => {
      const src = latestRef.current.nodeById.get(conn.sourceId);
      const dst = latestRef.current.nodeById.get(conn.targetId);
      if (!src || !dst) return false;
      return !getEdgeControlPoint(src, dst, conn).isParentEdge;
    };

    const frame = (now) => {
      const time = now * 0.001;
      const { width, height } = sizeRef.current;
      const cam = cameraRef.current;
      const target = targetCameraRef.current;

      if (target) {
        cam.x += (target.x - cam.x) * 0.14;
        cam.y += (target.y - cam.y) * 0.14;
        cam.zoom += (target.zoom - cam.zoom) * 0.14;

        if (
          Math.abs(target.x - cam.x) < 0.35 &&
          Math.abs(target.y - cam.y) < 0.35 &&
          Math.abs(target.zoom - cam.zoom) < 0.002
        ) {
          cam.x = target.x;
          cam.y = target.y;
          cam.zoom = target.zoom;
          targetCameraRef.current = null;
        }
      }

      if (now - lastZoomUpdate > 90) {
        lastZoomUpdate = now;
        setZoomReadout((prev) => (Math.abs(prev - cam.zoom) > 0.01 ? cam.zoom : prev));
      }

      let activationState = null;
      if (latestRef.current.animate) {
        engine.step(time, latestRef.current, latestRef.current.showCrossLinks, isCrossEdge);
        activationState = {
          signals: engine.getSignals(),
          ripples: engine.getRipples(),
        };
      } else {
        engine.reset();
      }

      renderBrainFrame(
        ctx,
        width,
        height,
        latestRef.current,
        cam,
        {
          selectedNodeId: latestRef.current.selectedNodeId,
          hoveredNodeId: hoverNodeIdRef.current,
          hoveredConnectionId: hoverConnIdRef.current,
          animate: latestRef.current.animate,
          showCrossLinks: latestRef.current.showCrossLinks,
        },
        time,
        activationState
      );

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  // Cursor-centered mouse wheel zoom (native listener with passive: false)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (event) => {
      event.preventDefault();
      targetCameraRef.current = null;

      const rect = canvas.getBoundingClientRect();
      const sx = event.clientX - rect.left;
      const sy = event.clientY - rect.top;
      const { width, height } = sizeRef.current;
      const cam = cameraRef.current;

      const worldBefore = screenToWorld(sx, sy, cam, width, height);
      const zoomFactor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
      const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, cam.zoom * zoomFactor));

      cam.zoom = nextZoom;
      cam.x = worldBefore.x - (sx - width / 2) / nextZoom;
      cam.y = worldBefore.y - (sy - height / 2) / nextZoom;
      setZoomReadout(nextZoom);
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, []);

  const getPointerWorld = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;
    return screenToWorld(
      sx,
      sy,
      cameraRef.current,
      sizeRef.current.width,
      sizeRef.current.height
    );
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0) return;
    targetCameraRef.current = null;
    canvasRef.current.setPointerCapture(event.pointerId);

    const world = getPointerWorld(event);
    const hitNode = findNodeAtWorld(
      world.x,
      world.y,
      latestRef.current.nodes,
      cameraRef.current.zoom
    );

    if (hitNode && hitNode.type !== 'central') {
      // Allow manual dragging of non-central nodes (central stays permanently fixed)
      dragRef.current = {
        mode: 'node',
        nodeId: hitNode.id,
        startClientX: event.clientX,
        startClientY: event.clientY,
        moved: false,
        offsetX: (hitNode.position?.x ?? 0) - world.x,
        offsetY: (hitNode.position?.y ?? 0) - world.y,
      };
      setCursorStyle('grabbing');
    } else {
      dragRef.current = {
        mode: 'pan',
        nodeId: hitNode?.id ?? null,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startCamX: cameraRef.current.x,
        startCamY: cameraRef.current.y,
        moved: false,
      };
      setCursorStyle('grabbing');
    }
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;

    if (drag) {
      const dx = event.clientX - drag.startClientX;
      const dy = event.clientY - drag.startClientY;
      if (Math.hypot(dx, dy) > 4) {
        drag.moved = true;
      }

      if (drag.mode === 'pan' && drag.moved) {
        cameraRef.current.x = drag.startCamX - dx / cameraRef.current.zoom;
        cameraRef.current.y = drag.startCamY - dy / cameraRef.current.zoom;
      } else if (drag.mode === 'node' && drag.moved && onMoveNode) {
        const world = getPointerWorld(event);
        onMoveNode(drag.nodeId, {
          x: Math.round(world.x + drag.offsetX),
          y: Math.round(world.y + drag.offsetY),
        });
      }
      return;
    }

    const world = getPointerWorld(event);
    const hitNode = findNodeAtWorld(
      world.x,
      world.y,
      latestRef.current.nodes,
      cameraRef.current.zoom
    );

    if (hitNode) {
      hoverNodeIdRef.current = hitNode.id;
      hoverConnIdRef.current = null;
      setCursorStyle('pointer');
      return;
    }

    hoverNodeIdRef.current = null;
    const hitConn = findConnectionAtWorld(
      world.x,
      world.y,
      latestRef.current.connections,
      latestRef.current.nodeById,
      cameraRef.current.zoom,
      latestRef.current.showCrossLinks
    );
    hoverConnIdRef.current = hitConn?.id ?? null;
    setCursorStyle(hitConn ? 'pointer' : 'grab');
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setCursorStyle(hoverNodeIdRef.current ? 'pointer' : 'grab');

    if (canvasRef.current?.hasPointerCapture(event.pointerId)) {
      canvasRef.current.releasePointerCapture(event.pointerId);
    }

    if (!drag || drag.moved) return;

    if (drag.mode === 'node') {
      onSelectNode(drag.nodeId);
    } else if (drag.nodeId) {
      // Clicking the fixed central Personal Brain node selects it cleanly
      onSelectNode(drag.nodeId);
    } else {
      onSelectNode(null);
    }
  };

  const handlePointerLeave = () => {
    if (!dragRef.current) {
      hoverNodeIdRef.current = null;
      hoverConnIdRef.current = null;
    }
  };

  const zoomTier = getZoomTier(zoomReadout);

  const handleDoubleClick = (event) => {
    if (!onOpenTopic) return;
    const world = getPointerWorld(event);
    const hitNode = findNodeAtWorld(
      world.x,
      world.y,
      latestRef.current.nodes,
      cameraRef.current.zoom
    );
    if (hitNode && (hitNode.type === 'topic' || hitNode.type === 'subtopic')) {
      onOpenTopic(hitNode.id);
    }
  };

  return (
    <div className="brain-canvas-wrap" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className="brain-canvas"
        style={{ cursor: cursorStyle }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onDoubleClick={handleDoubleClick}
        aria-label="Interactive Personal Knowledge Brain network visualization"
      />

      {/* Top-left subtle network telemetry badge */}
      {!compactMode && (
        <div className="canvas-telemetry" aria-live="polite">
          <span className="telemetry-dot" aria-hidden="true" />
          <span className="telemetry-label">Single Brain Cell</span>
          <span className="telemetry-sep" aria-hidden="true">·</span>
          <span className="telemetry-detail">
            {nodes.length} nodes · {connections.length} links
          </span>
          <span className="telemetry-sep" aria-hidden="true">·</span>
          <span className="telemetry-tier">
            {zoomTier.label} ({Math.round(zoomReadout * 100)}%)
          </span>
        </div>
      )}

      {/* Bottom-left zoom & display controls */}
      <div className="canvas-controls" role="toolbar" aria-label="Network controls">
        <button
          type="button"
          className="ctrl-btn"
          onClick={() => stepZoom(1.25)}
          title="Zoom in"
          aria-label="Zoom in"
        >
          <Plus size={15} />
        </button>
        <button
          type="button"
          className="ctrl-btn"
          onClick={() => stepZoom(0.8)}
          title="Zoom out"
          aria-label="Zoom out"
        >
          <Minus size={15} />
        </button>
        <div className="ctrl-divider" aria-hidden="true" />
        <button
          type="button"
          className="ctrl-btn"
          onClick={centerOnPersonalBrain}
          title="Center on Personal Brain"
          aria-label="Center on Personal Brain"
        >
          <Crosshair size={15} />
        </button>
        <button
          type="button"
          className="ctrl-btn"
          onClick={() => fitBrainToView(false)}
          title="Fit full brain in view"
          aria-label="Fit full brain in view"
        >
          <Maximize2 size={15} />
        </button>
        {onResetPositions && (
          <button
            type="button"
            className="ctrl-btn"
            onClick={() => setShowResetConfirm(true)}
            title="Reset Node Positions"
            aria-label="Reset Node Positions"
          >
            <RotateCcw size={15} />
          </button>
        )}
        {!compactMode && (
          <>
            <div className="ctrl-divider" aria-hidden="true" />
            <button
              type="button"
              className={`ctrl-btn ${showCrossLinks ? 'is-active' : ''}`}
              onClick={() => setShowCrossLinks((prev) => !prev)}
              title={showCrossLinks ? 'Hide cross-topic links' : 'Show cross-topic links'}
              aria-pressed={showCrossLinks}
            >
              <GitBranch size={15} />
            </button>
            <button
              type="button"
              className={`ctrl-btn ${animate ? 'is-active' : ''}`}
              onClick={() => setAnimate((prev) => !prev)}
              title={animate ? 'Pause subtle motion' : 'Enable subtle motion'}
              aria-pressed={animate}
            >
              <Sparkles size={15} />
            </button>
            <button
              type="button"
              className={`ctrl-btn ${showLegend ? 'is-active' : ''}`}
              onClick={() => setShowLegend((prev) => !prev)}
              title="Node type legend"
              aria-expanded={showLegend}
            >
              <Info size={15} />
            </button>
          </>
        )}
      </div>

      {/* Expandable node-type legend */}
      {!compactMode && showLegend && (
        <aside className="canvas-legend" aria-label="Node type hierarchy legend">
          <div className="legend-title">Node Hierarchy (by role)</div>
          <ul className="legend-list">
            {NODE_TYPE_ORDER.map((typeId) => {
              const meta = NODE_TYPES[typeId];
              return (
                <li key={typeId} className="legend-item">
                  <span
                    className={`legend-swatch shape-${meta.shape}`}
                    style={{
                      borderColor: meta.color,
                      backgroundColor:
                        meta.shape === 'ring' || meta.shape === 'square' || meta.shape === 'diamond'
                          ? 'transparent'
                          : meta.color,
                      width: `${Math.max(8, Math.round(meta.radius * 0.62))}px`,
                      height: `${Math.max(8, Math.round(meta.radius * 0.62))}px`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="legend-name">{meta.label}</span>
                </li>
              );
            })}
          </ul>
          <p className="legend-note">
            Line thickness and brightness never indicate strength or recency.
            Hover any line to inspect its relationship type.
          </p>
        </aside>
      )}

      {/* Subtle interaction hint */}
      {!compactMode && (
        <div className="canvas-hint" aria-hidden="true">
          Drag to pan · Scroll to zoom · Click to inspect · Double-click topic to open full view
        </div>
      )}

      <ConfirmResetModal
        open={showResetConfirm}
        nodeCount={nodes.length}
        onCancel={() => setShowResetConfirm(false)}
        onConfirm={async () => {
          setShowResetConfirm(false);
          if (onResetPositions) {
            await onResetPositions();
            fitBrainToView(false);
          }
        }}
      />
    </div>
  );
}
