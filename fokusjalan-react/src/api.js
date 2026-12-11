// Klien API FokusJalan. Alamat dasar:
//  - dev: '/api' (diteruskan Vite ke backend, lihat vite.config.js)
//  - produksi: isi VITE_API_URL, mis. https://api-kamu.com/api
const BASE = import.meta.env?.VITE_API_URL || '/api'

export class ApiError extends Error {
  constructor(status, pesan) { super(pesan); this.status = status } // status 0 = server tidak terjangkau
}

async function req(method, path, body) {
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Server tidak dapat dihubungi.')
  }
  let data = null
  try { data = await res.json() } catch { /* tanpa isi */ }
  if (!res.ok) throw new ApiError(res.status, data?.error || 'Terjadi kesalahan pada server.')
  return data
}

export const api = {
  // Ikrar & materi
  simpanIkrar: nama => req('POST', '/ikrar', { nama }),
  statsIkrar: () => req('GET', '/ikrar/stats'),
  ambilIkrar: id => req('GET', `/ikrar/${encodeURIComponent(id)}`),
  materi: () => req('GET', '/materi'),
  // Reaksi
  simpanReaksi: (ikrar_id, ronde_1_ms, ronde_2_ms) => req('POST', '/reaksi', { ikrar_id, ronde_1_ms, ronde_2_ms }),
  statsReaksi: () => req('GET', '/reaksi/stats'),
  // Kuis
  soalKuis: () => req('GET', '/kuis/soal'),
  simpanKuis: (ikrar_id, jawaban) => req('POST', '/kuis/hasil', { ikrar_id, jawaban }),
  statsKuis: () => req('GET', '/kuis/stats'),
}
