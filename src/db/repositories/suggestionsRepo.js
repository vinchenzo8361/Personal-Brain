import { db } from '../database.js';

export async function getAllSuggestions(database = db) {
  return database.suggestions.toArray();
}

export async function bulkPutSuggestions(suggestions, database = db) {
  if (!suggestions.length) return;
  return database.suggestions.bulkPut(suggestions);
}
