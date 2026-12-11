import { useEffect, useState } from 'react'
import * as bawaan from '../data/materi'
import { api } from '../api'

export default function Materi() {
  const [m, setM] = useState(null)
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    let batal = false
    api.materi()
      .then(d => {
        if (batal) return
        const kosong = !d.distraksi?.length && !d.mitos?.length && !d.aturan // database belum diisi (seed)
        if (kosong) { setM(bawaan); setOffline(true) } else setM(d)
      })
      .catch(() => { if (!batal) { setM(bawaan); setOffline(true) } })
    return () => { batal = true }
  }, [])

  if (!m) return <section className="page cream"><div className="inner"><p className="muted">Memuat materi...</p></div></section>

  const { distraksi, mitos, aturan } = m
  return (
    <section className="page cream">
      <div className="inner">
        <p className="eyebrow">Materi edukasi</p>
        <h2 className="h2">Bukan cuma tangan: tiga jenis distraksi yang terjadi bersamaan</h2>
        {offline && <p className="muted"><small>Menampilkan materi bawaan karena server tidak terhubung.</small></p>}
        <div className="grid3">
          {distraksi.map(d => <div key={d.t} className="soft"><h3>{d.t}</h3><p className="muted">{d.d}</p></div>)}
        </div>
        <div className="grid2">
          <div className="stack">
            {mitos.map((x, i) => (
              <div key={i} className="white">
                <p className="eyebrow">Mitos</p><h3>{x.m}</h3>
                <p className="muted">Fakta: {x.f}</p>
                {x.sumber && <small className="muted">Sumber: {x.sumber}</small>}
              </div>
            ))}
          </div>
          {aturan && (
            <div className="dark-card">
              <p className="eyebrow">Aturan dan sanksi</p>
              <h3>{aturan.judul}</h3><p className="light">{aturan.isi}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
