// Bungkus handler async agar error masuk ke error handler Express 4.
export const aman = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

export class ErrorHttp extends Error {
  constructor(status, pesan) { super(pesan); this.status = status }
}
