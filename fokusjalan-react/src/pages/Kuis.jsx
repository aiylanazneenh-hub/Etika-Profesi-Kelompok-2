import { useEffect, useState } from 'react'
import { soal as soalBawaan } from '../data/kuis'
import { api } from '../api'
import { simpanHasil } from '../sesi'
import StatusSimpan from '../components/StatusSimpan'

// Bentuk seragam: { id, q, o, a, e }. id = null berarti soal bawaan (tidak bisa disimpan ke server).
const dariServer = r => ({ id: Number(r.id), q: r.pertanyaan, o: r.pilihan, a: r.jawaban_benar, e: r.penjelasan })
const dariBawaan = soalBawaan.map(s => ({ id: null, ...s }))

export default function Kuis() {
  const [soal, setSoal] = useState(null)
  const [offline, setOffline] = useState(false)
  const [i, setI] = useState(0); const [pick, setPick] = useState(null); const [skor, setSkor] = useState(0)
  const [jaw, setJaw] = useState([])
  const [status, setStatus] = useState(''); const [stat, setStat] = useState(null)

  useEffect(() => {
    let batal = false
    api.soalKuis()
      .then(r => { if (!batal) { if (r.length) setSoal(r.map(dariServer)); else { setSoal(dariBawaan); setOffline(true) } } })
      .catch(() => { if (!batal) { setSoal(dariBawaan); setOffline(true) } })
    return () => { batal = true }
  }, [])

  if (!soal) return <section className="page cream"><div className="inner"><p className="muted">Memuat soal...</p></div></section>

  const selesai = i >= soal.length; const s = soal[i]
  const jawab = n => {
    if (pick !== null) return
    setPick(n); if (n === s.a) setSkor(x => x + 1)
    setJaw(x => [...x, { soal_id: s.id, jawaban: n }])
  }
  const kirim = async () => {
    if (offline) return
    setStatus(await simpanHasil('kuis', { jawaban: jaw }))
    api.statsKuis().then(setStat).catch(() => {})
  }
  const lanjut = () => {
    setI(i + 1); setPick(null)
    if (i + 1 === soal.length) kirim()
  }
  const ulang = () => { setI(0); setPick(null); setSkor(0); setJaw([]); setStatus(''); setStat(null) }

  return (
    <section className="page cream">
      <div className="inner">
        <p className="eyebrow">Kuis interaktif</p>
        <h2 className="h2">Seberapa paham kamu?</h2>
        {offline && <p className="muted"><small>Memakai soal bawaan karena server tidak terhubung. Skor tidak disimpan.</small></p>}
        <div className="white quiz">
          {selesai ? (
            <>
              <h3>Skor kamu: {skor} dari {soal.length}</h3>
              <p className="muted">{skor === soal.length ? 'Sempurna! Sekarang buat ikrarmu.' : 'Baca lagi materinya, lalu coba ulang.'}</p>
              <StatusSimpan status={status} />
              {stat && stat.total_peserta > 0 && (
                <p className="muted">Rata-rata nilai semua peserta: {Number(stat.rata_rata_nilai)} dari 100 ({stat.total_peserta} hasil tersimpan).</p>
              )}
              <a className="pill" href="#ikrar">Ambil Ikrar</a>{' '}
              <button className="pill dark" onClick={ulang}>Ulangi</button>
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
                  <button className="pill" onClick={lanjut}>{i + 1 === soal.length ? 'Lihat skor' : 'Lanjut'}</button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
