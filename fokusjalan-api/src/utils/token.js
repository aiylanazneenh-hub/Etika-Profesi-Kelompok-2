import crypto from 'node:crypto'

const DURASI_MS = 8 * 60 * 60 * 1000 // token berlaku 8 jam

const b64 = (buf) => Buffer.from(buf).toString('base64url')
const tanda = (data) => crypto.createHmac('sha256', process.env.TOKEN_SECRET).update(data).digest('base64url')

export function buatToken() {
  const data = b64(JSON.stringify({ role: 'admin', exp: Date.now() + DURASI_MS }))
  return `${data}.${tanda(data)}`
}

export function cekToken(token) {
  if (typeof token !== 'string') return false
  const [data, sig] = token.split('.')
  if (!data || !sig) return false
  const benar = tanda(data)
  const a = Buffer.from(sig), b = Buffer.from(benar)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false
  try {
    const { role, exp } = JSON.parse(Buffer.from(data, 'base64url').toString())
    return role === 'admin' && typeof exp === 'number' && exp > Date.now()
  } catch {
    return false
  }
}
