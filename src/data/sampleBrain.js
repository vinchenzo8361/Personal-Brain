import {
  DEFAULT_BRAIN_CELL_ID,
  createBrainCell,
  createConnection,
  createNode,
} from '../models/factories.js';
import { getNodeTypeMeta } from './nodeTypes.js';
import { SAMPLE_CROSS_LINKS, SAMPLE_TOPICS } from './sampleBrainContent.js';
import { EXTRA_CROSS_LINKS, EXTRA_SUBTOPICS_BY_TOPIC } from './sampleBrainContentExtra.js';

/**
 * Deterministic generator for the v2 biological-neuron-morphology sample brain.
 *
 * Morphology highlights:
 * - Central `Personal Brain` soma permanently fixed at (0, 0).
 * - Asymmetric multipolar neuron silhouette (elongated sweeping axon-like
 *   pathway toward the right through Transportation -> Infrastructure/Energy,
 *   apical dendrite crown stretching upward, and sweeping basal arbors left/down).
 * - Varying branch lengths and irregular fork angles for a truly organic feel.
 * - ~295+ richly written nodes across 11 topics with ~125 cross-topic pathways.
 */

export const SAMPLE_VERSION = 2;
export const SAMPLE_V1_TIMESTAMP = '2026-12-22T12:00:00.000Z';
export const SAMPLE_TIMESTAMP = '2026-12-22T18:00:00.000Z';

function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

/** Deterministic pseudo-random value in [-magnitude, +magnitude]. */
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
 * Brief deterministic overlap resolver that clears cramped leaves while
 * preserving the asymmetric multipolar neuron silhouette (central & topics
 * stay anchored to their organic dendrite trunks).
 */
function relaxNeuronPositions(nodes, iterations = 38) {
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

        const extraPad =
          a.type === 'topic' || b.type === 'topic'
            ? 60
            : a.type === 'subtopic' || b.type === 'subtopic'
              ? 42
              : 34;
        const minDist = rA + rB + extraPad;

        if (dist === 0) {
          dx = 1;
          dy = 0;
          dist = 1;
        }

        if (dist < minDist) {
          const push = (minDist - dist) * 0.44;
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

      // Gentle parent tether prevents wandering twigs from detaching from their dendrite
      if (a.type !== 'topic' && a.parentTopicId) {
        const parent = byId.get(a.parentTopicId);
        if (parent) {
          const maxDist = a.type === 'subtopic' ? 275 : 180;
          const dx = a.position.x - parent.position.x;
          const dy = a.position.y - parent.position.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist > maxDist) {
            const pull = (dist - maxDist) * 0.12;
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
        'The permanent cell body (soma) of your external knowledge brain. Major subject dendrites grow outward organically and branch into interconnected subtopics, concepts, discoveries, questions, ideas, and sources.',
      position: { x: 0, y: 0, locked: true },
      isSample: false,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
  ];

  const generatedIds = new Set(['node-central']);

  for (const topic of SAMPLE_TOPICS) {
    const topicX = topic.x ?? Math.cos(degToRad(topic.angleDeg)) * topic.radius;
    const topicY = topic.y ?? Math.sin(degToRad(topic.angleDeg)) * topic.radius;
    const trunkAngle = degToRad(topic.trunkAngleDeg ?? topic.angleDeg);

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
    const extraSubs = EXTRA_SUBTOPICS_BY_TOPIC[topic.id] || [];
    const allSubtopics = [...topic.subtopics, ...extraSubs];
    const subCount = allSubtopics.length;

    // Asymmetric dendritic fan spread — varies organically per topic
    const fanHalf = Math.min(0.95, Math.max(0.55, (subCount - 1) * 0.21));

    allSubtopics.forEach((sub, sIdx) => {
      const normalized = subCount === 1 ? 0 : sIdx / (subCount - 1) - 0.5;
      const subAngle =
        trunkAngle + normalized * fanHalf * 2 + hashJitter(sub.id, 0.22);

      // Vary dendrite fork length noticeably so branches never sit on neat rings
      const subDist =
        165 +
        (sIdx % 3 === 1 ? 58 : sIdx % 3 === 2 ? 26 : 0) +
        hashJitter(`${sub.id}-len`, 34);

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
      const childSpread = Math.min(1.12, Math.max(0.45, (childCount - 1) * 0.3));

      sub.children.forEach((entry, cIdx) => {
        const [suffix, type, title, content, sourceMeta] = entry;
        const id = `node-${topicPrefix}-${suffix}`;
        const childNorm = childCount === 1 ? 0 : cIdx / (childCount - 1) - 0.5;
        const childAngle =
          subAngle + childNorm * childSpread * 2 + hashJitter(id, 0.24);

        // Staggered organic twig lengths (gives branching arbor texture!)
        const twigTier = cIdx % 3 === 1 ? 48 : cIdx % 3 === 2 ? 22 : 0;
        const childDist = 96 + twigTier + hashJitter(`${id}-twig`, 26);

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

  relaxNeuronPositions(nodes, 42);

  // Structural dendritic branch links (`part_of`)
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

  // Inter-branch synaptic cross-links
  const allCross = [...SAMPLE_CROSS_LINKS, ...EXTRA_CROSS_LINKS];
  const crossConnections = [];
  for (let i = 0; i < allCross.length; i += 1) {
    const [sourceId, targetId, relationshipType, note] = allCross[i];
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
