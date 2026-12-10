import { pool } from './db.js'
import { schema } from './schema.js'

try {
  await pool.query(schema)
  const { rows } = await pool.query(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name IN ('ikrar', 'materi','hasil_simulasi','soal_kuis','hasil_kuis') ORDER BY table_name`
  )
  console.log('Migrasi selesai. Tabel tersedia:', rows.map(r => r.table_name).join(', '))
} catch (e) {
  console.error('Migrasi gagal:', e.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
