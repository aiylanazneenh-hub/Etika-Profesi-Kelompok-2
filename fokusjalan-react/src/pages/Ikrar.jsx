import { useState, useEffect } from 'react'
import { api } from '../api'
import { setIkrarId, ikrarId, kirimTertunda } from '../sesi'

// ✏️ EDIT ISI IKRAR DI SINI (dipakai di kartu layar DAN gambar yang diunduh)
const JANJI = [
  'Tidak menggunakan HP saat berkendara.',
  'Fokus pada jalan demi keselamatan diri sendiri dan orang lain.',
  'Menepi dengan aman jika harus menerima panggilan atau membalas pesan.',
  'Ingat bahwa ada keluarga yang menunggu saya pulang dengan selamat.',
]

const tgl = d => (d ? new Date(d) : new Date()).toLocaleDateString('id-ID', { dateStyle: 'long' })

// menulis teks panjang dengan pindah baris otomatis, mengembalikan posisi y berikutnya
function bungkus(x, teks, px, py, lebar, tinggi) {
  let baris = ''
  for (const k of teks.split(' ')) {
    const coba = baris ? baris + ' ' + k : k
    if (x.measureText(coba).width > lebar && baris) { x.fillText(baris, px, py); py += tinggi; baris = k }
    else baris = coba
  }
  x.fillText(baris, px, py)
  return py + tinggi
}

// gambar PNG untuk diunduh / dibagikan
function gambar(nama, tanggal) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350
  const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 1080, 1350)
  g.addColorStop(0, '#18181b'); g.addColorStop(0.6, '#2b2110'); g.addColorStop(1, '#7a5200')
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1350)
  x.fillStyle = 'rgba(240,174,31,.18)'; x.beginPath(); x.arc(980, 160, 260, 0, Math.PI * 2); x.fill()
  x.fillStyle = '#f0ae1f'; x.fillRect(0, 0, 1080, 16)
  x.font = 'bold 52px sans-serif'; x.fillText('FokusJalan', 80, 120)

  x.fillStyle = '#fff'; x.font = 'bold 64px sans-serif'
  let y = bungkus(x, `Saya, ${nama}, berjanji:`, 80, 300, 920, 80) + 30

  x.font = '44px sans-serif'
  JANJI.forEach((j, i) => {
    x.fillStyle = '#f0ae1f'; x.fillText(`${i + 1}.`, 80, y)
    x.fillStyle = '#fff'; y = bungkus(x, j, 140, y, 860, 58) + 22
  })
  x.fillStyle = '#d4d4d8'; x.font = '36px sans-serif'; x.fillText(tanggal, 80, 1260)
  return new Promise(r => c.toBlob(r, 'image/png'))
}

// arg = id ikrar dari tautan bagikan (#ikrar/12)
export default function Ikrar({ arg }) {
  const [nama, setNama] = useState(''); const [ok, setOk] = useState(false); const [kartu, setKartu] = useState(null)
  const [kartuId, setKartuId] = useState(null); const [tanggal, setTanggal] = useState('')
  const [info, setInfo] = useState(''); const [busy, setBusy] = useState(false); const [total, setTotal] = useState(null)

  const muatTotal = () => api.statsIkrar().then(s => setTotal(s.total)).catch(() => {})
  useEffect(() => { muatTotal() }, [])

  // Dibuka lewat tautan bagikan: tampilkan kartu milik pembuat tautan
  useEffect(() => {
    if (!arg) return
    let batal = false
    api.ambilIkrar(arg)
      .then(d => { if (!batal) { setKartu(d.nama); setKartuId(d.id); setTanggal(tgl(d.created_at)) } })
      .catch(e => { if (!batal) setInfo(e.status === 404 ? 'Kartu ikrar tidak ditemukan.' : e.message) })
    return () => { batal = true }
  }, [arg])

  const buat = async () => {
    const n = nama.trim()
    if (kartuId && kartu === n && ikrarId() === kartuId) return   // kartu yang sama, jangan simpan dobel
    setBusy(true); setInfo('')
    try {
      const d = await api.simpanIkrar(n)
      setIkrarId(d.id); setKartu(d.nama); setKartuId(d.id); setTanggal(tgl(d.created_at))
      muatTotal()
      const ikut = await kirimTertunda()
      if (ikut.length) setInfo(`Hasil ${ikut.map(j => (j === 'reaksi' ? 'uji reaksi' : 'kuis')).join(' dan ')} yang kamu kerjakan tadi ikut tersimpan.`)
    } catch (e) {
      if (e.status === 0) {   // server tidak terjangkau: kartu tetap bisa dibuat
        setKartu(n); setKartuId(null); setTanggal(tgl())
        setInfo('Server tidak terhubung. Kartu dibuat, tetapi ikrarmu belum tercatat.')
      } else setInfo(e.message)
    } finally { setBusy(false) }
  }
  const unduh = async () => {
    const b = await gambar(kartu, tanggal); const a = document.createElement('a')
    a.href = URL.createObjectURL(b); a.download = 'ikrar-fokusjalan.png'; a.click()
  }
  const bagikan = async () => {
    const tautan = kartuId ? `${location.origin}${location.pathname}#ikrar/${kartuId}` : location.origin
    const text = `Saya, ${kartu}, berjanji fokus di jalan. Ayo ikut berikrar di FokusJalan! ${tautan}`
    try {
      const file = new File([await gambar(kartu, tanggal)], 'ikrar.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text })
      if (navigator.share) return await navigator.share({ text, url: tautan })
      await navigator.clipboard.writeText(text); setInfo('Teks ikrar disalin. Tempel di media sosialmu!')
    } catch { /* dibatalkan pengguna */ }
  }
  return (
    <section className="page amber">
      <div className="inner grid2 center-y">
        <div>
          <h2 className="h2">Ikrar berkendara aman</h2>
          <p>Janji pada dirimu sendiri, lalu bagikan kartunya supaya temanmu ikut.</p>
          {total != null && <p className="muted"><small>{total} orang sudah berikrar.</small></p>}
          <label className="lbl">Namamu</label>
          <input className="input" placeholder="Nama" value={nama} onChange={e => setNama(e.target.value)} />
          <label className="chk"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} /> Saya berjanji tidak memakai ponsel saat berkendara.</label>
          <button className="pill dark" disabled={!ok || !nama.trim() || busy} onClick={buat}>{busy ? 'Menyimpan...' : 'Buat Kartu Ikrar'}</button>
          {!kartu && info && <p className="muted"><small>{info}</small></p>}
        </div>

        {/* KARTU DI LAYAR */}
        <div className="kartu">
          <b className="kartu-logo">FokusJalan</b>
          <h3 className="kartu-judul">Saya, <u>{kartu || '[Nama pengunjung]'}</u>, berjanji:</h3>
          <ol>{JANJI.map((j, i) => <li key={i}>{j}</li>)}</ol>
          <small>{kartu ? tanggal : '[Tanggal]'}</small>
        </div>
      </div>
      {kartu && (
        <div className="inner row actions">
          <button className="pill dark" onClick={bagikan}>Bagikan</button>
          <button className="pill" style={{ background: '#fff' }} onClick={unduh}>Unduh gambar</button>
          {info && <span>{info}</span>}
        </div>
      )}
    </section>
  )
}