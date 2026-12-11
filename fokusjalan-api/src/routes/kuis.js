import { Router } from 'express'
import { query } from '../db.js'
import { aman, ErrorHttp } from '../utils/http.js'

const r = Router()

r.get('/soal', aman(async (_req, res) => {
  const { rows } = await query(`
    SELECT id, pertanyaan, pilihan, jawaban_benar, penjelasan
    FROM soal_kuis
    ORDER BY id ASC`)

  res.json(rows)
}))

r.post('/hasil', aman(async (req, res) => {
  const { ikrar_id, jawaban } = req.body

  if (
    !Number.isInteger(ikrar_id) ||
    !Array.isArray(jawaban) ||
    jawaban.length === 0
  ) {
    throw new ErrorHttp(400, 'Data jawaban tidak lengkap.')
  }

  const user = await query('SELECT id FROM ikrar WHERE id = $1',[ikrar_id])

  if (!user.rows[0]) {
    throw new ErrorHttp(404, 'Pengunjung tidak ditemukan.')
  }

  const { rows: soal } = await query(`
    SELECT id, jawaban_benar
    FROM soal_kuis
    ORDER BY id ASC
  `)

  if (jawaban.length !== soal.length) {
    throw new ErrorHttp(400, 'Jumlah jawaban tidak sesuai.')
  }

  const ids = jawaban.map(x => x.soal_id)

  if (ids.some(id => !Number.isInteger(id)) ||new Set(ids).size !== ids.length ||soal.some(s => !ids.includes(Number(s.id)))) 
    {
    throw new ErrorHttp(400, 'Jawaban soal tidak valid.')
  }

  let benar = 0

  soal.forEach(s => {
    const jawab = jawaban.find(x => x.soal_id === Number(s.id))

    if (jawab.jawaban === s.jawaban_benar) {
      benar++
    }
  })

  const total = soal.length
  const nilai = Math.round((benar / total) * 100)

  const { rows } = await query(
    `INSERT INTO hasil_kuis
      (ikrar_id, jumlah_benar, jumlah_soal, nilai)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [ikrar_id, benar, total, nilai]
  )

  res.status(201).json({
    message: 'Hasil kuis berhasil disimpan.',
    data: rows[0]
  })
}))

r.get('/stats', aman(async (_req, res) => {
  const { rows } = await query(`
    SELECT
      COUNT(*)::int AS total_peserta,
      ROUND(AVG(nilai)) AS rata_rata_nilai,
      MAX(nilai) AS nilai_tertinggi
    FROM hasil_kuis
  `)

  res.json(rows[0])
}))

export default r
