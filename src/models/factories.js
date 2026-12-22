import { createId } from '../utils/id.js';

/**
 * Shared data factories designed so Part A (in-memory preview) and
 * Part B (IndexedDB via Dexie.js) share the exact same record shapes.
 *
 * Every record includes `brainCellId` (initially always `'cell-main'`)
 * so multiple brain cells can be added later without a database rewrite.
 */

export const DEFAULT_BRAIN_CELL_ID = 'cell-main';

export function createBrainCell(overrides = {}) {
  return {
    id: overrides.id ?? DEFAULT_BRAIN_CELL_ID,
    name: overrides.name ?? 'Personal Brain',
    centerX: overrides.centerX ?? 0,
    centerY: overrides.centerY ?? 0,
    createdAt: overrides.createdAt ?? new Date().toISOString(),
  };
}

export function createNode(overrides = {}) {
  const now = new Date().toISOString();
  const isCentral = overrides.type === 'central';

  return {
    id: overrides.id ?? createId('node'),
    brainCellId: overrides.brainCellId ?? DEFAULT_BRAIN_CELL_ID,
    type: overrides.type ?? 'note',
    title: overrides.title ?? 'Untitled node',
    content: overrides.content ?? '',
    parentTopicId: isCentral ? null : (overrides.parentTopicId ?? null),
    sourceMeta:
      overrides.type === 'source'
        ? {
            url: overrides.sourceMeta?.url ?? '',
            creator: overrides.sourceMeta?.creator ?? '',
            publicationInfo: overrides.sourceMeta?.publicationInfo ?? '',
            sourceKind: overrides.sourceMeta?.sourceKind ?? 'website',
            personalNotes: overrides.sourceMeta?.personalNotes ?? '',
          }
        : null,
    position: {
      x: isCentral ? 0 : (overrides.position?.x ?? 0),
      y: isCentral ? 0 : (overrides.position?.y ?? 0),
      locked: isCentral ? true : Boolean(overrides.position?.locked),
    },
    isSample: Boolean(overrides.isSample),
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
    lastViewedAt: overrides.lastViewedAt ?? null,
  };
}

export function createConnection(overrides = {}) {
  const now = new Date().toISOString();
  return {
    id: overrides.id ?? createId('conn'),
    brainCellId: overrides.brainCellId ?? DEFAULT_BRAIN_CELL_ID,
    sourceId: overrides.sourceId,
    targetId: overrides.targetId,
    relationshipType: overrides.relationshipType ?? 'related_to',
    note: overrides.note ?? '',
    origin: overrides.origin ?? 'manual',
    isSample: Boolean(overrides.isSample),
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
  };
}

/**
 * Document-to-node link shape (used starting in Part B / Part D).
 * Allows documents to stay in the Library while remaining linked directly
 * to relevant topics and knowledge nodes in the brain.
 */
export function createDocumentLink(overrides = {}) {
  return {
    id: overrides.id ?? createId('doclink'),
    brainCellId: overrides.brainCellId ?? DEFAULT_BRAIN_CELL_ID,
    documentId: overrides.documentId,
    nodeId: overrides.nodeId,
    role: overrides.role ?? 'related', // 'related' | 'primary' | 'live_source'
    createdAt: overrides.createdAt ?? new Date().toISOString(),
  };
}
