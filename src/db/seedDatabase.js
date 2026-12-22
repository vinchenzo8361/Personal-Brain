import { buildSampleBrain } from '../data/sampleBrain.js';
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
 * Guarantees the expanded sample brain is seeded STRICTLY ONCE on the very
 * first launch inside an atomic read/write transaction. Subsequent reloads
 * always read the user's saved data without duplicating or resetting anything.
 */
export async function initializeBrainDatabase(database = db) {
  await database.open();

  let seededNow = false;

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
      const cellCount = await database.brainCells.count();
      const nodeCount = await database.nodes.count();

      // Only seed when truly empty / never seeded before
      if (!alreadySeeded && cellCount === 0 && nodeCount === 0) {
        const sample = buildSampleBrain();
        await database.brainCells.bulkPut(sample.brainCells);
        await database.nodes.bulkPut(sample.nodes);
        await database.connections.bulkPut(sample.connections);
        await database.meta.bulkPut([
          { key: 'schemaVersion', value: SCHEMA_VERSION },
          { key: 'sampleSeeded', value: true },
          { key: 'seededAt', value: new Date().toISOString() },
        ]);
        seededNow = true;
      } else if (!alreadySeeded) {
        // Existing database already holds data — mark seeded so we never overwrite it
        await database.meta.put({ key: 'sampleSeeded', value: true });
      }
    }
  );

  // Load persisted state cleanly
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

  // Ask browser politely for persistent storage (never assumes grant)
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
    storagePersistence,
  };
}
