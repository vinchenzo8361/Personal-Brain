import { getNodeTypeMeta } from '../../data/nodeTypes.js';

/**
 * Pure coordinate conversion and pointer hit-testing helpers for the brain canvas.
 */

export function screenToWorld(screenX, screenY, camera, width, height) {
  return {
    x: (screenX - width / 2) / camera.zoom + camera.x,
    y: (screenY - height / 2) / camera.zoom + camera.y,
  };
}

export function worldToScreen(worldX, worldY, camera, width, height) {
  return {
    x: (worldX - camera.x) * camera.zoom + width / 2,
    y: (worldY - camera.y) * camera.zoom + height / 2,
  };
}

/**
 * Deterministic control point for a gently curved organic connection between two nodes.
 * Shared by both renderer and hit-tester so clickable curves match drawn curves pixel-for-pixel.
 */
export function getEdgeControlPoint(sourceNode, targetNode, connection) {
  const sx = sourceNode.position?.x ?? 0;
  const sy = sourceNode.position?.y ?? 0;
  const tx = targetNode.position?.x ?? 0;
  const ty = targetNode.position?.y ?? 0;

  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy) || 1;

  // Deterministic subtle bend sign based on connection id
  let hash = 0;
  const idStr = connection.id || '';
  for (let i = 0; i < idStr.length; i += 1) {
    hash = (hash * 31 + idStr.charCodeAt(i)) | 0;
  }
  const sign = hash % 2 === 0 ? 1 : -1;
  const isParentEdge = connection.relationshipType === 'part_of' &&
    (sourceNode.parentTopicId === targetNode.id || targetNode.parentTopicId === sourceNode.id);

  // Keep cross-topic and structural lines crisp with gentle organic deflection
  const isPrimaryLink =
    isParentEdge && (sourceNode.type === 'central' || targetNode.type === 'central');
  const curvature = isPrimaryLink
    ? Math.min(34, dist * 0.09)
    : isParentEdge
      ? Math.min(24, dist * 0.11)
      : Math.min(44, dist * 0.16);

  const nx = -dy / dist;
  const ny = dx / dist;

  return {
    cx: (sx + tx) / 2 + nx * curvature * sign,
    cy: (sy + ty) / 2 + ny * curvature * sign,
    isParentEdge,
  };
}

export function getQuadraticPoint(p0x, p0y, cx, cy, p2x, p2y, t) {
  const inv = 1 - t;
  return {
    x: inv * inv * p0x + 2 * inv * t * cx + t * t * p2x,
    y: inv * inv * p0y + 2 * inv * t * cy + t * t * p2y,
  };
}

/**
 * Returns the topmost visible node under a world-space point, or null.
 */
export function findNodeAtWorld(worldX, worldY, nodes, zoom) {
  // Check smaller/leaf nodes first (reverse draw order feels most accurate when close)
  for (let i = nodes.length - 1; i >= 0; i -= 1) {
    const node = nodes[i];
    const meta = getNodeTypeMeta(node.type);
    if (zoom < meta.minZoomForNode && node.type !== 'central' && node.type !== 'topic') {
      continue;
    }

    const dx = worldX - (node.position?.x ?? 0);
    const dy = worldY - (node.position?.y ?? 0);
    const hitRadius = Math.max(meta.radius + 7, 13 / Math.max(zoom, 0.35));

    if (dx * dx + dy * dy <= hitRadius * hitRadius) {
      return node;
    }
  }
  return null;
}

/**
 * Returns the nearest visible curved connection under a world-space point, or null.
 */
export function findConnectionAtWorld(
  worldX,
  worldY,
  connections,
  nodeById,
  zoom,
  showCrossLinks
) {
  const threshold = Math.max(8, 10 / Math.max(zoom, 0.4));
  const thresholdSq = threshold * threshold;

  let best = null;
  let bestDistSq = thresholdSq;

  for (const conn of connections) {
    const src = nodeById.get(conn.sourceId);
    const dst = nodeById.get(conn.targetId);
    if (!src || !dst) continue;

    const { cx, cy, isParentEdge } = getEdgeControlPoint(src, dst, conn);
    if (!isParentEdge && !showCrossLinks) continue;

    // Match renderer progressive zoom visibility so hidden structural edges aren't hovered
    if (isParentEdge) {
      const srcMeta = getNodeTypeMeta(src.type);
      const dstMeta = getNodeTypeMeta(dst.type);
      const srcVisible = zoom >= srcMeta.minZoomForNode || src.type === 'topic' || src.type === 'central';
      const dstVisible = zoom >= dstMeta.minZoomForNode || dst.type === 'topic' || dst.type === 'central';
      if (!srcVisible || !dstVisible) continue;
    }

    const sx = src.position?.x ?? 0;
    const sy = src.position?.y ?? 0;
    const tx = dst.position?.x ?? 0;
    const ty = dst.position?.y ?? 0;

    // Sample curve evenly (cheap & very accurate for short/medium Bézier segments)
    const steps = 12;
    for (let s = 1; s < steps; s += 1) {
      const pt = getQuadraticPoint(sx, sy, cx, cy, tx, ty, s / steps);
      const dx = worldX - pt.x;
      const dy = worldY - pt.y;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = conn;
      }
    }
  }

  return best;
}
