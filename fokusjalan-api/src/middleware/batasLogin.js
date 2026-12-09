// Pembatas percobaan login (di memori): 5 kali gagal per IP dalam 15 menit.
const MAKS = 5, JENDELA = 15 * 60 * 1000
const gagal = new Map()

export const cekBatas = (ip) => {
  const d = gagal.get(ip)
  if (!d || d.reset < Date.now()) return true
  return d.jumlah < MAKS
}
export const catatGagal = (ip) => {
  const d = gagal.get(ip)
  if (!d || d.reset < Date.now()) gagal.set(ip, { jumlah: 1, reset: Date.now() + JENDELA })
  else d.jumlah++
}
export const hapusGagal = (ip) => gagal.delete(ip)
