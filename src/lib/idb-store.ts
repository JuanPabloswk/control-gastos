import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'control-gastos-local'
const DB_VERSION = 1
const STORE = 'kv'
const STATE_KEY = 'app-state-v3'

let dbPromise: Promise<IDBPDatabase> | null = null

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE)
        }
      },
    })
  }
  return dbPromise
}

export async function readStateBlob(): Promise<string | null> {
  const db = await getDb()
  const value = await db.get(STORE, STATE_KEY)
  return typeof value === 'string' ? value : null
}

export async function writeStateBlob(json: string): Promise<void> {
  const db = await getDb()
  await db.put(STORE, json, STATE_KEY)
}

export async function clearStateBlob(): Promise<void> {
  const db = await getDb()
  await db.delete(STORE, STATE_KEY)
}