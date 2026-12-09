// Pembersihan: buang karakter kontrol/zero-width dan < >, rapikan spasi.
export function bersihkanNama(input) {
  if (typeof input !== 'string') return ''
  return input
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// Validasi: kembalikan pesan error, atau null jika valid.
export function validasiNama(nama) {
  const panjang = [...nama].length
  if (panjang < 2) return 'Nama minimal 2 karakter.'
  if (panjang > 60) return 'Nama maksimal 60 karakter.'
  if (!/\p{L}/u.test(nama)) return 'Nama harus mengandung huruf.'
  if (!/^[\p{L}\p{M}\p{N} .,'’-]+$/u.test(nama)) {
    return "Nama hanya boleh berisi huruf, angka, spasi, dan tanda . , ' -"
  }
  return null
}