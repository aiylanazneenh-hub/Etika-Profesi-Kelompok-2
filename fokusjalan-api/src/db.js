import 'dotenv/config'
import pg from 'pg'

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL belum diisi. Salin .env.example menjadi .env lalu isi connection string Supabase.')
  process.exit(1)
}

// bigint (id) dikembalikan sebagai angka, bukan string
pg.types.setTypeParser(20, Number)

const lokal = /@(localhost|127\.0\.0\.1)(:|\/)/.test(process.env.DATABASE_URL)

// Supabase mewajibkan SSL; database lokal tidak memakainya
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: lokal ? false : { rejectUnauthorized: false },
  max: 5,
})

export const query = (text, params) => pool.query(text, params)
