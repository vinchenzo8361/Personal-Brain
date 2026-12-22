import { db } from '../database.js';

export async function getAllDocuments(database = db) {
  return database.documents.toArray();
}

export async function bulkPutDocuments(documents, database = db) {
  if (!documents.length) return;
  return database.documents.bulkPut(documents);
}

export async function getAllDocumentLinks(database = db) {
  return database.documentLinks.toArray();
}

export async function bulkPutDocumentLinks(links, database = db) {
  if (!links.length) return;
  return database.documentLinks.bulkPut(links);
}
