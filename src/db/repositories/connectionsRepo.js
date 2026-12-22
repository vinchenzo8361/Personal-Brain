import { db } from '../database.js';

export async function getAllConnections(database = db) {
  return database.connections.toArray();
}

export async function putConnection(connection, database = db) {
  return database.connections.put(connection);
}

export async function bulkPutConnections(connections, database = db) {
  if (!connections.length) return;
  return database.connections.bulkPut(connections);
}

export async function deleteConnection(id, database = db) {
  return database.connections.delete(id);
}
