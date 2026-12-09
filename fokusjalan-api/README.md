# fokusjalan-api

Backend FokusJalan. Bagian ini: database Supabase milik Orang 1 (tabel `ikrar` dan `materi`).

## Setup
1. `npm install`
2. Salin `.env.example` menjadi `.env`, isi `DATABASE_URL`
   (Supabase > tombol **Connect** > **Session pooler** > salin URI, ganti `[YOUR-PASSWORD]`).
3. `npm run db:setup` (membuat tabel lalu mengisi materi awal)
4. `npm run dev`, lalu buka http://localhost:3000/api/health

## Perintah
| Perintah | Fungsi |
|---|---|
| `npm run db:migrate` | Membuat tabel (aman dijalankan berulang) |
| `npm run db:seed` | Mengisi materi awal dari `materi.js` (tanpa duplikat) |
| `npm run db:setup` | Keduanya sekaligus |

Struktur tabel ada di `src/schema.js`. Menambah kolom/tabel: edit file itu lalu jalankan `db:migrate`.
