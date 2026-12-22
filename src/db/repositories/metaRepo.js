import { db } from '../database.js';

export async function getMeta(key, database = db) {
  const row = await database.meta.get(key);
  return row ? row.value : undefined;
}

export async function setMeta(key, value, database = db) {
  return database.meta.put({ key, value });
}

export async function getAllBrainCells(database = db) {
  return database.brainCells.toArray();
}
