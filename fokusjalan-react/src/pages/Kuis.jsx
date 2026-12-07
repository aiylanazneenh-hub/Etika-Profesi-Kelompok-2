import { useState } from 'react'
import { soal } from '../data/kuis'
export default function Kuis() {
  const [i, setI] = useState(0); const [pick, setPick] = useState(null); const [skor, setSkor] = useState(0)
  const selesai = i >= soal.length; const s = soal[i]
  const jawab = n => { if (pick !== null) return; setPick(n); if (n === s.a) setSkor(x => x + 1) }
  return (
    <section className="page cream">
      <div className="inner">
        <p className="eyebrow">Kuis interaktif</p>
        <h2 className="h2">Seberapa paham kamu?</h2>
        <div className="white quiz">
          {selesai ? (
            <>
              <h3>Skor kamu: {skor} dari {soal.length}</h3>
              <p className="muted">{skor === soal.length ? 'Sempurna! Sekarang buat ikrarmu.' : 'Baca lagi materinya, lalu coba ulang.'}</p>
              <a className="pill" href="#ikrar">Ambil Ikrar</a>{' '}
              <button className="pill dark" onClick={() => { setI(0); setPick(null); setSkor(0) }}>Ulangi</button>
            </>
          ) : (
            <>
              <small className="muted">Soal {i + 1} dari {soal.length}</small>
              <h3>{s.q}</h3>
              <div className="stack">
                {s.o.map((t, n) => (
                  <button key={n} onClick={() => jawab(n)}
                    className={'opt ' + (pick === null ? '' : n === s.a ? 'right' : n === pick ? 'wrong' : '')}>
                    {String.fromCharCode(65 + n)}. {t}
                  </button>
                ))}
              </div>
              {pick !== null && (
                <>
                  <div className="expl"><b>{pick === s.a ? 'Benar. ' : 'Kurang tepat. '}</b>{s.e}</div>
                  <button className="pill" onClick={() => { setI(i + 1); setPick(null) }}>{i + 1 === soal.length ? 'Lihat skor' : 'Lanjut'}</button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
