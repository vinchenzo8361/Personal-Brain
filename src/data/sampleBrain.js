import {
  DEFAULT_BRAIN_CELL_ID,
  createBrainCell,
  createConnection,
  createNode,
} from '../models/factories.js';
import { getNodeTypeMeta } from './nodeTypes.js';
import { SAMPLE_CROSS_LINKS, SAMPLE_TOPICS } from './sampleBrainContent.js';

/**
 * Deterministic generator for the expanded starter sample brain (~200 nodes).
 *
 * Features:
 * - Permanent central `Personal Brain` node fixed at (0, 0).
 * - 11 major topics arranged organically around the center with natural jitter.
 * - Subtopics and leaves fan outward radially from their parent branch.
 * - One-time deterministic anti-overlap relaxation keeps clusters clean,
 *   sprawling, and biological without cramming nodes on top of each other.
 * - Seeded ONCE on first launch into IndexedDB (Part B); reloading never
 *   duplicates or resets user edits.
 */

const SAMPLE_TIMESTAMP = '2026-12-22T12:00:00.000Z';

function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

/** Deterministic small offset so clusters feel organic instead of rigid geometry. */
function hashJitter(str, magnitude) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const normalized = ((hash >>> 0) % 1000) / 1000;
  return (normalized * 2 - 1) * magnitude;
}

/**
 * Brief deterministic overlap resolver run strictly while constructing the
 * initial sample coordinates. Anchors `central` and gently preserves each
 * topic's sector so the 11 clusters stay distinct and balanced.
 */
function relaxSamplePositions(nodes, iterations = 36) {
  const byId = new Map(nodes.map((n) => [n.id, n]));

  for (let iter = 0; iter < iterations; iter += 1) {
    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      if (a.type === 'central') continue;

      const rA = getNodeTypeMeta(a.type).radius;

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const rB = getNodeTypeMeta(b.type).radius;

        let dx = b.position.x - a.position.x;
        let dy = b.position.y - a.position.y;
        let dist = Math.hypot(dx, dy);

        // Give slightly wider spacing to higher-level nodes so labels stay readable
        const extraPad =
          a.type === 'topic' || b.type === 'topic'
            ? 56
            : a.type === 'subtopic' || b.type === 'subtopic'
              ? 38
              : 32;
        const minDist = rA + rB + extraPad;

        if (dist === 0) {
          dx = 1;
          dy = 0;
          dist = 1;
        }

        if (dist < minDist) {
          const push = (minDist - dist) * 0.42;
          const nx = dx / dist;
          const ny = dy / dist;

          const aFixed = a.type === 'topic';
          const bFixed = b.type === 'central' || b.type === 'topic';

          if (!aFixed && !bFixed) {
            a.position.x -= nx * push * 0.5;
            a.position.y -= ny * push * 0.5;
            b.position.x += nx * push * 0.5;
            b.position.y += ny * push * 0.5;
          } else if (aFixed && !bFixed) {
            b.position.x += nx * push;
            b.position.y += ny * push;
          } else if (!aFixed && bFixed) {
            a.position.x -= nx * push;
            a.position.y -= ny * push;
          }
        }
      }

      // Gentle radial tether toward each node's parent branch so clusters stay cohesive
      if (a.type !== 'topic' && a.parentTopicId) {
        const parent = byId.get(a.parentTopicId);
        if (parent) {
          const targetDist = a.type === 'subtopic' ? 165 : 108;
          const dx = a.position.x - parent.position.x;
          const dy = a.position.y - parent.position.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist > targetDist + 35) {
            const pull = (dist - (targetDist + 35)) * 0.08;
            a.position.x -= (dx / dist) * pull;
            a.position.y -= (dy / dist) * pull;
          }
        }
      }
    }
  }

  for (const node of nodes) {
    if (node.type === 'central') {
      node.position.x = 0;
      node.position.y = 0;
      node.position.locked = true;
    } else {
      node.position.x = Math.round(node.position.x);
      node.position.y = Math.round(node.position.y);
    }
  }
}

export function buildSampleBrain() {
  const brainCells = [
    createBrainCell({
      id: DEFAULT_BRAIN_CELL_ID,
      name: 'Personal Brain',
      centerX: 0,
      centerY: 0,
      createdAt: SAMPLE_TIMESTAMP,
    }),
  ];

  const nodes = [
    createNode({
      id: 'node-central',
      type: 'central',
      title: 'Personal Brain',
      content:
        'The permanent center of your external knowledge network. Every topic, subtopic, note, idea, question, and source grows outward from here.',
      position: { x: 0, y: 0, locked: true },
      isSample: false,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
  ];

  // Track exact IDs generated for child entries so cross-links stay strictly valid
  const generatedIds = new Set(['node-central']);

  for (const topic of SAMPLE_TOPICS) {
    const topicAngle = degToRad(topic.angleDeg);
    const topicX = Math.cos(topicAngle) * topic.radius;
    const topicY = Math.sin(topicAngle) * topic.radius;

    nodes.push(
      createNode({
        id: topic.id,
        type: 'topic',
        title: topic.title,
        content: topic.content,
        parentTopicId: 'node-central',
        position: { x: topicX, y: topicY, locked: false },
        isSample: true,
        createdAt: SAMPLE_TIMESTAMP,
        updatedAt: SAMPLE_TIMESTAMP,
      })
    );
    generatedIds.add(topic.id);

    const topicPrefix = topic.id.replace(/^node-/, '');
    const subCount = topic.subtopics.length;
    const subSpread = Math.min(0.68, Math.max(0.42, (subCount - 1) * 0.24));

    topic.subtopics.forEach((sub, sIdx) => {
      const subOffset =
        subCount === 1 ? 0 : (sIdx / (subCount - 1) - 0.5) * subSpread * 2;
      const subAngle = topicAngle + subOffset + hashJitter(sub.id, 0.08);
      const subDist = 175 + hashJitter(`${sub.id}-d`, 34);
      const subX = topicX + Math.cos(subAngle) * subDist;
      const subY = topicY + Math.sin(subAngle) * subDist;

      nodes.push(
        createNode({
          id: sub.id,
          type: 'subtopic',
          title: sub.title,
          content: sub.content,
          parentTopicId: topic.id,
          position: { x: subX, y: subY, locked: false },
          isSample: true,
          createdAt: SAMPLE_TIMESTAMP,
          updatedAt: SAMPLE_TIMESTAMP,
        })
      );
      generatedIds.add(sub.id);

      const childCount = sub.children.length;
      const childSpread = Math.min(1.05, Math.max(0.45, (childCount - 1) * 0.29));

      sub.children.forEach((entry, cIdx) => {
        const [suffix, type, title, content, sourceMeta] = entry;
        const id = `node-${topicPrefix}-${suffix}`;
        const childOffset =
          childCount === 1
            ? 0
            : (cIdx / (childCount - 1) - 0.5) * childSpread * 2;
        const childAngle = subAngle + childOffset + hashJitter(id, 0.12);
        const tierPush = cIdx % 2 === 1 ? 38 : 0;
        const childDist = 112 + tierPush + hashJitter(`${id}-r`, 20);

        nodes.push(
          createNode({
            id,
            type,
            title,
            content,
            parentTopicId: sub.id,
            sourceMeta: type === 'source' ? sourceMeta : null,
            position: {
              x: subX + Math.cos(childAngle) * childDist,
              y: subY + Math.sin(childAngle) * childDist,
              locked: false,
            },
            isSample: true,
            createdAt: SAMPLE_TIMESTAMP,
            updatedAt: SAMPLE_TIMESTAMP,
          })
        );
        generatedIds.add(id);
      });
    });
  }

  // Spread overlapping starter nodes organically while keeping macro clusters distinct
  relaxSamplePositions(nodes, 40);

  // Structural parent-branch links (`part_of`)
  const structuralConnections = nodes
    .filter((node) => node.parentTopicId)
    .map((node) =>
      createConnection({
        id: `conn-parent-${node.id}`,
        sourceId: node.id,
        targetId: node.parentTopicId,
        relationshipType: 'part_of',
        note: '',
        origin: 'manual',
        isSample: node.isSample,
        createdAt: SAMPLE_TIMESTAMP,
        updatedAt: SAMPLE_TIMESTAMP,
      })
    );

  // Cross-topic semantic links (skip any whose endpoints aren't present)
  const crossConnections = [];
  for (let i = 0; i < SAMPLE_CROSS_LINKS.length; i += 1) {
    const [sourceId, targetId, relationshipType, note] = SAMPLE_CROSS_LINKS[i];
    if (!generatedIds.has(sourceId) || !generatedIds.has(targetId)) {
      continue;
    }
    crossConnections.push(
      createConnection({
        id: `conn-cross-${i + 1}`,
        sourceId,
        targetId,
        relationshipType,
        note,
        origin: 'manual',
        isSample: true,
        createdAt: SAMPLE_TIMESTAMP,
        updatedAt: SAMPLE_TIMESTAMP,
      })
    );
  }

  return {
    brainCells,
    nodes,
    connections: [...structuralConnections, ...crossConnections],
    documents: [],
    documentLinks: [],
    pathways: [],
    suggestions: [],
  };
}
