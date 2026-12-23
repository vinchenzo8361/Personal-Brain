/**
 * Lightweight cascading neural activation engine for The Machine aesthetic.
 *
 * All signals travel strictly along REAL connections in the user's brain
 * (zero fake decorative lines). Bounded active caps keep animations smooth
 * even as the knowledge network grows.
 *
 * Signals spawn uniformly across the network — they never represent
 * recency, popularity, or connection strength.
 */

const MAX_SIGNALS = 26;
const MAX_RIPPLES = 28;

export function createActivationEngine() {
  let signals = [];
  let ripples = [];
  let spawnCooldown = 0.2;
  let lastTime = null;
  let cachedAdjKey = '';
  let adjacency = new Map();

  function ensureAdjacency(connections, showCrossLinks, isCrossEdgeFn) {
    const key = `${connections.length}:${showCrossLinks ? 1 : 0}`;
    if (key === cachedAdjKey && adjacency.size > 0) return;
    cachedAdjKey = key;
    adjacency = new Map();

    for (const conn of connections) {
      if (!showCrossLinks && isCrossEdgeFn(conn)) continue;
      if (!adjacency.has(conn.sourceId)) adjacency.set(conn.sourceId, []);
      if (!adjacency.has(conn.targetId)) adjacency.set(conn.targetId, []);
      adjacency.get(conn.sourceId).push({ conn, nextId: conn.targetId, forward: true });
      adjacency.get(conn.targetId).push({ conn, nextId: conn.sourceId, forward: false });
    }
  }

  function addRipple(nodeId, time) {
    if (ripples.length >= MAX_RIPPLES) {
      ripples.shift();
    }
    ripples.push({ nodeId, startedAt: time, duration: 0.95 });
  }

  function spawnFromNode(nodeId, hopsLeft, time, excludeConnId = null) {
    const options = adjacency.get(nodeId);
    if (!options || options.length === 0 || signals.length >= MAX_SIGNALS) return;

    const candidates = excludeConnId
      ? options.filter((o) => o.conn.id !== excludeConnId)
      : options;
    if (candidates.length === 0) return;

    const choice = candidates[Math.floor(Math.random() * candidates.length)];
    signals.push({
      connId: choice.conn.id,
      conn: choice.conn,
      fromId: nodeId,
      toId: choice.nextId,
      forward: choice.forward,
      progress: 0,
      speed: 0.62 + Math.random() * 0.34, // subtle organic pacing, uniform meaning
      hopsLeft,
      tone: choice.conn.relationshipType === 'part_of' ? 'ice' : 'teal',
    });
  }

  function step(time, data, showCrossLinks, isCrossEdgeFn) {
    if (lastTime === null) {
      lastTime = time;
    }
    const dt = Math.min(0.05, Math.max(0, time - lastTime));
    lastTime = time;

    ensureAdjacency(data.connections, showCrossLinks, isCrossEdgeFn);

    // Seed gentle continuous activation waves from central core or active clusters
    spawnCooldown -= dt;
    if (spawnCooldown <= 0 && signals.length < MAX_SIGNALS) {
      spawnCooldown = 0.24 + Math.random() * 0.36;

      if (Math.random() < 0.34 && adjacency.has('node-central')) {
        spawnFromNode('node-central', 3, time);
        addRipple('node-central', time);
      } else {
        const nodeIds = [...adjacency.keys()];
        if (nodeIds.length > 0) {
          const seedId = nodeIds[Math.floor(Math.random() * nodeIds.length)];
          spawnFromNode(seedId, 2, time);
          addRipple(seedId, time);
        }
      }
    }

    // Advance active signals and cascade softly on arrival
    const nextSignals = [];
    for (let i = 0; i < signals.length; i += 1) {
      const sig = signals[i];
      sig.progress += dt * sig.speed;

      if (sig.progress >= 1) {
        addRipple(sig.toId, time);
        if (sig.hopsLeft > 0) {
          const branchCount = Math.random() < 0.32 ? 2 : 1;
          for (let b = 0; b < branchCount; b += 1) {
            if (signals.length + nextSignals.length < MAX_SIGNALS) {
              spawnFromNode(sig.toId, sig.hopsLeft - 1, time, sig.connId);
            }
          }
        }
      } else {
        nextSignals.push(sig);
      }
    }
    signals = nextSignals;

    // Prune expired ripples
    ripples = ripples.filter((r) => time - r.startedAt < r.duration);
  }

  function reset() {
    signals = [];
    ripples = [];
    spawnCooldown = 0.15;
    lastTime = null;
  }

  return {
    step,
    reset,
    getSignals: () => signals,
    getRipples: () => ripples,
  };
}
