import { Router } from 'express'
import { query } from '../db.js'
import { aman } from '../utils/http.js'

const r = Router()

// GET /api/materi -> bentuk sama dengan fokusjalan-react/src/data/materi.js
//   distraksi: [{ t, d }], mitos: [{ m, f, sumber }], aturan: { judul, isi } | null
r.get('/', aman(async (_req, res) => {
  const { rows } = await query('SELECT jenis, judul, isi, sumber FROM materi ORDER BY jenis, urutan, id')
  const dari = (j) => rows.filter(x => x.jenis === j)
  const a = dari('aturan')[0]
  res.json({
    distraksi: dari('distraksi').map(x => ({ t: x.judul, d: x.isi })),
    mitos: dari('mitos').map(x => ({ m: x.judul, f: x.isi, sumber: x.sumber })),
    aturan: a ? { judul: a.judul, isi: a.isi } : null,
  })
}))

export default r
