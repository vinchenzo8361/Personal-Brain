import {
  SAMPLE_V1_TIMESTAMP,
  SAMPLE_VERSION,
  buildSampleBrain,
} from '../data/sampleBrain.js';
import { SCHEMA_VERSION, db, requestPersistentStorage } from './database.js';
import { getAllConnections } from './repositories/connectionsRepo.js';
import { getAllDocumentLinks, getAllDocuments } from './repositories/documentsRepo.js';
import { getAllBrainCells, getMeta } from './repositories/metaRepo.js';
import { getAllNodes } from './repositories/nodesRepo.js';
import { getAllPathways } from './repositories/pathwaysRepo.js';
import { getAllSuggestions } from './repositories/suggestionsRepo.js';

/**
 * Initializes IndexedDB on app launch.
 *
 * Guarantees:
 * - On a brand-new empty DB, seeds the v2 biological-neuron sample brain once.
 * - On an existing v1 DB (from earlier Part B), performs a SAFE non-destructive
 *   upgrade: adds new v2 sample nodes/links and repositions ONLY untouched,
 *   unlocked v1 sample nodes to the new neuron morphology. User edits, dragged
 *   locked coordinates, and user-created items are NEVER overwritten.
 * - Subsequent reloads on v2 simply read saved data with zero duplication.
 */
export async function initializeBrainDatabase(database = db) {
  await database.open();

  let seededNow = false;
  let migratedToVersion = null;

  await database.transaction(
    'rw',
    [
      database.brainCells,
      database.nodes,
      database.connections,
      database.documents,
      database.documentLinks,
      database.pathways,
      database.suggestions,
      database.meta,
    ],
    async () => {
      const alreadySeeded = await getMeta('sampleSeeded', database);
      const currentSampleVersion =
        (await getMeta('sampleVersion', database)) ?? (alreadySeeded ? 1 : 0);
      const cellCount = await database.brainCells.count();
      const nodeCount = await database.nodes.count();

      // Case 1: Fresh empty database — seed v2 once
      if (!alreadySeeded && cellCount === 0 && nodeCount === 0) {
        const sample = buildSampleBrain();
        await database.brainCells.bulkPut(sample.brainCells);
        await database.nodes.bulkPut(sample.nodes);
        await database.connections.bulkPut(sample.connections);
        await database.meta.bulkPut([
          { key: 'schemaVersion', value: SCHEMA_VERSION },
          { key: 'sampleSeeded', value: true },
          { key: 'sampleVersion', value: SAMPLE_VERSION },
          { key: 'seededAt', value: new Date().toISOString() },
        ]);
        seededNow = true;
        return;
      }

      // Case 2: Safe non-destructive upgrade from v1 sample brain to v2 neuron layout
      if (currentSampleVersion < SAMPLE_VERSION) {
        const sample = buildSampleBrain();
        const existingNodes = await database.nodes.toArray();
        const existingNodeById = new Map(existingNodes.map((n) => [n.id, n]));
        const existingConnIds = new Set(
          (await database.connections.toArray()).map((c) => c.id)
        );

        const nodesToPut = [];

        for (const sampleNode of sample.nodes) {
          const existing = existingNodeById.get(sampleNode.id);

          if (!existing) {
            nodesToPut.push(sampleNode);
          } else if (existing.type === 'central') {
            nodesToPut.push({
              ...existing,
              position: { x: 0, y: 0, locked: true },
            });
          } else {
            const isUntouchedV1 =
              existing.isSample === true &&
              !existing.position?.locked &&
              existing.updatedAt === SAMPLE_V1_TIMESTAMP;

            if (isUntouchedV1) {
              nodesToPut.push({
                ...existing,
                parentTopicId: sampleNode.parentTopicId,
                position: sampleNode.position,
                updatedAt: sampleNode.updatedAt,
              });
            }
          }
        }

        const allValidNodeIds = new Set([
          ...existingNodeById.keys(),
          ...nodesToPut.map((n) => n.id),
        ]);

        const connsToPut = sample.connections.filter(
          (conn) =>
            !existingConnIds.has(conn.id) &&
            allValidNodeIds.has(conn.sourceId) &&
            allValidNodeIds.has(conn.targetId)
        );

        if (nodesToPut.length) await database.nodes.bulkPut(nodesToPut);
        if (connsToPut.length) await database.connections.bulkPut(connsToPut);

        await database.meta.bulkPut([
          { key: 'schemaVersion', value: SCHEMA_VERSION },
          { key: 'sampleSeeded', value: true },
          { key: 'sampleVersion', value: SAMPLE_VERSION },
          { key: 'migratedAt', value: new Date().toISOString() },
        ]);
        migratedToVersion = SAMPLE_VERSION;
      }
    }
  );

  const [brainCells, nodes, connections, documents, documentLinks, pathways, suggestions] =
    await Promise.all([
      getAllBrainCells(database),
      getAllNodes(database),
      getAllConnections(database),
      getAllDocuments(database),
      getAllDocumentLinks(database),
      getAllPathways(database),
      getAllSuggestions(database),
    ]);

  const storagePersistence = await requestPersistentStorage();

  return {
    brainCells,
    nodes,
    connections,
    documents,
    documentLinks,
    pathways,
    suggestions,
    seededNow,
    migratedToVersion,
    storagePersistence,
  };
}
