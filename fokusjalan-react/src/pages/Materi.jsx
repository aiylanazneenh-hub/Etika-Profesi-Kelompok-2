import { distraksi, mitos, aturan } from '../data/materi'
export default function Materi() {
  return (
    <section className="page cream">
      <div className="inner">
        <p className="eyebrow">Materi edukasi</p>
        <h2 className="h2">Bukan cuma tangan: tiga jenis distraksi yang terjadi bersamaan</h2>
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
          <div className="dark-card">
            <p className="eyebrow">Aturan dan sanksi</p>
            <h3>{aturan.judul}</h3><p className="light">{aturan.isi}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
