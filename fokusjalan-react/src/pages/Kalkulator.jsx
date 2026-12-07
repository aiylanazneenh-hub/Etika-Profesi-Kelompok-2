import { useState } from 'react'
import { jarak, banding } from '../utils'
export default function Kalkulator() {
  const [v, setV] = useState(40); const [t, setT] = useState(3); const [hasil, setHasil] = useState(null)
  return (
    <section className="page cream">
      <div className="inner">
        <p className="eyebrow">Kalkulator jarak buta</p>
        <h2 className="h2">Seberapa jauh kamu melaju tanpa melihat?</h2>
        <div className="white calc">
          <div>
            <label className="lbl">Kecepatan: {v} km/jam</label>
            <input type="range" min="10" max="100" value={v} onChange={e => setV(+e.target.value)} />
            <label className="lbl">Lama melihat layar: {t} detik</label>
            <input type="range" min="1" max="10" value={t} onChange={e => setT(+e.target.value)} />
            <button className="pill" onClick={() => setHasil({ m: jarak(v, t), v, t })}>Hitung</button>
          </div>
          <div className="soft">
            <small className="muted">Jarak tanpa melihat jalan</small>
            <div className="num">{hasil ? `${hasil.m} meter` : '- meter'}</div>
            <small className="muted">{hasil ? `Setara ${banding(hasil.m)} yang kamu lewati dengan mata tertutup. (Perhitungan hanya ilustrasi.)` : 'Atur slider lalu tekan Hitung.'}</small>
          </div>
        </div>
      </div>
    </section>
  )
}
