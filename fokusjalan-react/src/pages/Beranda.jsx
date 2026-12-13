import { jarak } from '../utils'
import {berita} from '../data/berita'
export default function Beranda() {
  const m = jarak(40, 3)
  return (
    <>
      <section className="page cream">
        <div className="inner hero">
          <div>
            <p className="eyebrow">Edukasi keselamatan berkendara</p>
            <h1 className="big">Tiga detik menatap layar, puluhan meter tanpa mata di jalan.</h1>
            <p className="muted">Hitung sendiri seberapa jauh kamu melaju tanpa melihat, uji waktu reaksimu, lalu putuskan: simpan HP sebelum jalan.</p>
            <div className="row">
              <a className="pill lg" href="#kalkulator">Hitung Jarak Butaku</a>
              <a className="link" href="#materi">Pelajari materinya</a>
            </div>
          </div>
          <div className="dark-card">
            <small>Motor 40 km/jam, lihat layar 3 detik</small>
            <div className="big-num">{m} m</div>
            <small>ditempuh tanpa melihat jalan</small>
            <div className="track"><i style={{ width: '65%' }} /></div>
            <div className="between"><small>Kamu</small><small>Lampu merah / penyeberang</small></div>
          </div>
        </div>
      </section>

      <section className="page berita">
        <div className="inner">
          <p className="eyebrow">Berita</p>
          <h2 className="h2">Kecelakaan akibat bermain HP saat berkendara</h2>
          <div className="grid3">
            {berita.map((b, i) => (
              <article key={i} className="white">
                <small className="muted">{b.sumber} · {b.tanggal}</small>
                <h3>{b.judul}</h3>
                <p className="muted">{b.ringkasan}</p>
                <a className="link" style={{ marginLeft: 0 }} href={b.url} target="_blank" rel="noopener noreferrer">
                  Baca selengkapnya →
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
