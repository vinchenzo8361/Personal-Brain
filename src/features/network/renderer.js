import { getNodeTypeMeta } from '../../data/nodeTypes.js';
import { getRelationshipMeta } from '../../data/relationshipTypes.js';
import { getEdgeControlPoint, getQuadraticPoint } from './hitTest.js';

/**
 * HTML5 Canvas 2D renderer — "The Machine" (Person of Interest) inspired
 * interconnected information network.
 *
 * Visual rules:
 * - Very dark obsidian backdrop with whisper-faint tactical micro-crosshairs.
 * - Crisp, razor-sharp thin glowing pathways built strictly from real nodes
 *   and connections (no fake decorative lines).
 * - Central `Personal Brain` node features precision segmented targeting optics.
 * - Hierarchy (`Central -> Topic -> Subtopic -> Node`) reads clearly through
 *   semantic node sizes and subtle crisp structural lines.
 * - Cross-topic connections stay visible even at distant zoom so clusters read
 *   as one interconnected system rather than isolated trees.
 * - Connection thickness/brightness NEVER encode strength or recency.
 * - Node colors distinguish semantic type, NEVER recency.
 */

const FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO_FAMILY =
  "'Cascadia Code', 'Fira Code', Consolas, 'Courier New', monospace";

function drawBackground(ctx, width, height, camera) {
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.04,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.8
  );
  grad.addColorStop(0, '#07101c');
  grad.addColorStop(0.55, '#040810');
  grad.addColorStop(1, '#020408');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Whisper-faint tactical coordinate crosshairs (no circular rings)
  const spacing = 180;
  const screenSpacing = spacing * camera.zoom;
  if (screenSpacing < 28) return;

  const halfW = width / (2 * camera.zoom) + spacing;
  const halfH = height / (2 * camera.zoom) + spacing;
  const startX = Math.floor((camera.x - halfW) / spacing) * spacing;
  const endX = Math.ceil((camera.x + halfW) / spacing) * spacing;
  const startY = Math.floor((camera.y - halfH) / spacing) * spacing;
  const endY = Math.ceil((camera.y + halfH) / spacing) * spacing;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  const arm = Math.max(3.5, 4.5 / Math.max(camera.zoom, 0.35));
  ctx.strokeStyle = 'rgba(125, 175, 220, 0.065)';
  ctx.lineWidth = 1 / Math.max(camera.zoom, 0.35);
  ctx.beginPath();

  for (let gx = startX; gx <= endX; gx += spacing) {
    for (let gy = startY; gy <= endY; gy += spacing) {
      ctx.moveTo(gx - arm, gy);
      ctx.lineTo(gx + arm, gy);
      ctx.moveTo(gx, gy - arm);
      ctx.lineTo(gx, gy + arm);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Subtle ambient light fields behind major subject clusters so the macro
 * topography stays legible when zoomed far out.
 */
function drawClusterFields(ctx, nodes, camera) {
  const boost = camera.zoom < 0.65 ? 0.9 : 0.38;

  for (const node of nodes) {
    if (node.type !== 'topic') continue;
    const x = node.position?.x ?? 0;
    const y = node.position?.y ?? 0;
    const radius = 195;

    const grad = ctx.createRadialGradient(x, y, 4, x, y, radius);
    grad.addColorStop(0, `rgba(56, 189, 248, ${0.052 * boost})`);
    grad.addColorStop(0.55, `rgba(14, 116, 144, ${0.018 * boost})`);
    grad.addColorStop(1, 'rgba(14, 116, 144, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Sharp Machine-style corner targeting brackets (`[ ]` reticle) for active nodes.
 */
function drawTargetingBrackets(ctx, x, y, radius, color) {
  const pad = radius + 8;
  const corner = Math.max(5.5, radius * 0.42);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(x - pad, y - pad + corner);
  ctx.lineTo(x - pad, y - pad);
  ctx.lineTo(x - pad + corner, y - pad);
  // Top-right
  ctx.moveTo(x + pad - corner, y - pad);
  ctx.lineTo(x + pad, y - pad);
  ctx.lineTo(x + pad, y - pad + corner);
  // Bottom-right
  ctx.moveTo(x + pad, y + pad - corner);
  ctx.lineTo(x + pad, y + pad);
  ctx.lineTo(x + pad - corner, y + pad);
  // Bottom-left
  ctx.moveTo(x - pad + corner, y + pad);
  ctx.lineTo(x - pad, y + pad);
  ctx.lineTo(x - pad, y + pad - corner);
  ctx.stroke();
  ctx.restore();
}

/**
 * Central Personal Brain node styled as a precision optical information core.
 */
function drawCentralCore(ctx, time, animate, isSelected, isHovered) {
  const meta = getNodeTypeMeta('central');
  const r = meta.radius;
  const pulse = animate ? Math.sin(time * 1.1) : 0;

  // Crisp cool optical aura
  const auraR = r * (2.6 + pulse * 0.08);
  const aura = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, auraR);
  aura.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  aura.addColorStop(0.45, 'rgba(14, 165, 233, 0.06)');
  aura.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Outer counter-rotating segmented precision arcs
  ctx.save();
  if (animate) ctx.rotate(time * 0.12);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
  ctx.lineWidth = 1.15;
  const outerR = r + 15;
  for (let i = 0; i < 4; i += 1) {
    const start = i * (Math.PI / 2) + 0.24;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, start, start + Math.PI / 2 - 0.48);
    ctx.stroke();
  }
  ctx.restore();

  // Inner counter-rotating tick ring
  ctx.save();
  if (animate) ctx.rotate(-time * 0.07);
  const tickR = r + 6;
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const len = i % 6 === 0 ? 5.5 : 2.5;
    ctx.moveTo(Math.cos(a) * tickR, Math.sin(a) * tickR);
    ctx.lineTo(Math.cos(a) * (tickR + len), Math.sin(a) * (tickR + len));
  }
  ctx.stroke();
  ctx.restore();

  // Crisp optical core shell
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#071322';
  ctx.fill();
  ctx.strokeStyle = isSelected || isHovered ? '#f0f9ff' : '#38bdf8';
  ctx.lineWidth = isSelected ? 2 : 1.5;
  ctx.stroke();

  // Fine inner crosshair + glowing core dot
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-r + 6, 0);
  ctx.lineTo(-9, 0);
  ctx.moveTo(9, 0);
  ctx.lineTo(r - 6, 0);
  ctx.moveTo(0, -r + 6);
  ctx.lineTo(0, -9);
  ctx.moveTo(0, 9);
  ctx.lineTo(0, r - 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
  ctx.fillStyle = '#f0f9ff';
  ctx.fill();

  if (isSelected || isHovered) {
    drawTargetingBrackets(ctx, 0, 0, r + 15, '#e0f2fe');
  }
}

function drawRegularNode(ctx, node, meta, dimmed, isSelected, isHovered, isNeighbor) {
  const x = node.position?.x ?? 0;
  const y = node.position?.y ?? 0;
  const r = meta.radius;

  ctx.save();
  ctx.globalAlpha = dimmed ? 0.16 : 1;

  // Compact crisp pinpoint halo (never blurry mud)
  const haloR = r * (isSelected ? 2.4 : isHovered ? 2.1 : 1.65);
  const halo = ctx.createRadialGradient(x, y, r * 0.2, x, y, haloR);
  halo.addColorStop(0, meta.glowColor);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, haloR, 0, Math.PI * 2);
  ctx.fill();

  if (node.type === 'topic') {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#081424';
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#f8fafc' : meta.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.26)';
    ctx.lineWidth = 0.9;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = meta.coreColor;
    ctx.fill();
  } else if (node.type === 'subtopic') {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#07111e';
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#f8fafc' : isHovered || isNeighbor ? meta.coreColor : meta.color;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = meta.coreColor;
    ctx.fill();
  } else if (meta.shape === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(x, y - r - 1.5);
    ctx.lineTo(x + r + 1.5, y);
    ctx.lineTo(x, y + r + 1.5);
    ctx.lineTo(x - r - 1.5, y);
    ctx.closePath();
    ctx.fillStyle = '#0c111a';
    ctx.fill();
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = isSelected || isHovered ? 1.8 : 1.25;
    ctx.stroke();

    ctx.fillStyle = meta.coreColor;
    ctx.font = `700 ${Math.round(r * 1.1)}px ${MONO_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x, y + 0.5);
  } else if (meta.shape === 'square') {
    const s = r * 1.7;
    ctx.fillStyle = '#060c16';
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = isSelected || isHovered ? 1.7 : 1.2;
    ctx.strokeRect(x - s / 2, y - s / 2, s, s);

    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = meta.color;
    ctx.fill();
  } else if (meta.shape === 'ring') {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0b1018';
    ctx.fill();
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = isSelected || isHovered ? 2 : 1.45;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = meta.coreColor;
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? '#f8fafc' : meta.color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, r * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = meta.coreColor;
    ctx.fill();

    if (isHovered || isNeighbor) {
      ctx.beginPath();
      ctx.arc(x, y, r + 3, 0, Math.PI * 2);
      ctx.strokeStyle = meta.coreColor;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }

  if (isSelected || isHovered) {
    drawTargetingBrackets(ctx, x, y, r, isSelected ? '#e0f2fe' : meta.color);
  }

  ctx.restore();
}

function drawConnections(ctx, connections, nodeById, camera, time, animate, state) {
  const { selectedNodeId, hoveredNodeId, hoveredConnectionId, showCrossLinks } = state;
  const focusNodeId = selectedNodeId || hoveredNodeId;
  const zoomScale = Math.max(camera.zoom * 0.85, 0.45);

  for (let i = 0; i < connections.length; i += 1) {
    const conn = connections[i];
    const src = nodeById.get(conn.sourceId);
    const dst = nodeById.get(conn.targetId);
    if (!src || !dst) continue;

    const { cx, cy, isParentEdge } = getEdgeControlPoint(src, dst, conn);
    if (!isParentEdge && !showCrossLinks) continue;

    const srcMeta = getNodeTypeMeta(src.type);
    const dstMeta = getNodeTypeMeta(dst.type);
    const touchesFocus =
      focusNodeId && (conn.sourceId === focusNodeId || conn.targetId === focusNodeId);
    const isHoveredEdge = hoveredConnectionId === conn.id;

    // Keep cross-topic links subtly visible even at distant zoom so the entire
    // network reads as one interconnected information system.
    if (!touchesFocus && !isHoveredEdge && isParentEdge) {
      if (
        (camera.zoom < srcMeta.minZoomForNode && src.type !== 'topic' && src.type !== 'central') ||
        (camera.zoom < dstMeta.minZoomForNode && dst.type !== 'topic' && dst.type !== 'central')
      ) {
        continue;
      }
    }

    const sx = src.position?.x ?? 0;
    const sy = src.position?.y ?? 0;
    const tx = dst.position?.x ?? 0;
    const ty = dst.position?.y ?? 0;

    // Fine razor-sharp network lines. Brightness/thickness NEVER encode strength or recency.
    const isPrimaryLink =
      isParentEdge && (src.type === 'central' || dst.type === 'central');

    let strokeStyle;
    let baseWidth = isPrimaryLink ? 1.45 : isParentEdge ? 0.95 : 0.78;
    let dashed = false;

    if (isHoveredEdge || touchesFocus) {
      strokeStyle = isParentEdge
        ? 'rgba(186, 230, 253, 0.9)'
        : 'rgba(94, 234, 212, 0.9)';
      baseWidth = 1.45;
      dashed = !isParentEdge;
    } else if (focusNodeId) {
      strokeStyle = 'rgba(100, 140, 180, 0.055)';
      dashed = !isParentEdge;
    } else {
      strokeStyle = isPrimaryLink
        ? 'rgba(125, 211, 252, 0.44)'
        : isParentEdge
          ? 'rgba(96, 165, 215, 0.27)'
          : 'rgba(94, 200, 210, 0.16)';
      dashed = !isParentEdge;
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, tx, ty);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = baseWidth / zoomScale;
    if (dashed) {
      const dashLen = 4 / Math.max(camera.zoom, 0.4);
      ctx.setLineDash([dashLen, dashLen * 1.4]);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Restrained live data-packet motes gliding along real structural & cross-topic paths
    if (animate && !focusNodeId && (isPrimaryLink || i % 7 === 0)) {
      const speed = isPrimaryLink ? 0.16 : 0.11;
      const t = (time * speed + i * 0.19) % 1;
      const pt = getQuadraticPoint(sx, sy, cx, cy, tx, ty, t);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, (isPrimaryLink ? 2.1 : 1.5) / zoomScale, 0, Math.PI * 2);
      ctx.fillStyle = isParentEdge
        ? 'rgba(224, 242, 254, 0.78)'
        : 'rgba(94, 234, 212, 0.65)';
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawEdgeLabelPill(ctx, conn, nodeById, camera, width, height) {
  const src = nodeById.get(conn.sourceId);
  const dst = nodeById.get(conn.targetId);
  if (!src || !dst) return;

  const { cx, cy } = getEdgeControlPoint(src, dst, conn);
  const mid = getQuadraticPoint(
    src.position?.x ?? 0,
    src.position?.y ?? 0,
    cx,
    cy,
    dst.position?.x ?? 0,
    dst.position?.y ?? 0,
    0.5
  );

  const sx = (mid.x - camera.x) * camera.zoom + width / 2;
  const sy = (mid.y - camera.y) * camera.zoom + height / 2;
  const rel = getRelationshipMeta(conn.relationshipType);
  const text = rel.label.toUpperCase();

  ctx.save();
  ctx.font = `600 10px ${MONO_FAMILY}`;
  const metrics = ctx.measureText(text);
  const pillW = metrics.width + 14;
  const pillH = 20;

  ctx.fillStyle = 'rgba(4, 10, 19, 0.96)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(sx - pillW / 2, sy - pillH / 2, pillW, pillH, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, sx, sy + 0.5);
  ctx.restore();
}

function rectsOverlap(a, b) {
  return !(
    a.x + a.w < b.x ||
    b.x + b.w < a.x ||
    a.y + a.h < b.y ||
    b.y + b.h < a.y
  );
}

function drawLabels(ctx, nodes, camera, width, height, state) {
  const { selectedNodeId, hoveredNodeId, neighborIds } = state;
  const focusNodeId = selectedNodeId || hoveredNodeId;

  const priority = {
    central: 0,
    topic: 1,
    subtopic: 2,
    concept: 3,
    question: 4,
    idea: 5,
    note: 6,
    source: 7,
  };

  const sorted = [...nodes].sort((a, b) => {
    const aFocused = a.id === selectedNodeId || a.id === hoveredNodeId ? -10 : 0;
    const bFocused = b.id === selectedNodeId || b.id === hoveredNodeId ? -10 : 0;
    return (priority[a.type] ?? 8) + aFocused - ((priority[b.type] ?? 8) + bFocused);
  });

  const placedBoxes = [];

  for (const node of sorted) {
    const meta = getNodeTypeMeta(node.type);
    const isFocused = node.id === selectedNodeId || node.id === hoveredNodeId;
    const isNeighbor = neighborIds.has(node.id);

    if (!isFocused && !isNeighbor && camera.zoom < meta.minZoomForLabel) {
      continue;
    }

    const wx = node.position?.x ?? 0;
    const wy = node.position?.y ?? 0;
    const sx = (wx - camera.x) * camera.zoom + width / 2;
    const sy = (wy - camera.y) * camera.zoom + height / 2;

    if (sx < -140 || sx > width + 140 || sy < -60 || sy > height + 60) {
      continue;
    }

    const isCentral = node.type === 'central';
    const isTopic = node.type === 'topic';
    const labelText = isCentral || isTopic ? node.title.toUpperCase() : node.title;
    const fontFamily = isCentral || isTopic ? MONO_FAMILY : FONT_FAMILY;
    const fontSize = isCentral ? 11 : isTopic ? 11.2 : node.type === 'subtopic' ? 10.8 : 10.2;
    const fontWeight = isCentral || isTopic ? 650 : 500;

    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    const textWidth = ctx.measureText(labelText).width;
    const offsetY = (meta.radius + (isCentral ? 26 : isTopic ? 15 : 10)) * Math.max(camera.zoom, 0.72);
    const lx = sx;
    const ly = sy + Math.min(offsetY, meta.radius * camera.zoom + 28);

    const padX = isCentral ? 10 : 5;
    const box = {
      x: lx - textWidth / 2 - padX,
      y: ly - fontSize / 2 - 4,
      w: textWidth + padX * 2,
      h: fontSize + 7,
    };

    if (!isFocused && !isCentral && placedBoxes.some((other) => rectsOverlap(box, other))) {
      continue;
    }
    placedBoxes.push(box);

    const dimmed = Boolean(focusNodeId && !isFocused && !isNeighbor);
    ctx.save();
    ctx.globalAlpha = dimmed ? 0.18 : 1;

    ctx.fillStyle = isCentral ? 'rgba(4, 12, 24, 0.92)' : 'rgba(3, 8, 16, 0.78)';
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, isCentral || isTopic ? 3 : 4);
    ctx.fill();

    if (isCentral || isFocused) {
      ctx.strokeStyle = isCentral ? 'rgba(56, 189, 248, 0.5)' : 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.fillStyle = isCentral
      ? '#e0f2fe'
      : isFocused
        ? '#ffffff'
        : isTopic
          ? '#bae6fd'
          : '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, lx, ly + 0.5);
    ctx.restore();
  }
}

export function renderBrainFrame(ctx, width, height, data, camera, state, time) {
  const { nodes, connections, nodeById } = data;
  const { selectedNodeId, hoveredNodeId, hoveredConnectionId, animate, showCrossLinks } = state;

  const focusNodeId = selectedNodeId || hoveredNodeId;
  const neighborIds = new Set();

  if (focusNodeId) {
    for (const conn of connections) {
      if (conn.sourceId === focusNodeId) neighborIds.add(conn.targetId);
      if (conn.targetId === focusNodeId) neighborIds.add(conn.sourceId);
    }
  }

  // 1. Deep dark background with whisper-faint coordinate crosshairs
  drawBackground(ctx, width, height, camera);

  // 2. World-space information network
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  drawClusterFields(ctx, nodes, camera);
  drawConnections(ctx, connections, nodeById, camera, time, animate, state);

  const pad = 130 / Math.max(camera.zoom, 0.3);
  const halfW = width / (2 * camera.zoom) + pad;
  const halfH = height / (2 * camera.zoom) + pad;

  for (const node of nodes) {
    const meta = getNodeTypeMeta(node.type);
    const isFocused = node.id === selectedNodeId || node.id === hoveredNodeId;
    const isNeighbor = neighborIds.has(node.id);

    // Keep tiny data points faintly visible even at distant zoom so the network
    // reads like a vast system of hundreds of interconnected points.
    const distantPointOnly =
      !isFocused &&
      !isNeighbor &&
      camera.zoom < meta.minZoomForNode &&
      node.type !== 'central' &&
      node.type !== 'topic';

    const nx = node.position?.x ?? 0;
    const ny = node.position?.y ?? 0;
    if (
      nx < camera.x - halfW ||
      nx > camera.x + halfW ||
      ny < camera.y - halfH ||
      ny > camera.y + halfH
    ) {
      continue;
    }

    const dimmed = Boolean(focusNodeId && !isFocused && !isNeighbor);
    if (node.type === 'central') {
      drawCentralCore(
        ctx,
        time,
        animate,
        node.id === selectedNodeId,
        node.id === hoveredNodeId
      );
    } else if (distantPointOnly) {
      ctx.save();
      ctx.globalAlpha = dimmed ? 0.12 : 0.62;
      ctx.fillStyle = meta.color;
      ctx.beginPath();
      ctx.arc(nx, ny, Math.max(2.6, 2.2 / Math.max(camera.zoom, 0.25)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      drawRegularNode(
        ctx,
        node,
        meta,
        dimmed,
        node.id === selectedNodeId,
        node.id === hoveredNodeId,
        isNeighbor
      );
    }
  }

  ctx.restore();

  // 3. Crisp screen-space labels
  drawLabels(ctx, nodes, camera, width, height, {
    selectedNodeId,
    hoveredNodeId,
    neighborIds,
  });

  // 4. Hovered edge relationship pill
  if (hoveredConnectionId && showCrossLinks !== undefined) {
    const edge = connections.find((c) => c.id === hoveredConnectionId);
    if (edge) {
      drawEdgeLabelPill(ctx, edge, nodeById, camera, width, height);
    }
  }
}
