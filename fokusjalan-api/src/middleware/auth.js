import { cekToken } from '../utils/token.js'

export function wajibAdmin(req, res, next) {
  const [skema, token] = (req.headers.authorization || '').split(' ')
  if (skema !== 'Bearer' || !cekToken(token)) {
    return res.status(401).json({ error: 'Perlu login admin.' })
  }
  next()
}
