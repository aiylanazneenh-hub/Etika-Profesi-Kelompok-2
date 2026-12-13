import { useEffect, useState } from 'react'
import * as bawaan from '../data/materi'
import { api } from '../api'
import { tambahanDistraksi, sumberAturan } from '../data/materiTambahan'

// Sumber mitos dari database berupa teks. Format tautan: "Nama sumber | https://alamat". Teks biasa tetap tampil apa adanya.
function TeksSumber({ teks }) {
  const [label, url] = teks.split('|').map(t => t.trim())
  if (!url || !/^https?:\/\//.test(url)) return teks
  return <a href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>
}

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
          {distraksi.map(d => {
            const x = tambahanDistraksi[d.t]
            return (
              <div key={d.t} className="soft materi-card">
                {(x?.gambar || x?.ikon) && (
                  <span className="ikon-corner">
                    {x.gambar ? <img src={x.gambar} alt={`Ikon ${d.t}`} /> : <Ikon nama={x.ikon} />}
                  </span>
                )}
                <h3>{d.t}</h3>
                <p className="muted">{d.d}</p>
                {x?.sumber && (
                  <div className="sumber">
                    <small>Sumber:</small>
                    {x.sumber.map(s => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>)}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <div className="grid2">
          <div className="stack">
            {mitos.map((x, i) => (
              <div key={i} className="white">
                <p className="eyebrow">Mitos</p><h3>{x.m}</h3>
                <p className="muted">Fakta: {x.f}</p>
                {x.sumber && <small className="muted">Sumber: <TeksSumber teks={x.sumber} /></small>}
              </div>
            ))}
          </div>
          {aturan && (
            <div className="dark-card">
              <p className="eyebrow">Aturan dan sanksi</p>
              <h3>{aturan.judul}</h3><p className="light">{aturan.isi}</p>
              <small className="sumber-gelap">Sumber: <a href={sumberAturan.url} target="_blank" rel="noopener noreferrer">{sumberAturan.label} ↗</a></small>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}