/**
 * Semantic node hierarchy and visual definitions.
 *
 * Design rules:
 * - Node radius depends strictly on semantic role, never on text length.
 * - Colors distinguish node types, never recency or connection strength.
 */

export const NODE_TYPE_ORDER = [
  'central',
  'topic',
  'subtopic',
  'concept',
  'note',
  'idea',
  'question',
  'source',
];

export const NODE_TYPES = {
  central: {
    id: 'central',
    label: 'Central Brain',
    shortLabel: 'Core',
    description: 'Permanent central anchor of this knowledge network.',
    radius: 30,
    color: '#38bdf8',
    coreColor: '#e6f4ff',
    glowColor: 'rgba(56, 189, 248, 0.35)',
    minZoomForNode: 0,
    minZoomForLabel: 0,
    shape: 'soma',
  },
  topic: {
    id: 'topic',
    label: 'Major Topic',
    shortLabel: 'Topic',
    description: 'Broad subject branch growing outward from Personal Brain.',
    radius: 18,
    color: '#38bdf8',
    coreColor: '#bae6fd',
    glowColor: 'rgba(56, 189, 248, 0.28)',
    minZoomForNode: 0,
    minZoomForLabel: 0.2,
    shape: 'circle',
  },
  subtopic: {
    id: 'subtopic',
    label: 'Subtopic',
    shortLabel: 'Subtopic',
    description: 'Focused cluster inside a major topic.',
    radius: 12.5,
    color: '#60a5fa',
    coreColor: '#dbeafe',
    glowColor: 'rgba(96, 165, 250, 0.24)',
    minZoomForNode: 0,
    minZoomForLabel: 0.48,
    shape: 'circle',
  },
  concept: {
    id: 'concept',
    label: 'Concept',
    shortLabel: 'Concept',
    description: 'Core mechanism, principle, or established concept.',
    radius: 9.5,
    color: '#2dd4bf',
    coreColor: '#ccfbf1',
    glowColor: 'rgba(45, 212, 191, 0.22)',
    minZoomForNode: 0.32,
    minZoomForLabel: 0.72,
    shape: 'circle',
  },
  note: {
    id: 'note',
    label: 'Note / Discovery',
    shortLabel: 'Note',
    description: 'Individual fact, observation, or piece of captured knowledge.',
    radius: 7,
    color: '#93c5fd',
    coreColor: '#eff6ff',
    glowColor: 'rgba(147, 197, 253, 0.2)',
    minZoomForNode: 0.4,
    minZoomForLabel: 0.92,
    shape: 'circle',
  },
  idea: {
    id: 'idea',
    label: 'Idea / Thought',
    shortLabel: 'Idea',
    description: 'Personal thought, hypothesis, or reflection distinct from established facts.',
    radius: 7.5,
    color: '#fbbf24',
    coreColor: '#fef3c7',
    glowColor: 'rgba(251, 191, 36, 0.24)',
    minZoomForNode: 0.4,
    minZoomForLabel: 0.92,
    shape: 'ring',
  },
  question: {
    id: 'question',
    label: 'Question',
    shortLabel: 'Question',
    description: 'Open question worth investigating further.',
    radius: 8.5,
    color: '#f59e0b',
    coreColor: '#fde68a',
    glowColor: 'rgba(245, 158, 11, 0.24)',
    minZoomForNode: 0.4,
    minZoomForLabel: 0.92,
    shape: 'diamond',
  },
  source: {
    id: 'source',
    label: 'Source / Reference',
    shortLabel: 'Source',
    description: 'Website, book, paper, article, or external reference.',
    radius: 6,
    color: '#5eead4',
    coreColor: '#0f172a',
    glowColor: 'rgba(94, 234, 212, 0.2)',
    minZoomForNode: 0.45,
    minZoomForLabel: 1.05,
    shape: 'square',
  },
};

export function getNodeTypeMeta(type) {
  return NODE_TYPES[type] || NODE_TYPES.note;
}
