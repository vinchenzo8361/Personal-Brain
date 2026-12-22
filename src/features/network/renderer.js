import { getNodeTypeMeta } from '../../data/nodeTypes.js';
import { getRelationshipMeta } from '../../data/relationshipTypes.js';
import { getEdgeControlPoint, getQuadraticPoint } from './hitTest.js';

/**
 * HTML5 Canvas 2D renderer — Biological Neuron + The Machine aesthetic.
 *
 * Design principles:
 * - No circular target rings or wheel spokes across the canvas.
 * - Central `Personal Brain` renders as an organic multipolar neuron soma
 *   with gentle curved membrane lobes where major dendrites emerge.
 * - Structural dendritic branches curve smoothly outward with subtle organic
 *   sheath glow (reflecting biological hierarchy: soma -> trunk -> subtopic -> twig).
 * - Peer and cross-topic synaptic links stay uniform neutral thin filaments
 *   (thickness and brightness NEVER encode connection strength or recency).
 * - Semantic node sizes & colors strictly reflect role (never recency or text length).
 * - Progressive zoom detail (LOD) and label overlap culling keep ~300 nodes clean.
 */

const FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function drawBackground(ctx, width, height) {
  // Deep slate/obsidian organic backdrop — subtle vignette, zero circular wheel rings
  const grad = ctx.createRadialGradient(
    width * 0.48,
    height * 0.5,
    Math.min(width, height) * 0.04,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  grad.addColorStop(0, '#0c1625');
  grad.addColorStop(0.58, '#070d17');
  grad.addColorStop(1, '#04070d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Draws faint bioluminescent atmospheric haze along each primary dendrite
 * branch so the cell silhouette reads organically when zoomed far out.
 */
function drawDendriteNebula(ctx, nodes, camera) {
  const boost = camera.zoom < 0.6 ? 1 : 0.48;

  for (const node of nodes) {
    if (node.type !== 'topic' && node.type !== 'subtopic') continue;
    const x = node.position?.x ?? 0;
    const y = node.position?.y ?? 0;
    const isTopic = node.type === 'topic';
    const radius = isTopic ? 205 : 105;
    const alpha = isTopic ? 0.068 * boost : 0.032 * boost;

    const grad = ctx.createRadialGradient(x, y, 6, x, y, radius);
    grad.addColorStop(0, isTopic ? `rgba(56, 189, 248, ${alpha})` : `rgba(45, 212, 191, ${alpha})`);
    grad.addColorStop(0.5, `rgba(14, 116, 144, ${alpha * 0.42})`);
    grad.addColorStop(1, 'rgba(14, 116, 144, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws soft tapered organic root flares connecting the central soma membrane
 * smoothly into each primary dendrite trunk.
 */
function drawSomaDendriteFlares(ctx, nodes) {
  const topics = nodes.filter((n) => n.type === 'topic');

  ctx.save();
  for (const topic of topics) {
    const tx = topic.position?.x ?? 0;
    const ty = topic.position?.y ?? 0;
    const angle = Math.atan2(ty, tx);
    const perp = angle + Math.PI / 2;

    const baseDist = 24;
    const flareLen = 78;
    const halfWidth = 11;

    const tipX = Math.cos(angle) * flareLen;
    const tipY = Math.sin(angle) * flareLen;

    const leftX = Math.cos(angle) * baseDist + Math.cos(perp) * halfWidth;
    const leftY = Math.sin(angle) * baseDist + Math.sin(perp) * halfWidth;
    const rightX = Math.cos(angle) * baseDist - Math.cos(perp) * halfWidth;
    const rightY = Math.sin(angle) * baseDist - Math.sin(perp) * halfWidth;

    const midL_X = Math.cos(angle) * (flareLen * 0.55) + Math.cos(perp) * 3.5;
    const midL_Y = Math.sin(angle) * (flareLen * 0.55) + Math.sin(perp) * 3.5;
    const midR_X = Math.cos(angle) * (flareLen * 0.55) - Math.cos(perp) * 3.5;
    const midR_Y = Math.sin(angle) * (flareLen * 0.55) - Math.sin(perp) * 3.5;

    const grad = ctx.createLinearGradient(0, 0, tipX, tipY);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
    grad.addColorStop(0.55, 'rgba(45, 212, 191, 0.14)');
    grad.addColorStop(1, 'rgba(45, 212, 191, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.quadraticCurveTo(midL_X, midL_Y, tipX, tipY);
    ctx.quadraticCurveTo(midR_X, midR_Y, rightX, rightY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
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

  const arcSpan = 0.52;
  for (let i = 0; i < 4; i += 1) {
    const start = i * (Math.PI / 2) - arcSpan / 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, start, start + arcSpan);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws the central Personal Brain node as an organic biological neuron soma
 * (subtle lobed membrane influenced by outgoing primary dendrites) fused with
 * restrained Machine-style inner nucleus telemetry.
 */
function drawCentralSoma(ctx, node, topics, time, animate, isSelected, isHovered) {
  const meta = getNodeTypeMeta('central');
  const x = 0;
  const y = 0;
  const pulse = animate ? Math.sin(time * 1.1) : 0;

  // Soft wide bioluminescent soma field
  const auraR = meta.radius * (3.4 + pulse * 0.15);
  const aura = ctx.createRadialGradient(x, y, meta.radius * 0.35, x, y, auraR);
  aura.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
  aura.addColorStop(0.38, 'rgba(45, 212, 191, 0.12)');
  aura.addColorStop(1, 'rgba(14, 116, 144, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(x, y, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Organic lobed membrane path reaching slightly toward each major dendrite
  const samples = 72;
  const topicAngles = topics.map((t) => Math.atan2(t.position?.y ?? 0, t.position?.x ?? 0));

  const traceMembrane = (radiusOffset = 0, scalePulse = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= samples; i += 1) {
      const a = (i / samples) * Math.PI * 2;
      let lobe = 0;
      for (let t = 0; t < topicAngles.length; t += 1) {
        let diff = Math.abs(a - topicAngles[t]);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff < 0.42) {
          const factor = Math.cos((diff / 0.42) * (Math.PI / 2));
          lobe += factor * factor * 9.5;
        }
      }
      const wave = Math.sin(a * 5 + (animate ? time * 0.35 : 0)) * 1.2;
      const r = meta.radius + radiusOffset + Math.min(13, lobe) + wave + scalePulse;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  // Faint outer biological membrane halo
  traceMembrane(10, pulse * 1.8);
  ctx.fillStyle = 'rgba(14, 165, 233, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Main soma cell body
  const bodyGrad = ctx.createRadialGradient(-7, -7, 4, 0, 0, meta.radius + 12);
  bodyGrad.addColorStop(0, '#f0f9ff');
  bodyGrad.addColorStop(0.38, '#7dd3fc');
  bodyGrad.addColorStop(0.75, '#0c4a6e');
  bodyGrad.addColorStop(1, '#062033');
  traceMembrane(0, pulse * 0.7);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = isSelected || isHovered ? '#e0f2fe' : '#38bdf8';
  ctx.lineWidth = isSelected ? 2.2 : 1.5;
  ctx.stroke();

  // Subtle inner telemetry ring inside soma (compact, restrained nod to The Machine)
  ctx.save();
  if (animate) ctx.rotate(time * 0.09);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Cell nucleus
  ctx.beginPath();
  ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = '#061322';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#e0f2fe';
  ctx.fill();

  if (isSelected || isHovered) {
    drawSelectionReticle(ctx, x, y, meta.radius + 14, time, '#bae6fd');
  }
}

function drawRegularNode(ctx, node, meta, dimmed, isSelected, isHovered, isNeighbor, time) {
  const x = node.position?.x ?? 0;
  const y = node.position?.y ?? 0;
  const r = meta.radius;

  ctx.save();
  ctx.globalAlpha = dimmed ? 0.2 : 1;

  // Soft glow halo
  const haloR = r * (isSelected ? 2.9 : isHovered ? 2.5 : 1.95);
  const halo = ctx.createRadialGradient(x, y, r * 0.25, x, y, haloR);
  halo.addColorStop(0, meta.glowColor);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, haloR, 0, Math.PI * 2);
  ctx.fill();

  if (meta.shape === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(x, y - r - 1.5);
    ctx.lineTo(x + r + 1.5, y);
    ctx.lineTo(x, y + r + 1.5);
    ctx.lineTo(x - r - 1.5, y);
    ctx.closePath();
    ctx.fillStyle = '#121826';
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
    const s = r * 1.75;
    ctx.beginPath();
    ctx.roundRect(x - s / 2, y - s / 2, s, s, 2.5);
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
    const grad = ctx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.1, x, y, r);
    grad.addColorStop(0, meta.coreColor);
    grad.addColorStop(0.55, meta.color);
    grad.addColorStop(1, '#0d2036');

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = isSelected ? '#f8fafc' : isHovered || isNeighbor ? meta.coreColor : meta.color;
    ctx.lineWidth = node.type === 'topic' ? 1.8 : 1.25;
    ctx.stroke();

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

function drawConnections(ctx, connections, nodeById, camera, time, animate, state) {
  const { selectedNodeId, hoveredNodeId, hoveredConnectionId, showCrossLinks } = state;
  const focusNodeId = selectedNodeId || hoveredNodeId;
  const zoomScale = Math.max(camera.zoom * 0.85, 0.55);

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

    // Progressive zoom visibility (edges touching focus stay visible)
    if (!touchesFocus && !isHoveredEdge) {
      if (!isParentEdge && camera.zoom < 0.34) continue;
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

    // Structural dendritic hierarchy level (biological anatomy: trunk -> branch -> twig).
    // NOTE: Peer/cross-topic edges NEVER encode strength or recency with width/brightness.
    const isPrimaryTrunk =
      isParentEdge && (src.type === 'central' || dst.type === 'central');
    const isSecondaryBranch =
      isParentEdge &&
      !isPrimaryTrunk &&
      (src.type === 'topic' || dst.type === 'topic');

    ctx.save();

    // Soft organic sheath glow strictly along structural dendritic trunks
    if (isPrimaryTrunk || isSecondaryBranch) {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cx, cy, tx, ty);
      ctx.strokeStyle = touchesFocus
        ? 'rgba(56, 189, 248, 0.24)'
        : focusNodeId
          ? 'rgba(56, 189, 248, 0.03)'
          : isPrimaryTrunk
            ? 'rgba(56, 189, 248, 0.14)'
            : 'rgba(45, 212, 191, 0.08)';
      ctx.lineWidth = (isPrimaryTrunk ? 11 : 5.5) / zoomScale;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    let strokeStyle;
    let baseWidth = isPrimaryTrunk ? 2.6 : isSecondaryBranch ? 1.6 : 1.05;
    let dashed = false;

    if (isHoveredEdge || touchesFocus) {
      strokeStyle = isParentEdge
        ? 'rgba(125, 211, 252, 0.88)'
        : 'rgba(94, 234, 212, 0.88)';
      baseWidth = Math.max(baseWidth, 1.55);
      dashed = !isParentEdge;
    } else if (focusNodeId) {
      strokeStyle = 'rgba(148, 163, 184, 0.07)';
      dashed = !isParentEdge;
    } else {
      strokeStyle = isPrimaryTrunk
        ? 'rgba(96, 185, 235, 0.56)'
        : isSecondaryBranch
          ? 'rgba(72, 170, 215, 0.42)'
          : isParentEdge
            ? 'rgba(96, 155, 205, 0.28)'
            : 'rgba(94, 180, 195, 0.18)';
      dashed = !isParentEdge;
    }

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, tx, ty);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = baseWidth / zoomScale;
    ctx.lineCap = 'round';
    if (dashed) {
      const dashLen = 4.5 / Math.max(camera.zoom, 0.45);
      ctx.setLineDash([dashLen, dashLen * 1.25]);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Calm atmospheric signal motes along structural trunks (uniform, never strength/recency)
    if (animate && (isPrimaryTrunk || (isSecondaryBranch && i % 2 === 0)) && !focusNodeId) {
      const t = (time * 0.13 + i * 0.27) % 1;
      const pt = getQuadraticPoint(sx, sy, cx, cy, tx, ty, t);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, (isPrimaryTrunk ? 2.4 : 1.7) / zoomScale, 0, Math.PI * 2);
      ctx.fillStyle = isPrimaryTrunk
        ? 'rgba(186, 230, 253, 0.72)'
        : 'rgba(125, 211, 252, 0.5)';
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
  const text = rel.label;

  ctx.save();
  ctx.font = `600 11px ${FONT_FAMILY}`;
  const metrics = ctx.measureText(text);
  const pillW = metrics.width + 16;
  const pillH = 22;

  ctx.fillStyle = 'rgba(10, 18, 32, 0.95)';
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
    const labelText = isCentral ? node.title.toUpperCase() : node.title;
    const fontSize = isCentral ? 11.5 : isTopic ? 13 : node.type === 'subtopic' ? 11.2 : 10.5;
    const fontWeight = isCentral || isTopic ? 650 : 500;

    ctx.font = `${fontWeight} ${fontSize}px ${FONT_FAMILY}`;
    const textWidth = ctx.measureText(labelText).width;
    const offsetY = (meta.radius + (isCentral ? 26 : isTopic ? 15 : 10)) * Math.max(camera.zoom, 0.72);
    const lx = sx;
    const ly = sy + Math.min(offsetY, meta.radius * camera.zoom + 28);

    const padX = isCentral ? 10 : 5;
    const box = {
      x: lx - textWidth / 2 - padX,
      y: ly - fontSize / 2 - 4,
      w: textWidth + padX * 2,
      h: fontSize + 8,
    };

    if (!isFocused && !isCentral && placedBoxes.some((other) => rectsOverlap(box, other))) {
      continue;
    }
    placedBoxes.push(box);

    const dimmed = Boolean(focusNodeId && !isFocused && !isNeighbor);
    ctx.save();
    ctx.globalAlpha = dimmed ? 0.22 : 1;

    ctx.fillStyle = isCentral ? 'rgba(8, 17, 32, 0.92)' : 'rgba(6, 11, 20, 0.78)';
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, isCentral ? 999 : 5);
    ctx.fill();

    if (isCentral || isFocused) {
      ctx.strokeStyle = isCentral ? 'rgba(56, 189, 248, 0.5)' : 'rgba(125, 211, 252, 0.55)';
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

  const topics = nodes.filter((n) => n.type === 'topic');

  // 1. Dark organic backdrop (zero wheel rings)
  drawBackground(ctx, width, height);

  // 2. World-space neuron layers
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  drawDendriteNebula(ctx, nodes, camera);
  drawSomaDendriteFlares(ctx, nodes);
  drawConnections(ctx, connections, nodeById, camera, time, animate, state);

  const pad = 130 / Math.max(camera.zoom, 0.3);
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
      drawCentralSoma(
        ctx,
        node,
        topics,
        time,
        animate,
        node.id === selectedNodeId,
        node.id === hoveredNodeId
      );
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
