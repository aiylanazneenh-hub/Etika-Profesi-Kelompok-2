// Menghubungkan hasil Reaksi/Kuis dengan ikrar pengunjung.
// Backend mewajibkan ikrar_id, tetapi di aplikasi ikrar dibuat paling akhir. Jadi:
//  - id ikrar disimpan di localStorage setelah pengunjung berikrar
//  - hasil yang dikerjakan SEBELUM berikrar ditahan, lalu dikirim otomatis begitu ikrar dibuat
import { api, ApiError } from './api'

const K_ID = 'fokusjalan.ikrarId'
const K_TUNDA = { reaksi: 'fokusjalan.tundaReaksi', kuis: 'fokusjalan.tundaKuis' }

const baca = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const tulis = (k, v) => {
  try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage dimatikan */ }
}

export const ikrarId = () => baca(K_ID)
export const setIkrarId = id => tulis(K_ID, id)

const kirimKe = {
  reaksi: (id, d) => api.simpanReaksi(id, d.r1, d.r2),
  kuis: (id, d) => api.simpanKuis(id, d.jawaban),
}

// Hasil: 'tersimpan' | 'tertunda' (menunggu ikrar) | 'gagal'
export async function simpanHasil(jenis, data) {
  const id = ikrarId()
  if (id) {
    try {
      await kirimKe[jenis](id, data)
      return 'tersimpan'
    } catch (e) {
      if (!(e instanceof ApiError) || e.status !== 404) return 'gagal'
      setIkrarId(null) // ikrar tidak ada lagi di server (mis. database direset)
    }
  }
  tulis(K_TUNDA[jenis], data)
  return 'tertunda'
}

// Dipanggil setelah ikrar berhasil dibuat. Mengembalikan daftar jenis yang berhasil dikirim.
export async function kirimTertunda() {
  const id = ikrarId()
  const terkirim = []
  if (!id) return terkirim
  for (const jenis of Object.keys(K_TUNDA)) {
    const data = baca(K_TUNDA[jenis])
    if (!data) continue
    try {
      await kirimKe[jenis](id, data)
      tulis(K_TUNDA[jenis], null)
      terkirim.push(jenis)
    } catch (e) {
      if (e instanceof ApiError && e.status === 400) tulis(K_TUNDA[jenis], null) // data ditolak, jangan diulang
    }
  }
  return terkirim
}
