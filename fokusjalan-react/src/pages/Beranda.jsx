import { jarak } from '../utils'
export default function Beranda() {
  const m = jarak(40, 3)
  return (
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
  )
}
