import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express from 'express'
import Database from 'better-sqlite3'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data')
const dbPath = path.join(dataDir, 'control-gastos.db')

fs.mkdirSync(dataDir, { recursive: true })

const db = new Database(dbPath)
db.exec(`
  CREATE TABLE IF NOT EXISTS app_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    payload TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`)

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: dbPath })
})

app.get('/api/state', (_req, res) => {
  const row = db.prepare('SELECT payload FROM app_state WHERE id = 1').get()
  if (!row) {
    res.status(404).json({ error: 'Sin datos' })
    return
  }
  res.type('json').send(row.payload)
})

app.put('/api/state', (req, res) => {
  const payload = JSON.stringify(req.body)
  db.prepare(
    `INSERT INTO app_state (id, payload, updated_at) VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`,
  ).run(payload, new Date().toISOString())
  res.json({ ok: true })
})

app.listen(PORT, () => {
  console.log(`API SQLite en http://localhost:${PORT}`)
  console.log(`Archivo: ${dbPath}`)
})