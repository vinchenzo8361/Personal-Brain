import { getNodeTypeMeta } from '../../data/nodeTypes.js';
import { getRelationshipMeta } from '../../data/relationshipTypes.js';
import { getEdgeControlPoint, getQuadraticPoint } from './hitTest.js';

/**
 * HTML5 Canvas 2D renderer — "The Machine" (Person of Interest) neural
 * activation network visualization.
 *
 * Highlights:
 * - Deep near-black background with whisper-faint coordinate crosshairs.
 * - Two-pass fine luminous pathways (soft ambient sheath + crisp hairline core)
 *   drawn strictly from real node connections — zero decorative fake edges.
 * - Continuous cross-topic pathways weaving the whole system into one living web.
 * - Real-time cascading neural activation signals with tapered comet trails
 *   and gentle arrival ripples propagating across connected nodes.
 * - Uniform neutrality: brightness and thickness NEVER encode strength or recency.
 * - Cohesive dark optical-glass node styling distinguishing semantic roles cleanly.
 */

const FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO_FAMILY =
  "'Cascadia Code', 'Fira Code', Consolas, 'Courier New', monospace";

function drawBackground(ctx, width, height, camera) {
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.03,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.85
  );
  grad.addColorStop(0, '#07111e');
  grad.addColorStop(0.52, '#03070f');
  grad.addColorStop(1, '#010306');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle tactical micro-crosshairs in world space
  const spacing = 190;
  if (spacing * camera.zoom < 30) return;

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

  const arm = Math.max(3, 4 / Math.max(camera.zoom, 0.35));
  ctx.strokeStyle = 'rgba(110, 165, 220, 0.055)';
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
 * Soft overlapping regional glow fields so clusters blend into one cohesive
 * information-processing system rather than separate isolated circles.
 */
function drawSystemFields(ctx, nodes, camera) {
  const boost = camera.zoom < 0.65 ? 1 : 0.42;
  for (const node of nodes) {
    if (node.type !== 'topic') continue;
    const x = node.position?.x ?? 0;
    const y = node.position?.y ?? 0;
    const radius = 260;

    const grad = ctx.createRadialGradient(x, y, 8, x, y, radius);
    grad.addColorStop(0, `rgba(56, 189, 248, ${0.055 * boost})`);
    grad.addColorStop(0.5, `rgba(45, 212, 191, ${0.02 * boost})`);
    grad.addColorStop(1, 'rgba(14, 116, 144, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTargetingBrackets(ctx, x, y, radius, color) {
  const pad = radius + 9;
  const corner = Math.max(5.5, radius * 0.42);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - pad, y - pad + corner);
  ctx.lineTo(x - pad, y - pad);
  ctx.lineTo(x - pad + corner, y - pad);
  ctx.moveTo(x + pad - corner, y - pad);
  ctx.lineTo(x + pad, y - pad);
  ctx.lineTo(x + pad, y - pad + corner);
  ctx.moveTo(x + pad, y + pad - corner);
  ctx.lineTo(x + pad, y + pad);
  ctx.lineTo(x + pad - corner, y + pad);
  ctx.moveTo(x - pad + corner, y + pad);
  ctx.lineTo(x - pad, y + pad);
  ctx.lineTo(x - pad, y + pad - corner);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws luminous two-pass neural pathways from real connections.
 */
function drawConnections(ctx, connections, nodeById, camera, state) {
  const { selectedNodeId, hoveredNodeId, hoveredConnectionId, showCrossLinks } = state;
  const focusNodeId = selectedNodeId || hoveredNodeId;
  const zoomScale = Math.max(camera.zoom * 0.85, 0.42);

  // Batch normal glow & core paths for crisp performance
  for (let i = 0; i < connections.length; i += 1) {
    const conn = connections[i];
    const src = nodeById.get(conn.sourceId);
    const dst = nodeById.get(conn.targetId);
    if (!src || !dst) continue;

    const { cx, cy, isParentEdge } = getEdgeControlPoint(src, dst, conn);
    if (!isParentEdge && !showCrossLinks) continue;

    const touchesFocus =
      focusNodeId && (conn.sourceId === focusNodeId || conn.targetId === focusNodeId);
    const isHoveredEdge = hoveredConnectionId === conn.id;

    const sx = src.position?.x ?? 0;
    const sy = src.position?.y ?? 0;
    const tx = dst.position?.x ?? 0;
    const ty = dst.position?.y ?? 0;

    const isPrimaryLink =
      isParentEdge && (src.type === 'central' || dst.type === 'central');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, tx, ty);

    // Subtle two-pass luminescence (never encodes connection strength or recency)
    if (isHoveredEdge || touchesFocus) {
      ctx.strokeStyle = isParentEdge
        ? 'rgba(56, 189, 248, 0.34)'
        : 'rgba(45, 212, 191, 0.34)';
      ctx.lineWidth = 4.6 / zoomScale;
      ctx.stroke();

      ctx.strokeStyle = isParentEdge
        ? 'rgba(224, 242, 254, 0.94)'
        : 'rgba(153, 246, 228, 0.94)';
      ctx.lineWidth = 1.55 / zoomScale;
      ctx.stroke();
    } else if (focusNodeId) {
      ctx.strokeStyle = 'rgba(90, 140, 190, 0.06)';
      ctx.lineWidth = 0.7 / zoomScale;
      ctx.stroke();
    } else {
      // Soft under-glow makes the entire web feel projected & luminous
      ctx.strokeStyle = isPrimaryLink
        ? 'rgba(56, 189, 248, 0.14)'
        : isParentEdge
          ? 'rgba(56, 189, 248, 0.075)'
          : 'rgba(45, 212, 191, 0.06)';
      ctx.lineWidth = (isPrimaryLink ? 4.4 : 2.8) / zoomScale;
      ctx.stroke();

      // Crisp fine luminous filament core
      ctx.strokeStyle = isPrimaryLink
        ? 'rgba(165, 222, 255, 0.56)'
        : isParentEdge
          ? 'rgba(115, 190, 238, 0.36)'
          : 'rgba(94, 220, 215, 0.25)';
      ctx.lineWidth = (isPrimaryLink ? 1.4 : isParentEdge ? 0.95 : 0.8) / zoomScale;
      ctx.stroke();
    }

    ctx.restore();
  }
}

/**
 * Draws travelling neural activation streaks with tapered luminous comet tails
 * along real connection curves.
 */
function drawActivationSignals(ctx, signals, nodeById, camera, dimmed) {
  if (!signals || signals.length === 0) return;

  const zoomScale = Math.max(camera.zoom * 0.85, 0.42);
  const trailLen = 0.2;
  const steps = 6;

  ctx.save();
  ctx.globalAlpha = dimmed ? 0.28 : 1;
  ctx.lineCap = 'round';

  for (let i = 0; i < signals.length; i += 1) {
    const sig = signals[i];
    const src = nodeById.get(sig.conn.sourceId);
    const dst = nodeById.get(sig.conn.targetId);
    if (!src || !dst) continue;

    const { cx, cy } = getEdgeControlPoint(src, dst, sig.conn);
    const sx = src.position?.x ?? 0;
    const sy = src.position?.y ?? 0;
    const tx = dst.position?.x ?? 0;
    const ty = dst.position?.y ?? 0;

    const headT = sig.forward ? sig.progress : 1 - sig.progress;
    const rgb = sig.tone === 'teal' ? '94, 234, 212' : '125, 211, 252';

    // Tapered glowing comet segments behind the signal head
    for (let s = 0; s < steps; s += 1) {
      const f0 = s / steps;
      const f1 = (s + 1) / steps;
      const t0 = sig.forward
        ? Math.max(0, headT - trailLen * (1 - f0))
        : Math.min(1, headT + trailLen * (1 - f0));
      const t1 = sig.forward
        ? Math.max(0, headT - trailLen * (1 - f1))
        : Math.min(1, headT + trailLen * (1 - f1));

      if (Math.abs(t1 - t0) < 0.002) continue;
      const p0 = getQuadraticPoint(sx, sy, cx, cy, tx, ty, t0);
      const p1 = getQuadraticPoint(sx, sy, cx, cy, tx, ty, t1);

      const alpha = f1 * f1 * 0.82;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
      ctx.lineWidth = (1.1 + f1 * 1.9) / zoomScale;
      ctx.stroke();
    }

    // Crisp luminous signal head
    const head = getQuadraticPoint(sx, sy, cx, cy, tx, ty, headT);
    const headR = 3.2 / zoomScale;
    const glow = ctx.createRadialGradient(head.x, head.y, 0.2, head.x, head.y, headR * 3.1);
    glow.addColorStop(0, 'rgba(248, 252, 255, 0.95)');
    glow.addColorStop(0.35, `rgba(${rgb}, 0.65)`);
    glow.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(head.x, head.y, headR * 3.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws gentle expanding activation rings on nodes momentarily receiving a signal.
 */
function drawActivationRipples(ctx, ripples, nodeById, time, camera) {
  if (!ripples || ripples.length === 0) return;

  const zoomScale = Math.max(camera.zoom * 0.85, 0.45);
  ctx.save();
  for (let i = 0; i < ripples.length; i += 1) {
    const rip = ripples[i];
    const age = (time - rip.startedAt) / rip.duration;
    if (age < 0 || age >= 1) continue;

    const node = nodeById.get(rip.nodeId);
    if (!node) continue;

    const meta = getNodeTypeMeta(node.type);
    const x = node.position?.x ?? 0;
    const y = node.position?.y ?? 0;
    const radius = meta.radius + age * (meta.radius * 1.85 + 14);
    const alpha = (1 - age) * (1 - age) * 0.6;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle =
      node.type === 'central'
        ? `rgba(224, 242, 254, ${alpha})`
        : `rgba(125, 211, 252, ${alpha})`;
    ctx.lineWidth = 1.25 / zoomScale;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCentralCore(ctx, time, animate, isSelected, isHovered) {
  const meta = getNodeTypeMeta('central');
  const r = meta.radius;
  const pulse = animate ? Math.sin(time * 1.2) : 0;

  const auraR = r * (3.1 + pulse * 0.14);
  const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, auraR);
  aura.addColorStop(0, 'rgba(125, 211, 252, 0.28)');
  aura.addColorStop(0.4, 'rgba(56, 189, 248, 0.09)');
  aura.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Outer counter-rotating segmented arcs
  ctx.save();
  if (animate) ctx.rotate(time * 0.14);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.48)';
  ctx.lineWidth = 1.2;
  const outerR = r + 16;
  for (let i = 0; i < 4; i += 1) {
    const start = i * (Math.PI / 2) + 0.22;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, start, start + Math.PI / 2 - 0.44);
    ctx.stroke();
  }
  ctx.restore();

  // Inner counter-rotating tick reticle
  ctx.save();
  if (animate) ctx.rotate(-time * 0.09);
  const tickR = r + 6.5;
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.4)';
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

  // Dark optical glass shell
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#061120';
  ctx.fill();
  ctx.strokeStyle = isSelected || isHovered ? '#ffffff' : '#7dd3fc';
  ctx.lineWidth = isSelected ? 2 : 1.5;
  ctx.stroke();

  // Crosshair & core nucleus
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-r + 6, 0);
  ctx.lineTo(-10, 0);
  ctx.moveTo(10, 0);
  ctx.lineTo(r - 6, 0);
  ctx.moveTo(0, -r + 6);
  ctx.lineTo(0, -10);
  ctx.moveTo(0, 10);
  ctx.lineTo(0, r - 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();

  if (isSelected || isHovered) {
    drawTargetingBrackets(ctx, 0, 0, r + 15, '#f0f9ff');
  }
}

function drawRegularNode(ctx, node, meta, dimmed, isSelected, isHovered, isNeighbor, activationBoost) {
  const x = node.position?.x ?? 0;
  const y = node.position?.y ?? 0;
  const r = meta.radius;

  ctx.save();
  ctx.globalAlpha = dimmed ? 0.16 : 1;

  // Cohesive luminous glow (brief subtle flare when an activation signal arrives)
  const haloScale = isSelected ? 2.6 : isHovered ? 2.3 : 1.75 + activationBoost * 0.9;
  const haloR = r * haloScale;
  const halo = ctx.createRadialGradient(x, y, r * 0.15, x, y, haloR);
  halo.addColorStop(
    0,
    activationBoost > 0.05 ? 'rgba(224, 242, 254, 0.42)' : meta.glowColor
  );
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, haloR, 0, Math.PI * 2);
  ctx.fill();

  if (node.type === 'topic') {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#071323';
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#f8fafc' : meta.color;
    ctx.lineWidth = 1.55;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, r + 5.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
    ctx.lineWidth = 0.9;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(x, y, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = activationBoost > 0.2 ? '#ffffff' : meta.coreColor;
    ctx.fill();
  } else if (node.type === 'subtopic') {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#06101d';
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#f8fafc' : isHovered || isNeighbor ? meta.coreColor : meta.color;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = activationBoost > 0.2 ? '#ffffff' : meta.coreColor;
    ctx.fill();
  } else if (meta.shape === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(x, y - r - 1.5);
    ctx.lineTo(x + r + 1.5, y);
    ctx.lineTo(x, y + r + 1.5);
    ctx.lineTo(x - r - 1.5, y);
    ctx.closePath();
    ctx.fillStyle = '#0a1019';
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
    ctx.fillStyle = '#060d18';
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = isSelected || isHovered ? 1.7 : 1.2;
    ctx.strokeRect(x - s / 2, y - s / 2, s, s);

    ctx.beginPath();
    ctx.arc(x, y, 1.9, 0, Math.PI * 2);
    ctx.fillStyle = meta.color;
    ctx.fill();
  } else if (meta.shape === 'ring') {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0a1019';
    ctx.fill();
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = isSelected || isHovered ? 2 : 1.45;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = meta.coreColor;
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctx.fillStyle = '#07111f';
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#f8fafc' : meta.color;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = activationBoost > 0.2 ? '#ffffff' : meta.coreColor;
    ctx.fill();
  }

  if (isSelected || isHovered) {
    drawTargetingBrackets(ctx, x, y, r, isSelected ? '#f0f9ff' : meta.color);
  }

  ctx.restore();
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

  ctx.fillStyle = 'rgba(3, 9, 18, 0.96)';
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(sx - pillW / 2, sy - pillH / 2, pillW, pillH, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f0f9ff';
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
    const offsetY = (meta.radius + (isCentral ? 27 : isTopic ? 16 : 10)) * Math.max(camera.zoom, 0.72);
    const lx = sx;
    const ly = sy + Math.min(offsetY, meta.radius * camera.zoom + 29);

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
    ctx.globalAlpha = dimmed ? 0.16 : 1;

    ctx.fillStyle = isCentral ? 'rgba(3, 10, 22, 0.92)' : 'rgba(2, 7, 15, 0.78)';
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, isCentral || isTopic ? 3 : 4);
    ctx.fill();

    if (isCentral || isFocused) {
      ctx.strokeStyle = isCentral ? 'rgba(125, 211, 252, 0.55)' : 'rgba(224, 242, 254, 0.6)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.fillStyle = isCentral
      ? '#f0f9ff'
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

export function renderBrainFrame(ctx, width, height, data, camera, state, time, activation = null) {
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

  // Build quick boost lookup for nodes currently rippling from an activation wave
  const rippleBoosts = new Map();
  const ripples = activation ? activation.ripples : [];
  for (let i = 0; i < ripples.length; i += 1) {
    const rip = ripples[i];
    const age = (time - rip.startedAt) / rip.duration;
    if (age >= 0 && age < 1) {
      const boost = 1 - age;
      const prev = rippleBoosts.get(rip.nodeId) || 0;
      if (boost > prev) rippleBoosts.set(rip.nodeId, boost);
    }
  }

  // 1. Deep dark background + subtle micro-crosshairs
  drawBackground(ctx, width, height, camera);

  // 2. World-space luminous network
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  drawSystemFields(ctx, nodes, camera);
  drawConnections(ctx, connections, nodeById, camera, state);

  if (animate && activation?.signals?.length) {
    drawActivationSignals(
      ctx,
      activation.signals,
      nodeById,
      camera,
      Boolean(focusNodeId)
    );
  }

  if (animate && ripples.length) {
    drawActivationRipples(ctx, ripples, nodeById, time, camera);
  }

  const pad = 130 / Math.max(camera.zoom, 0.3);
  const halfW = width / (2 * camera.zoom) + pad;
  const halfH = height / (2 * camera.zoom) + pad;

  for (const node of nodes) {
    const meta = getNodeTypeMeta(node.type);
    const isFocused = node.id === selectedNodeId || node.id === hoveredNodeId;
    const isNeighbor = neighborIds.has(node.id);
    const boost = rippleBoosts.get(node.id) || 0;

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
      const dotR = Math.max(2.6, 2.2 / Math.max(camera.zoom, 0.25)) * (1 + boost * 0.45);
      ctx.save();
      ctx.globalAlpha = dimmed ? 0.1 : Math.min(1, 0.68 + boost * 0.32);
      ctx.fillStyle = boost > 0.25 ? '#f0f9ff' : meta.color;
      ctx.beginPath();
      ctx.arc(nx, ny, dotR, 0, Math.PI * 2);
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
        isNeighbor,
        boost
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
