import { pool } from './db.js'

// Isi awal diambil dari fokusjalan-react/src/data/materi.js
const distraksi = [
  { t: 'Visual', d: 'Mata meninggalkan jalan untuk membaca pesan atau melihat peta.' },
  { t: 'Manual', d: 'Tangan lepas dari kemudi untuk memegang dan mengetik.' },
  { t: 'Kognitif', d: 'Pikiran sibuk (multitasking), jadi lalu lintas terlihat tetapi tidak diproses.' },
]

// TODO tim: isi `sumber` dengan referensi valid (jurnal / lembaga keselamatan).
const mitos = [
  { m: '"Hands-free pasti aman."', f: 'Tangan memang di kemudi, tetapi pikiran tetap terbagi. Percakapan di telepon tetap mengalihkan perhatian dari lalu lintas.', sumber: '' },
  { m: '"Cuma sebentar, pasti aman."', f: 'Pada 40 km/jam, 3 detik melihat layar berarti ±33 meter ditempuh tanpa pengawasan.', sumber: '' },
  { m: '"Saya bisa multitasking."', f: 'Otak berpindah fokus bergantian, bukan memproses dua hal sekaligus. Akibatnya reaksi melambat.', sumber: '' },
]

// TODO tim: verifikasi bunyi pasal ke teks resmi sebelum dikumpulkan.
const aturan = [
  {
    judul: 'UU No. 22 Tahun 2009 tentang LLAJ',
    isi: 'Pengemudi wajib berkonsentrasi penuh (Pasal 106 ayat 1). Mengemudi tidak wajar sambil melakukan kegiatan lain yang mengganggu konsentrasi dapat dipidana kurungan paling lama 3 bulan atau denda paling banyak Rp750.000 (Pasal 283).',
  },
]

const baris = [
  ...distraksi.map((x, i) => ['distraksi', x.t, x.d, '', i]),
  ...mitos.map((x, i) => ['mitos', x.m, x.f, x.sumber, i]),
  ...aturan.map((x, i) => ['aturan', x.judul, x.isi, '', i]),
]

// Seed idempoten: dijalankan ulang tidak membuat duplikat dan tidak menimpa
// perubahan yang sudah dibuat admin (DO NOTHING).
try {
  let baru = 0
  for (const b of baris) {
    const r = await pool.query(
      `INSERT INTO materi (jenis, judul, isi, sumber, urutan)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (jenis, judul) DO NOTHING`,
      b
    )
    baru += r.rowCount
  }
  console.log(`Seed selesai. ${baru} baris baru, ${baris.length - baru} sudah ada.`)
} catch (e) {
  console.error('Seed gagal (sudah menjalankan npm run db:migrate?):', e.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
