
import crypto from 'node:crypto'
import { Router } from 'express'
import { query } from '../db.js'
import { aman, ErrorHttp } from '../utils/http.js'
import { buatToken } from '../utils/token.js'
import { wajibAdmin } from '../middleware/auth.js'
import { cekBatas, catatGagal, hapusGagal } from '../middleware/batasLogin.js'

const r = Router()
const JENIS = ['distraksi', 'mitos', 'aturan']

const hash = (s) => crypto.createHash('sha256').update(String(s)).digest()

// POST /api/admin/login { password } -> { token }
r.post('/login', aman(async (req, res) => {
  if (!process.env.ADMIN_PASSWORD || !process.env.TOKEN_SECRET) {
    throw new ErrorHttp(503, 'Admin belum dikonfigurasi (ADMIN_PASSWORD / TOKEN_SECRET).')
  }

  if (!cekBatas(req.ip)) {
    throw new ErrorHttp(429, 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.')
  }

  const benar = crypto.timingSafeEqual(
    hash(req.body?.password ?? ''),
    hash(process.env.ADMIN_PASSWORD)
  )

  if (!benar) {
    catatGagal(req.ip)
    throw new ErrorHttp(401, 'Password salah.')
  }

  hapusGagal(req.ip)

  res.json({
    token: buatToken(),
    berlakuJam: 8
  })
}))

// Semua route di bawah ini wajib token
r.use(wajibAdmin)

// Validasi field materi.
// penuh = true untuk POST (semua field wajib).
// penuh = false untuk PUT (field boleh parsial).
function periksa(body = {}, penuh) {
  const out = {}

  const teks = (k, maks, wajib) => {
    if (body[k] === undefined) {
      if (wajib) throw new ErrorHttp(400, `Field "${k}" wajib diisi.`)
      return
    }

    if (typeof body[k] !== 'string') {
      throw new ErrorHttp(400, `Field "${k}" harus berupa teks.`)
    }

    const v = body[k].trim()

    if (wajib && !v) {
      throw new ErrorHttp(400, `Field "${k}" tidak boleh kosong.`)
    }

    if (!v && body[k] !== '') return

    if (v.length > maks) {
      throw new ErrorHttp(400, `Field "${k}" maksimal ${maks} karakter.`)
    }

    out[k] = v
  }

  // Jenis wajib saat POST, opsional tetapi harus valid saat PUT.
  if (penuh || body.jenis !== undefined) {
    if (!JENIS.includes(body.jenis)) {
      throw new ErrorHttp(
        400,
        `jenis harus salah satu dari: ${JENIS.join(', ')}.`
      )
    }

    out.jenis = body.jenis
  }

  teks('judul', 300, penuh)
  teks('isi', 2000, penuh)
  teks('sumber', 500, false)

  if (body.urutan !== undefined) {
    if (
      !Number.isInteger(body.urutan) ||
      body.urutan < 0 ||
      body.urutan > 9999
    ) {
      throw new ErrorHttp(400, 'urutan harus bilangan bulat 0-9999.')
    }

    out.urutan = body.urutan
  }

  return out
}

const idValid = (id) => {
  if (!/^\d{1,18}$/.test(id)) {
    throw new ErrorHttp(400, 'ID tidak valid.')
  }
}

// GET /api/admin/materi -> daftar lengkap beserta id
r.get('/materi', aman(async (_req, res) => {
  const { rows } = await query(
    'SELECT * FROM materi ORDER BY jenis, urutan, id'
  )

  res.json(rows)
}))

// POST /api/admin/materi -> tambah materi
r.post('/materi', aman(async (req, res) => {
  const d = periksa(req.body, true)

  const { rows } = await query(
    `INSERT INTO materi (jenis, judul, isi, sumber, urutan)
     VALUES (
       $1,
       $2,
       $3,
       $4,
       COALESCE(
         $5,
         (
           SELECT COALESCE(MAX(urutan) + 1, 0)
           FROM materi
           WHERE jenis = $1
         )
       )
     )
     RETURNING *`,
    [d.jenis, d.judul, d.isi, d.sumber ?? '', d.urutan ?? null]
  )

  res.status(201).json(rows[0])
}))

// PUT /api/admin/materi/:id -> ubah sebagian atau seluruh field
r.put('/materi/:id', aman(async (req, res) => {
  idValid(req.params.id)

  const d = periksa(req.body, false)

  if (!Object.keys(d).length) {
    throw new ErrorHttp(400, 'Tidak ada field yang diubah.')
  }

  const { rows } = await query(
    `UPDATE materi SET
       jenis = COALESCE($2, jenis),
       judul = COALESCE($3, judul),
       isi = COALESCE($4, isi),
       sumber = COALESCE($5, sumber),
       urutan = COALESCE($6, urutan),
       updated_at = now()
     WHERE id = $1
     RETURNING *`,
    [
      req.params.id,
      d.jenis ?? null,
      d.judul ?? null,
      d.isi ?? null,
      d.sumber ?? null,
      d.urutan ?? null
    ]
  )

  if (!rows[0]) {
    throw new ErrorHttp(404, 'Materi tidak ditemukan.')
  }

  res.json(rows[0])
}))

// DELETE /api/admin/materi/:id
r.delete('/materi/:id', aman(async (req, res) => {
  idValid(req.params.id)

  const { rowCount } = await query(
    'DELETE FROM materi WHERE id = $1',
    [req.params.id]
  )

  if (!rowCount) {
    throw new ErrorHttp(404, 'Materi tidak ditemukan.')
  }

  res.status(204).end()
}))

export default r
