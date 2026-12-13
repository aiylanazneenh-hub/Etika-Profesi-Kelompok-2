// Pelengkap tampilan Materi: ikon + tautan sumber. Dicocokkan lewat JUDUL kartu (Visual / Manual / Kognitif),
// jadi tetap jalan baik data materi datang dari database maupun dari data/materi.js.
// Semua tautan di bawah sudah dibuka & dicek isinya. Tambah/ganti sumber di sini kapan saja.

const CDC = { label: 'CDC: Distracted Driving', url: 'https://www.cdc.gov/distracted-driving/about/' }
const NIOSH = { label: 'CDC/NIOSH: Distracted Driving at Work', url: 'https://www.cdc.gov/niosh/motor-vehicle/distracted-driving/' }
const WHO = { label: 'WHO: Mobile phone use, a growing problem of driver distraction', url: 'https://www.who.int/publications/i/item/mobile-phone-use-a-growing-problem-of-driver-distraction' }

export const tambahanDistraksi = {
  Visual:   { ikon: 'mata',   gambar: '/ikon/mata.jpg',   sumber: [CDC, WHO] },
  Manual:   { ikon: 'tangan', gambar: '/ikon/tangan.jpg', sumber: [CDC, NIOSH] },
  Kognitif: { ikon: 'otak',   gambar: '/ikon/otak.jpg',   sumber: [NIOSH, WHO] },
}

export const sumberAturan = {
  label: 'UU No. 22 Tahun 2009 (peraturan.bpk.go.id)',
  url: 'https://peraturan.bpk.go.id/Details/38654/uu-no-22-tahun-2009',
}