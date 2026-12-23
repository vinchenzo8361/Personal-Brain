import { forceCollide, forceLink, forceSimulation, forceX, forceY } from 'd3-force';
import { getNodeTypeMeta } from '../../data/nodeTypes.js';
import { buildSampleBrain } from '../../data/sampleBrain.js';

/**
 * Network layout helpers.
 *
 * Core positioning rules:
 * 1. The central `Personal Brain` node is permanently pinned at (0, 0).
 * 2. Existing nodes preserve their saved coordinates by default.
 * 3. Newly added nodes spawn radially outward from their parent branch.
 * 4. Local d3-force settling runs briefly only on affected nodes and stops immediately.
 *    No continuous global force simulation ever runs in the background.
 */

export function getZoomTier(zoom) {
  if (zoom < 0.5) {
    return { id: 'distant', label: 'Overview', detail: 'Major topics & clusters' };
  }
  if (zoom < 0.88) {
    return { id: 'medium', label: 'Mid Zoom', detail: 'Subtopics & concepts' };
  }
  return { id: 'close', label: 'Detail', detail: 'All nodes & titles' };
}

/**
 * Computes a world-space bounding box for all nodes (with padding).
 */
export function computeNodeBounds(nodes, padding = 90) {
  if (!nodes.length) {
    return { minX: -200, maxX: 200, minY: -200, maxY: 200, width: 400, height: 400 };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const node of nodes) {
    const r = getNodeTypeMeta(node.type).radius;
    const x = node.position?.x ?? 0;
    const y = node.position?.y ?? 0;
    if (x - r < minX) minX = x - r;
    if (x + r > maxX) maxX = x + r;
    if (y - r < minY) minY = y - r;
    if (y + r > maxY) maxY = y + r;
  }

  minX -= padding;
  maxX += padding;
  minY -= padding;
  maxY += padding;

  return {
    minX,
    maxX,
    minY,
    maxY,
    width: Math.max(100, maxX - minX),
    height: Math.max(100, maxY - minY),
  };
}

/**
 * Calculates a stable outward-facing radial position for a new node growing
 * from `parentNode`, avoiding already-occupied sibling angles.
 */
export function findRadialSlot(parentNode, existingNodes, preferredDistance = 115) {
  const px = parentNode?.position?.x ?? 0;
  const py = parentNode?.position?.y ?? 0;

  // Direction away from the permanent central anchor (0, 0)
  const baseAngle =
    px === 0 && py === 0
      ? -Math.PI * 0.25
      : Math.atan2(py, px);

  // Sample candidate slots fanning outward from the branch direction
  const candidateOffsets = [0, 0.48, -0.48, 0.96, -0.96, 1.44, -1.44, 1.92, -1.92, Math.PI];

  let bestX = px + Math.cos(baseAngle) * preferredDistance;
  let bestY = py + Math.sin(baseAngle) * preferredDistance;
  let bestClearance = -Infinity;

  for (const offset of candidateOffsets) {
    const angle = baseAngle + offset;
    const cx = px + Math.cos(angle) * preferredDistance;
    const cy = py + Math.sin(angle) * preferredDistance;

    let minDist = Infinity;
    for (const node of existingNodes) {
      const dx = cx - (node.position?.x ?? 0);
      const dy = cy - (node.position?.y ?? 0);
      const d = Math.hypot(dx, dy) - getNodeTypeMeta(node.type).radius;
      if (d < minDist) minDist = d;
    }

    if (minDist > bestClearance) {
      bestClearance = minDist;
      bestX = cx;
      bestY = cy;
    }
  }

  return { x: Math.round(bestX), y: Math.round(bestY) };
}

/**
 * Runs a brief, bounded d3-force pass ONLY for nodes listed in `movingIds`.
 * Every other node (and always `central`) stays locked at its current coordinates.
 * Stops synchronously once settled — never leaves a running animation loop.
 */
export function settleLocalNodes(allNodes, connections, movingIds, iterations = 42) {
  const movingSet = new Set(movingIds);
  if (movingSet.size === 0) return allNodes;

  // Compute local bounding region around moving nodes so large brains stay fast
  const LOCAL_RADIUS = 280;
  const movingCoords = allNodes
    .filter((n) => movingSet.has(n.id))
    .map((n) => ({ x: n.position?.x ?? 0, y: n.position?.y ?? 0 }));

  const neighborIds = new Set();
  for (const conn of connections) {
    if (movingSet.has(conn.sourceId)) neighborIds.add(conn.targetId);
    if (movingSet.has(conn.targetId)) neighborIds.add(conn.sourceId);
  }

  const localNodes = allNodes.filter((node) => {
    if (movingSet.has(node.id) || neighborIds.has(node.id) || node.type === 'central') {
      return true;
    }
    const nx = node.position?.x ?? 0;
    const ny = node.position?.y ?? 0;
    return movingCoords.some((m) => Math.hypot(nx - m.x, ny - m.y) <= LOCAL_RADIUS);
  });

  const simNodes = localNodes.map((node) => {
    const isCentral = node.type === 'central';
    const isMoving = !isCentral && !node.position?.locked && movingSet.has(node.id);
    return {
      id: node.id,
      type: node.type,
      x: isCentral ? 0 : (node.position?.x ?? 0),
      y: isCentral ? 0 : (node.position?.y ?? 0),
      fx: isMoving ? undefined : isCentral ? 0 : (node.position?.x ?? 0),
      fy: isMoving ? undefined : isCentral ? 0 : (node.position?.y ?? 0),
      radius: getNodeTypeMeta(node.type).radius + 22,
    };
  });

  const simById = new Map(simNodes.map((n) => [n.id, n]));
  const simLinks = connections
    .filter((c) => simById.has(c.sourceId) && simById.has(c.targetId))
    .filter((c) => movingSet.has(c.sourceId) || movingSet.has(c.targetId))
    .map((c) => ({ source: c.sourceId, target: c.targetId }));

  const simulation = forceSimulation(simNodes)
    .stop()
    .force('collide', forceCollide((d) => d.radius).iterations(2))
    .force(
      'link',
      forceLink(simLinks)
        .id((d) => d.id)
        .distance(105)
        .strength(0.28)
    )
    .force('anchorX', forceX((d) => d.x).strength(0.12))
    .force('anchorY', forceY((d) => d.y).strength(0.12));

  for (let i = 0; i < iterations; i += 1) {
    simulation.tick();
  }

  return allNodes.map((node) => {
    if (node.type === 'central') {
      return { ...node, position: { x: 0, y: 0, locked: true } };
    }
    if (!movingSet.has(node.id) || node.position?.locked) {
      return node;
    }
    const settled = simById.get(node.id);
    return {
      ...node,
      position: {
        ...node.position,
        x: Math.round(settled.x),
        y: Math.round(settled.y),
      },
    };
  });
}

/**
 * Restores every node to its default/original generated coordinates WITHOUT
 * deleting or modifying titles, content, connections, sources, or custom nodes.
 *
 * - Sample nodes restore their exact default positions from `buildSampleBrain()`.
 * - Central `Personal Brain` stays permanently pinned at (0, 0).
 * - Any user-created custom nodes keep their data and are placed cleanly
 *   outward around their parent branch.
 */
export function computeResetNodePositions(currentNodes) {
  const sample = buildSampleBrain();
  const defaultPosById = new Map(
    sample.nodes.map((n) => [n.id, { x: n.position.x, y: n.position.y }])
  );

  // First pass: assign central & known sample nodes their exact default spots
  const updated = currentNodes.map((node) => {
    if (node.type === 'central') {
      return {
        ...node,
        position: { x: 0, y: 0, locked: true },
      };
    }

    const defaultPos = defaultPosById.get(node.id);
    if (defaultPos) {
      return {
        ...node,
        position: {
          x: defaultPos.x,
          y: defaultPos.y,
          locked: false,
        },
        updatedAt: new Date().toISOString(),
      };
    }

    return node;
  });

  // Second pass: place any custom user nodes cleanly around their parent branch
  const placedNodes = updated.filter(
    (n) => n.type === 'central' || defaultPosById.has(n.id)
  );
  const byId = new Map(updated.map((n) => [n.id, n]));

  return updated.map((node) => {
    if (node.type === 'central' || defaultPosById.has(node.id)) {
      return node;
    }

    const parent = node.parentTopicId ? byId.get(node.parentTopicId) : byId.get('node-central');
    const slot = findRadialSlot(parent, placedNodes, node.type === 'topic' ? 320 : 120);
    const nextNode = {
      ...node,
      position: { x: slot.x, y: slot.y, locked: false },
      updatedAt: new Date().toISOString(),
    };
    placedNodes.push(nextNode);
    return nextNode;
  });
}
