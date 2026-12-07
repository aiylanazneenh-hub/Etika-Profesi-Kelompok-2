// Jarak (meter) = kecepatan (km/jam) / 3.6 x detik. Hanya ilustrasi.
export const jarak = (kmh, detik) => Math.round((kmh / 3.6) * detik)
export const banding = m => {
  if (m < 6) return 'sekitar panjang sebuah mobil'
  if (m < 60) return `sekitar ${(m / 12).toFixed(1)} kali panjang bus (±12 m)`
  return `sekitar ${(m / 105).toFixed(1)} kali panjang lapangan sepak bola (±105 m)`
}
