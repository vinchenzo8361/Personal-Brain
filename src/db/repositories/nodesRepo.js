import { db } from '../database.js';

export async function getAllNodes(database = db) {
  return database.nodes.toArray();
}

export async function getNodeById(id, database = db) {
  return database.nodes.get(id);
}

export async function putNode(node, database = db) {
  return database.nodes.put(node);
}

export async function bulkPutNodes(nodes, database = db) {
  if (!nodes.length) return;
  return database.nodes.bulkPut(nodes);
}

export async function deleteNode(id, database = db) {
  return database.nodes.delete(id);
}
