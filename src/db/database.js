import Dexie from 'dexie';

/**
 * Local-first IndexedDB database powered by Dexie.js.
 *
 * Schema v1 stores:
 * - brainCells: prepared for future multi-brain-cell expansion (1 cell in v1)
 * - nodes: unified table for central, topics, subtopics, concepts, notes, ideas, questions, sources
 * - connections: typed semantic edges between nodes
 * - documents: standalone and live combined in-app documents (Part D)
 * - documentLinks: links connecting documents to topics/nodes without cluttering the canvas
 * - pathways: ordered learning journeys referencing existing node IDs (Part F)
 * - suggestions: shared workspace for internal & external review findings (Parts E & G)
 * - meta: small key/value app metadata (seed flag, reminder state, schema info)
 * - trash: recoverable deletion safety net
 *
 * To upgrade in a future release without losing user data, add a `db.version(2).stores(...)`
 * block and an optional `.upgrade(...)` callback below.
 */

export const DB_NAME = 'PersonalKnowledgeBrainDB';
export const SCHEMA_VERSION = 1;

export const db = new Dexie(DB_NAME);

db.version(SCHEMA_VERSION).stores({
  brainCells: 'id',
  nodes: 'id, brainCellId, type, parentTopicId, isSample, updatedAt',
  connections: 'id, brainCellId, sourceId, targetId, relationshipType, isSample',
  documents: 'id, brainCellId, mode, isSample, updatedAt',
  documentLinks: 'id, brainCellId, documentId, nodeId, role',
  pathways: 'id, brainCellId, isFavorite, updatedAt',
  suggestions: 'id, brainCellId, origin, status, fromNodeId, toNodeId',
  meta: 'key',
  trash: 'id, kind, deletedAt',
});

/**
 * Politely asks the browser to mark this origin's IndexedDB data as persistent
 * so it is less likely to be evicted under disk pressure. Never assumes grant.
 *
 * Returns 'granted' | 'denied' | 'unsupported'.
 */
export async function requestPersistentStorage() {
  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.persist !== 'function'
  ) {
    return 'unsupported';
  }

  try {
    const alreadyPersisted =
      typeof navigator.storage.persisted === 'function'
        ? await navigator.storage.persisted()
        : false;
    if (alreadyPersisted) return 'granted';

    const granted = await navigator.storage.persist();
    return granted ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}
