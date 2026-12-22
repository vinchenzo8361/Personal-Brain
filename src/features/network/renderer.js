import { getNodeTypeMeta } from '../../data/nodeTypes.js';
import { getRelationshipMeta } from '../../data/relationshipTypes.js';
import { getEdgeControlPoint, getQuadraticPoint } from './hitTest.js';

/**
 * HTML5 Canvas 2D renderer for Personal Knowledge Brain.
 *
 * Visual language:
 * - Biological neuron branching + restrained HUD precision inspired by The Machine.
 * - Deep dark obsidian/slate backdrop with subtle concentric reference rings.
 * - Uniform edge stroke thickness/brightness (never encodes connection strength).
 * - Semantic node sizes & colors by type (never recency or text length).
 * - Progressive level-of-detail (LOD) + label collision culling so zooming stays clean.
 */

const FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function drawBackground(ctx, width, height, camera) {
  // Deep slate radial field centered on screen
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    Math.min(width, height) * 0.05,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72
  );
  grad.addColorStop(0, '#0d1726');
  grad.addColorStop(0.55, '#080e18');
  grad.addColorStop(1, '#05080f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle world-space concentric telemetry rings anchored on Personal Brain (0, 0)
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  const ringRadii = [210, 360, 520, 680, 860];
  ctx.lineWidth = 1 / Math.max(camera.zoom, 0.35);

  for (let i = 0; i < ringRadii.length; i += 1) {
    const r = ringRadii[i];
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      i === 0 ? 'rgba(56, 189, 248, 0.085)' : 'rgba(148, 163, 184, 0.042)';
    ctx.setLineDash(i % 2 === 1 ? [4 / camera.zoom, 8 / camera.zoom] : []);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Very faint cardinal axis hairlines through (0, 0)
  const axisLen = 960;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.04)';
  ctx.beginPath();
  ctx.moveTo(-axisLen, 0);
  ctx.lineTo(axisLen, 0);
  ctx.moveTo(0, -axisLen);
  ctx.lineTo(0, axisLen);
  ctx.stroke();

  ctx.restore();
}

function drawClusterHalos(ctx, nodes, camera) {
  // Soft organic cluster glows around major topics so macro structure reads from afar
  const haloBoost = camera.zoom < 0.65 ? 0.95 : 0.45;
  for (const node of nodes) {
    if (node.type !== 'topic') continue;
    const x = node.position?.x ?? 0;
    const y = node.position?.y ?? 0;
    const radius = 175;

    const grad = ctx.createRadialGradient(x, y, 8, x, y, radius);
    grad.addColorStop(0, `rgba(56, 189, 248, ${0.068 * haloBoost})`);
    grad.addColorStop(0.55, `rgba(45, 212, 191, ${0.025 * haloBoost})`);
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSelectionReticle(ctx, x, y, radius, time, color) {
  const r = radius + 9;
  const rot = time * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 1.6;

  // Four subtle precision corner arcs (The Machine focus lock feel)
  const arcSpan = 0.52;
  for (let i = 0; i < 4; i += 1) {
    const start = i * (Math.PI / 2) - arcSpan / 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, start, start + arcSpan);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCentralNode(ctx, node, time, animate, isSelected, isHovered) {
  const meta = getNodeTypeMeta('central');
  const x = 0;
  const y = 0;
  const pulse = animate ? Math.sin(time * 1.15) : 0;

  // Outer ambient soma aura
  const auraR = meta.radius * (2.6 + pulse * 0.14);
  const aura = ctx.createRadialGradient(x, y, meta.radius * 0.4, x, y, auraR);
  aura.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
  aura.addColorStop(0.45, 'rgba(45, 212, 191, 0.10)');
  aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(x, y, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Precision telemetry outer ring with subtle ticks
  const reticleR = meta.radius + 14;
  ctx.save();
  ctx.translate(x, y);
  if (animate) ctx.rotate(time * 0.08);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, reticleR, 0, Math.PI * 2);
  ctx.stroke();

  const ticks = 12;
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
  for (let i = 0; i < ticks; i += 1) {
    const a = (i / ticks) * Math.PI * 2;
    const inner = i % 3 === 0 ? reticleR - 5 : reticleR - 2.5;
    const outer = i % 3 === 0 ? reticleR + 5 : reticleR + 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle biological inner pulse ring
  const pulseR = meta.radius + 5 + pulse * 2.5;
  ctx.beginPath();
  ctx.arc(x, y, pulseR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.32)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Main central body
  const bodyGrad = ctx.createRadialGradient(x - 6, y - 6, 4, x, y, meta.radius);
  bodyGrad.addColorStop(0, '#f0f9ff');
  bodyGrad.addColorStop(0.5, '#7dd3fc');
  bodyGrad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(x, y, meta.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isSelected || isHovered ? '#e0f2fe' : '#38bdf8';
  ctx.lineWidth = isSelected ? 2.4 : 1.6;
  ctx.stroke();

  // Crisp inner geometric nucleus (subtle nod to The Machine)
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#071220';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#e0f2fe';
  ctx.fill();

  if (isSelected || isHovered) {
    drawSelectionReticle(ctx, x, y, meta.radius + 16, time, '#bae6fd');
  }
}

function drawRegularNode(ctx, node, meta, dimmed, isSelected, isHovered, isNeighbor, time) {
  const x = node.position?.x ?? 0;
  const y = node.position?.y ?? 0;
  const r = meta.radius;

  ctx.save();
  ctx.globalAlpha = dimmed ? 0.24 : 1;

  // Soft glow halo
  const haloR = r * (isSelected ? 2.8 : isHovered ? 2.5 : 1.9);
  const halo = ctx.createRadialGradient(x, y, r * 0.3, x, y, haloR);
  halo.addColorStop(0, meta.glowColor);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, haloR, 0, Math.PI * 2);
  ctx.fill();

  if (meta.shape === 'diamond') {
    // Question node — distinct rotated diamond outline
    ctx.beginPath();
    ctx.moveTo(x, y - r - 1.5);
    ctx.lineTo(x + r + 1.5, y);
    ctx.lineTo(x, y + r + 1.5);
    ctx.lineTo(x - r - 1.5, y);
    ctx.closePath();
    ctx.fillStyle = '#141926';
    ctx.fill();
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = isSelected || isHovered ? 2.2 : 1.5;
    ctx.stroke();

    ctx.fillStyle = meta.coreColor;
    ctx.font = `700 ${Math.round(r * 1.15)}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x, y + 0.5);
  } else if (meta.shape === 'square') {
    // Source node — crisp compact rounded square
    const s = r * 1.75;
    const rx = x - s / 2;
    const ry = y - s / 2;
    ctx.beginPath();
    ctx.roundRect(rx, ry, s, s, 2.5);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = isSelected || isHovered ? 2 : 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = meta.color;
    ctx.fill();
  } else if (meta.shape === 'ring') {
    // Idea node — distinct hollow glowing ring
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#121826';
    ctx.fill();
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = isSelected || isHovered ? 2.5 : 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, r * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = meta.coreColor;
    ctx.fill();
  } else {
    // Topic / Subtopic / Concept / Note — layered biological neuron circle
    const grad = ctx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.1, x, y, r);
    grad.addColorStop(0, meta.coreColor);
    grad.addColorStop(0.55, meta.color);
    grad.addColorStop(1, '#0f2238');

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = isSelected ? '#f8fafc' : isHovered || isNeighbor ? meta.coreColor : meta.color;
    ctx.lineWidth = node.type === 'topic' ? 1.8 : 1.25;
    ctx.stroke();

    // Subtle concentric ring on major topics for clear visual hierarchy
    if (node.type === 'topic') {
      ctx.beginPath();
      ctx.arc(x, y, r + 5.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  if (isSelected || isHovered) {
    drawSelectionReticle(ctx, x, y, r, time, isSelected ? '#e0f2fe' : meta.color);
  }

  ctx.restore();
}

function drawConnections(
  ctx,
  connections,
  nodeById,
  camera,
  time,
  animate,
  state
) {
  const { selectedNodeId, hoveredNodeId, hoveredConnectionId, showCrossLinks } = state;
  const focusNodeId = selectedNodeId || hoveredNodeId;

  for (let i = 0; i < connections.length; i += 1) {
    const conn = connections[i];
    const src = nodeById.get(conn.sourceId);
    const dst = nodeById.get(conn.targetId);
    if (!src || !dst) continue;

    const { cx, cy, isParentEdge } = getEdgeControlPoint(src, dst, conn);
    if (!isParentEdge && !showCrossLinks) continue;

    // Respect progressive zoom visibility (always show edges touching focused node)
    const srcMeta = getNodeTypeMeta(src.type);
    const dstMeta = getNodeTypeMeta(dst.type);
    const touchesFocus =
      focusNodeId && (conn.sourceId === focusNodeId || conn.targetId === focusNodeId);
    const isHoveredEdge = hoveredConnectionId === conn.id;

    if (!touchesFocus && !isHoveredEdge) {
      if (camera.zoom < Math.max(srcMeta.minZoomForNode, dstMeta.minZoomForNode) && !isParentEdge) {
        continue;
      }
      if (
        camera.zoom < Math.min(srcMeta.minZoomForNode, dstMeta.minZoomForNode) ||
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

    // Uniform neutral width and brightness by default (never encodes connection strength!)
    let strokeStyle;
    let lineWidth = 1.15;
    let dashed = false;

    if (isHoveredEdge || touchesFocus) {
      strokeStyle = isParentEdge
        ? 'rgba(125, 211, 252, 0.85)'
        : 'rgba(94, 234, 212, 0.85)';
      lineWidth = 1.6;
      dashed = !isParentEdge;
    } else if (focusNodeId) {
      strokeStyle = 'rgba(148, 163, 184, 0.08)';
      dashed = !isParentEdge;
    } else {
      strokeStyle = isParentEdge
        ? 'rgba(100, 160, 215, 0.34)'
        : 'rgba(94, 180, 195, 0.24)';
      dashed = !isParentEdge;
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, tx, ty);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth / Math.max(camera.zoom * 0.85, 0.55);
    if (dashed) {
      const dashLen = 5 / Math.max(camera.zoom, 0.5);
      ctx.setLineDash([dashLen, dashLen * 1.1]);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Subtle atmospheric neural impulse drifting calmly along structural lines
    // (uniform visual rate/opacity — never indicates recency or strength)
    if (animate && isParentEdge && !focusNodeId && i % 3 === 0) {
      const t = (time * 0.14 + i * 0.31) % 1;
      const pt = getQuadraticPoint(sx, sy, cx, cy, tx, ty, t);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.9 / Math.max(camera.zoom * 0.8, 0.55), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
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

  // Convert midpoint to screen space so pill stays crisp at any zoom
  const sx = (mid.x - camera.x) * camera.zoom + width / 2;
  const sy = (mid.y - camera.y) * camera.zoom + height / 2;

  const rel = getRelationshipMeta(conn.relationshipType);
  const text = rel.label;

  ctx.save();
  ctx.font = `600 11px ${FONT_FAMILY}`;
  const metrics = ctx.measureText(text);
  const padX = 8;
  const pillW = metrics.width + padX * 2;
  const pillH = 22;

  ctx.fillStyle = 'rgba(10, 18, 32, 0.94)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(sx - pillW / 2, sy - pillH / 2, pillW, pillH, 999);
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

  // Priority order so central & major topics always claim label space before tiny leaves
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

    // Progressive zoom label visibility (always show label on focused or direct neighbor nodes)
    if (!isFocused && !isNeighbor && camera.zoom < meta.minZoomForLabel) {
      continue;
    }

    const wx = node.position?.x ?? 0;
    const wy = node.position?.y ?? 0;
    const sx = (wx - camera.x) * camera.zoom + width / 2;
    const sy = (wy - camera.y) * camera.zoom + height / 2;

    // Skip labels well outside viewport
    if (sx < -140 || sx > width + 140 || sy < -60 || sy > height + 60) {
      continue;
    }

    const isCentral = node.type === 'central';
    const isTopic = node.type === 'topic';
    const labelText = isCentral ? node.title.toUpperCase() : node.title;
    const fontSize = isCentral ? 11.5 : isTopic ? 13 : node.type === 'subtopic' ? 11.5 : 10.5;
    const fontWeight = isCentral || isTopic ? 650 : 500;

    ctx.font = `${fontWeight} ${fontSize}px ${FONT_FAMILY}`;
    const textWidth = ctx.measureText(labelText).width;
    const offsetY = (meta.radius + (isCentral ? 23 : isTopic ? 15 : 10)) * Math.max(camera.zoom, 0.72);
    const lx = sx;
    const ly = sy + Math.min(offsetY, meta.radius * camera.zoom + 24);

    const padX = isCentral ? 10 : 5;
    const box = {
      x: lx - textWidth / 2 - padX,
      y: ly - fontSize / 2 - 4,
      w: textWidth + padX * 2,
      h: fontSize + 8,
    };

    // Collision culling (focused nodes bypass collision hiding)
    if (!isFocused && !isCentral && placedBoxes.some((other) => rectsOverlap(box, other))) {
      continue;
    }
    placedBoxes.push(box);

    const dimmed = Boolean(focusNodeId && !isFocused && !isNeighbor);
    ctx.save();
    ctx.globalAlpha = dimmed ? 0.25 : 1;

    // Crisp subtle backdrop pill improves legibility over curved filaments
    ctx.fillStyle = isCentral ? 'rgba(8, 17, 32, 0.9)' : 'rgba(6, 11, 20, 0.76)';
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, isCentral ? 999 : 5);
    ctx.fill();

    if (isCentral || isFocused) {
      ctx.strokeStyle = isCentral ? 'rgba(56, 189, 248, 0.45)' : 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.fillStyle = isCentral
      ? '#e0f2fe'
      : isFocused
        ? '#f8fafc'
        : isTopic
          ? '#e2e8f0'
          : '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, lx, ly + 0.5);
    ctx.restore();
  }
}

/**
 * Renders a complete frame of the Personal Knowledge Brain canvas.
 */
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

  // 1. Background & concentric telemetry grid
  drawBackground(ctx, width, height, camera);

  // 2. World-space layers
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  drawClusterHalos(ctx, nodes, camera);
  drawConnections(ctx, connections, nodeById, camera, time, animate, state);

  // Draw visible nodes (larger structural nodes beneath smaller detailed leaves if overlapping)
  const pad = 120 / Math.max(camera.zoom, 0.3);
  const halfW = width / (2 * camera.zoom) + pad;
  const halfH = height / (2 * camera.zoom) + pad;

  for (const node of nodes) {
    const meta = getNodeTypeMeta(node.type);
    const isFocused = node.id === selectedNodeId || node.id === hoveredNodeId;
    const isNeighbor = neighborIds.has(node.id);

    if (
      !isFocused &&
      !isNeighbor &&
      camera.zoom < meta.minZoomForNode &&
      node.type !== 'central' &&
      node.type !== 'topic'
    ) {
      continue;
    }

    // Viewport culling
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
      drawCentralNode(ctx, node, time, animate, node.id === selectedNodeId, node.id === hoveredNodeId);
    } else {
      drawRegularNode(
        ctx,
        node,
        meta,
        dimmed,
        node.id === selectedNodeId,
        node.id === hoveredNodeId,
        isNeighbor,
        time
      );
    }
  }

  ctx.restore();

  // 3. Crisp screen-space labels (progressive detail + overlap culling)
  drawLabels(ctx, nodes, camera, width, height, {
    selectedNodeId,
    hoveredNodeId,
    neighborIds,
  });

  // 4. Hovered edge relationship label pill
  if (hoveredConnectionId && showCrossLinks !== undefined) {
    const edge = connections.find((c) => c.id === hoveredConnectionId);
    if (edge) {
      drawEdgeLabelPill(ctx, edge, nodeById, camera, width, height);
    }
  }
}
