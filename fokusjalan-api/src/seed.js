import { pool } from './db.js'

// Isi awal diambil dari fokusjalan-react/src/data/materi.js
const distraksi = [
  { t: 'Visual', d: 'Mata meninggalkan jalan untuk membaca pesan atau melihat peta.' },
  { t: 'Manual', d: 'Tangan lepas dari kemudi untuk memegang dan mengetik.' },
  { t: 'Kognitif', d: 'Pikiran sibuk (multitasking), jadi lalu lintas terlihat tetapi tidak diproses.' },
]

const mitos = [
  { m: '"Hands-free pasti aman."', f: 'Tangan memang di kemudi, tetapi pikiran tetap terbagi. Percakapan di telepon tetap mengalihkan perhatian dari lalu lintas.', sumber: 'CDC/NIOSH: Distracted Driving at Work | https://www.cdc.gov/niosh/motor-vehicle/distracted-driving/' },
  { m: '"Cuma sebentar, pasti aman."', f: 'Pada 40 km/jam, 3 detik melihat layar berarti ±33 meter ditempuh tanpa pengawasan.', sumber: 'Perhitungan sendiri: jarak = kecepatan × waktu' },
  { m: '"Saya bisa multitasking."', f: 'Otak berpindah fokus bergantian, bukan memproses dua hal sekaligus. Akibatnya reaksi melambat.', sumber: 'WHO: Mobile phone use, a growing problem of driver distraction | https://www.who.int/publications/i/item/mobile-phone-use-a-growing-problem-of-driver-distraction' },
]

const aturan = [
  {
    judul: 'UU No. 22 Tahun 2009 tentang LLAJ',
    isi: 'Keselamatan Lalu Lintas dan Angkutan Jalan adalah suatu keadaan terhindarnya setiap orang dari risiko kecelakaan selama berlalu lintas yang disebabkan oleh manusia, Kendaraan, Jalan, dan/atau lingkungan. (PASAL 1 BAB 1 ayat 31). Setiap orang yang mengemudikan Kendaraan Bermotor di Jalan wajib mengemudikan kendaraannya dengan wajar dan penuh konsentrasi. (BAB 9 pasal 106). Yang dimaksud dengan ”penuh konsentrasi” adalah setiap orang yang mengemudikan Kendaraan Bermotor dengan penuh perhatian dan tidak terganggu perhatiannya karena sakit, lelah, mengantuk, menggunakan telepon atau menonton televisi atau video yang terpasang di Kendaraan, atau meminum minuman yang mengandung alkohol atau obat-obatan sehingga memengaruhi kemampuan dalam mengemudikan Kendaraan. Setiap orang yang mengemudikan Kendaraan Bermotor di Jalan secara tidak wajar dan melakukan kegiatan lain atau dipengaruhi oleh suatu keadaan yang mengakibatkan gangguan konsentrasi dalam mengemudi di Jalan sebagaimana dimaksud dalam Pasal 106 ayat (1) dipidana dengan pidana kurungan paling lama 3 (tiga) bulan atau  denda paling banyak Rp750.000,00 (tujuh ratus lima puluh ribu rupiah). (BAB 20 pasal 283)',
  },
]

const baris = [
  ...distraksi.map((x, i) => ['distraksi', x.t, x.d, '', i]),
  ...mitos.map((x, i) => ['mitos', x.m, x.f, x.sumber, i]),
  ...aturan.map((x, i) => ['aturan', x.judul, x.isi, '', i]),
]

const soalKuis = [
  {
    pertanyaan: 'Memakai earphone untuk menelepon saat berkendara termasuk aman?',
    pilihan: [
      'Aman, karena tangan tetap di kemudi',
      'Tidak, pikiran tetap terbagi (kognitif)',
      'Aman asal hanya sebentar'
    ],
    jawaban_benar: 1,
    penjelasan: 'Tangan memang di kemudi, tetapi distraksi kognitif tetap terjadi.'
  },
  {
    pertanyaan: 'Motor 40 km/jam, melihat layar 3 detik. Jarak yang ditempuh tanpa melihat jalan sekitar...',
    pilihan: ['3 meter', '33 meter', '330 meter'],
    jawaban_benar: 1,
    penjelasan: '40 km/jam sekitar 11,1 meter per detik, sehingga 3 detik sekitar 33 meter.'
  },
  {
    pertanyaan: 'Mengetik pesan sambil berkendara mengandung distraksi jenis apa?',
    pilihan: [
      'Hanya visual',
      'Hanya manual',
      'Visual, manual, dan kognitif sekaligus'
    ],
    jawaban_benar: 2,
    penjelasan: 'Mata ke layar, tangan lepas kemudi, dan pikiran teralih.'
  },
  {
    pertanyaan: 'Aturan mana yang mewajibkan pengemudi berkonsentrasi penuh?',
    pilihan: [
      'UU No. 22 Tahun 2009 tentang LLAJ',
      'UU Perpajakan',
      'Peraturan parkir daerah'
    ],
    jawaban_benar: 0,
    penjelasan: 'UU LLAJ mengatur kewajiban konsentrasi penuh.'
  },
  {
    pertanyaan: 'Ada notifikasi masuk saat kamu berkendara. Langkah terbaik?',
    pilihan: [
      'Cek cepat saat lampu hijau',
      'Menepi dengan aman atau tunggu sampai berhenti',
      'Balas dengan voice note'
    ],
    jawaban_benar: 1,
    penjelasan: 'Menepi dengan aman merupakan pilihan yang paling aman.'
  }
]

try {
  let baru = 0
  for (const b of baris) {
    const r = await pool.query(
      `INSERT INTO materi (jenis, judul, isi, sumber, urutan)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (jenis, judul) DO UPDATE
         SET isi = EXCLUDED.isi, sumber = EXCLUDED.sumber, urutan = EXCLUDED.urutan, updated_at = now()`,
      b
    )
    baru += r.rowCount
  }
  console.log(`Seed selesai. ${baru} baris diproses (baru atau diperbarui) dari ${baris.length}.`)
 
    let soalBaru = 0

  for (const s of soalKuis) {
    const hasil = await pool.query(
      `INSERT INTO soal_kuis
       (pertanyaan, pilihan, jawaban_benar, penjelasan)
       SELECT $1, $2::jsonb, $3, $4
       WHERE NOT EXISTS (
         SELECT 1 FROM soal_kuis WHERE pertanyaan = $1
       )`,
      [
        s.pertanyaan,
        JSON.stringify(s.pilihan),
        s.jawaban_benar,
        s.penjelasan
      ]
    )
    soalBaru += hasil.rowCount
  }

  console.log(`${soalBaru} soal kuis baru berhasil dimasukkan.`)

} catch (e) {
  console.error('Seed gagal (sudah menjalankan npm run db:migrate?):', e.message)
  process.exitCode = 1
} finally {
  await pool.end()
}