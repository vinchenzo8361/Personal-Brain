import { db } from '../database.js';

export async function getAllPathways(database = db) {
  return database.pathways.toArray();
}

export async function bulkPutPathways(pathways, database = db) {
  if (!pathways.length) return;
  return database.pathways.bulkPut(pathways);
}
