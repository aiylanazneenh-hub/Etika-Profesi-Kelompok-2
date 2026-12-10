import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { query } from './db.js'
import ikrar from './routes/ikrar.js'
import materi from './routes/materi.js'
import admin from './routes/admin.js'
import reaksi from './routes/reaksi.js'
import kuis from './routes/kuis.js'

const app = express()

// CORS_ORIGIN (opsional): daftar origin dipisah koma, mis. http://localhost:5173
const origin = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(s => s.trim()) : true
app.use(cors({ origin }))
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1')
    res.json({ ok: true, db: 'terhubung' })
  } catch (e) {
    res.status(500).json({ ok: false, db: e.message })
  }
})

app.use('/api/ikrar', ikrar)
app.use('/api/materi', materi)
app.use('/api/admin', admin)
app.use('/api/reaksi', reaksi)
app.use('/api/kuis', kuis)

app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }))

// Error handler terpusat
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON tidak valid.' })
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Data terlalu besar.' })
  if (err.code === '23505') return res.status(409).json({ error: 'Data dengan judul tersebut sudah ada.' })
  if (err.status) return res.status(err.status).json({ error: err.message })
  console.error(err)
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' })
})

export default app
