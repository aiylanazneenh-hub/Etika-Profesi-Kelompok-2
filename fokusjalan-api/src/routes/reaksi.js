import { Router } from 'express'
import { query } from '../db.js'
import { aman, ErrorHttp } from '../utils/http.js'

const r = Router()

// Menyimpan waktu reaksi pengunjung
r.post('/', aman(async (req, res) => {
  const { ikrar_id, ronde_1_ms, ronde_2_ms } = req.body

  if (
    !Number.isInteger(ikrar_id) ||
    !Number.isInteger(ronde_1_ms) ||
    !Number.isInteger(ronde_2_ms) ||
    ronde_1_ms < 0 ||
    ronde_2_ms < 0 ||
    ronde_1_ms > 60000 ||
    ronde_2_ms > 60000
  ) {
    throw new ErrorHttp(400, 'Data simulasi tidak valid.')
  }

  // Pastikan ikrar milik pengunjung tersedia
  const user = await query('SELECT id FROM ikrar WHERE id = $1',[ikrar_id])

  if (!user.rows[0]) {
    throw new ErrorHttp(404, 'Data pengunjung tidak ditemukan.')
  }

  const selisih = ronde_2_ms - ronde_1_ms

  const { rows } = await query(
    `INSERT INTO hasil_simulasi
      (ikrar_id, ronde_1_ms, ronde_2_ms, selisih_ms)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [ikrar_id, ronde_1_ms, ronde_2_ms, selisih]
  )

  res.status(201).json({
    message: 'Hasil simulasi berhasil disimpan.',
    data: rows[0]
  })
}))

// GET /api/reaksi/stats
r.get('/stats', aman(async (_req, res) => {
  const { rows } = await query(`
    SELECT
      COUNT(*)::int AS total_percobaan,
      ROUND(AVG(ronde_1_ms)) AS rata_rata_ronde_1,
      ROUND(AVG(ronde_2_ms)) AS rata_rata_ronde_2
    FROM hasil_simulasi
  `)

  res.json(rows[0])
}))

export default r
