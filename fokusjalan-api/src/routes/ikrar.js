import { Router } from 'express'
import { query } from '../db.js'
import { aman, ErrorHttp } from '../utils/http.js'
import { bersihkanNama, validasiNama } from '../utils/nama.js'

const r = Router()

// POST /api/ikrar  { nama }  -> simpan ikrar
r.post('/', aman(async (req, res) => {
  const nama = bersihkanNama(req.body?.nama)
  const salah = validasiNama(nama)
  if (salah) throw new ErrorHttp(400, salah)
  const { rows } = await query(
    'INSERT INTO ikrar (nama) VALUES ($1) RETURNING id, nama, created_at',
    [nama]
  )
  res.status(201).json(rows[0])
}))

// GET /api/ikrar/stats -> total ikrar (harus di atas /:id)
r.get('/stats', aman(async (_req, res) => {
  const { rows } = await query('SELECT count(*)::int AS total FROM ikrar')
  res.json({ total: rows[0].total })
}))

// GET /api/ikrar/:id -> data kartu untuk dibagikan
r.get('/:id', aman(async (req, res) => {
  if (!/^\d{1,18}$/.test(req.params.id)) throw new ErrorHttp(400, 'ID tidak valid.')
  const { rows } = await query('SELECT id, nama, created_at FROM ikrar WHERE id = $1', [req.params.id])
  if (!rows[0]) throw new ErrorHttp(404, 'Ikrar tidak ditemukan.')
  res.json(rows[0])
}))

export default r
