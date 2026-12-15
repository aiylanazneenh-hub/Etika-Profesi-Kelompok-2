import { useState, useRef, useEffect } from 'react'
import { api } from '../api'
import { simpanHasil } from '../sesi'
import StatusSimpan from '../components/StatusSimpan'

/* ---------- Layar simulasi (fullscreen) ---------- */
function Sim({ ronde, notif, onDone, onClose }) {
  const [ph, setPh] = useState('ready')      // ready | drive | red | early | done
  const [speed, setSpeed] = useState(0)
  const [showN, setShowN] = useState(false)     // notif 1 (atas)
  const [showN2, setShowN2] = useState(false)   // notif 2 (samping pedal)
  const [gasOn, setGasOn] = useState(false)
  const [ms, setMs] = useState(null)
  const R = useRef({ ph: 'ready', gas: false, brake: false, speed: 0, tRed: 0 })
  const T = useRef({}); const ctx = useRef(null)
  const go = p => { R.current.ph = p; setPh(p) }
  const clear = () => { ['red', 'n', 'nh', 'n2'].forEach(k => clearTimeout(T.current[k])) }

  const ding = () => {                          // bunyi notifikasi (Web Audio, tanpa file)
    const c = ctx.current; if (!c) return
    ;[880, 1175].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.16
      o.type = 'sine'; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4)
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.45)
    })
  }

  const gasDown = () => {
    const r = R.current
    if (!['ready', 'drive', 'red'].includes(r.ph) || r.brake) return
    r.gas = true; setGasOn(true)
    if (r.ph !== 'ready') return
    const AC = window.AudioContext || window.webkitAudioContext
    if (AC && !ctx.current) ctx.current = new AC()
    ctx.current?.resume?.()
    go('drive')
    const D = 3000 + Math.random() * 3000
    T.current.red = setTimeout(() => { r.tRed = performance.now(); go('red') }, D)
    if (notif) {
      // notif 1: di atas layar, muncul lebih awal lalu hilang
      T.current.n = setTimeout(() => { setShowN(true); ding() }, D - 2200)
      T.current.nh = setTimeout(() => setShowN(false), D - 800)
      // notif 2: di samping pedal, muncul cepat (500 ms) sebelum lampu merah
      T.current.n2 = setTimeout(() => { setShowN2(true); ding() }, D - 500)
    }
  }
  const gasUp = () => { R.current.gas = false; setGasOn(false) }
  const rem = () => {
    const r = R.current
    if (r.ph === 'drive') { clear(); r.brake = true; setShowN(false); setShowN2(false); go('early') }
    else if (r.ph === 'red') { r.brake = true; setShowN(false); setShowN2(false); setMs(Math.round(performance.now() - r.tRed)); go('done') }
  }
  const ulang = () => {
    clear(); Object.assign(R.current, { gas: false, brake: false, speed: 0 })
    setSpeed(0); setShowN(false); setShowN2(false); setGasOn(false); setMs(null); go('ready')
  }

  useEffect(() => {                              // fisika sederhana kecepatan
    const id = setInterval(() => {
      const r = R.current
      r.speed = r.brake ? Math.max(0, r.speed - 5) : r.gas ? Math.min(80, r.speed + 1.6) : Math.max(0, r.speed - 0.5)
      setSpeed(Math.round(r.speed))
    }, 50)
    return () => { clearInterval(id); clear() }
  }, [])

  useEffect(() => {                              // keyboard: Panah Atas/W = gas, Spasi/Panah Bawah/S = rem
    const dn = e => {
      if (e.repeat) return
      if (['ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); gasDown() }
      if (['Space', 'ArrowDown', 'KeyS'].includes(e.code)) { e.preventDefault(); rem() }
    }
    const up = e => { if (['ArrowUp', 'KeyW'].includes(e.code)) gasUp() }
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up) }
  }, [])

  const lamp = ph === 'red' || ph === 'done' ? 'r' : ph === 'drive' ? 'g' : ''
  return (
    <div className="sim">
      <span className="sim-r">Ronde {ronde}: {notif ? 'dengan notifikasi' : 'tanpa gangguan'}</span>
      <button className="sim-x" onClick={onClose}>✕ Keluar</button>

      <div className={'banner ' + (showN ? 'show' : '')}>
        <span style={{ fontSize: 52 }}>💬</span>
        <div><b>Bro</b><small>Lagi di mana? Bales dong...</small></div>
      </div>

      <div className={'notif-s ' + (showN2 ? 'show' : '')}>
        <span style={{ fontSize: 40 }}>💬</span>
        <div><b>Bro</b><small>Woy, kok gak dibales?</small></div>
      </div>

      <div className="tl"><i className={'r ' + (lamp === 'r' ? 'on' : '')} /><i className={'g ' + (lamp === 'g' ? 'on' : '')} /></div>

      <div className="spd">
        <b>{speed}</b><small>km/jam</small>
        {ph === 'ready' && <p className="msg">Tahan <b>GAS</b> untuk melaju. Saat lampu <b style={{ color: '#ef4444' }}>MERAH</b> menyala, lepas gas dan injak <b>REM</b> secepat mungkin.{notif && ' Awas, ada gangguan!'}</p>}
        {ph === 'drive' && <p className="msg">Fokus ke lampu lalu lintas...</p>}
        {ph === 'red' && <p className="msg" style={{ color: '#ef4444', fontWeight: 700 }}>REM SEKARANG!</p>}
        {ph === 'early' && (
          <div className="sim-card"><h3>Terlalu cepat!</h3><p className="msg">Kamu mengerem sebelum lampu merah menyala.</p>
            <button className="pill" onClick={ulang}>Coba lagi</button></div>
        )}
        {ph === 'done' && (
          <div className="sim-card"><small>Waktu reaksimu</small><div className="ms">{ms} ms</div>
            <button className="pill" onClick={() => onDone(ms)}>{ronde === 1 ? 'Lanjut ke Ronde 2' : 'Lihat hasil'}</button></div>
        )}
      </div>

      <div className="pedals">
        <button className="pedal rem" onPointerDown={e => { e.preventDefault(); rem() }}>REM</button>
        <button className={'pedal gas ' + (gasOn ? 'on' : '')}
          onPointerDown={e => { e.preventDefault(); gasDown() }}
          onPointerUp={gasUp} onPointerLeave={gasUp} onPointerCancel={gasUp}>GAS</button>
      </div>
    </div>
  )
}

/* ---------- Halaman ---------- */
export default function Reaksi() {
  const [a, setA] = useState(null); const [b, setB] = useState(null); const [run, setRun] = useState(0)
  const [status, setStatus] = useState(''); const [stat, setStat] = useState(null)
  const active = run > 0
  useEffect(() => {                              // fullscreen sungguhan (jika browser mendukung)
    if (active) document.documentElement.requestFullscreen?.().catch(() => {})
    else if (document.fullscreenElement) document.exitFullscreen?.()
  }, [active])

  const done = async m => {
    if (run === 1) { setA(m); setRun(2); return }
    setB(m); setRun(0)
    const ke = x => Math.min(60000, Math.max(0, Math.round(x)))   // batas yang diterima server
    setStatus(await simpanHasil('reaksi', { r1: ke(a), r2: ke(m) }))
    api.statsReaksi().then(setStat).catch(() => {})
  }
  const sel = a != null && b != null ? b - a : null
  return (
    <section className="page dark">
      <div className="inner">
        <p className="eyebrow">Simulasi waktu reaksi</p>
        <h2 className="h2">Seberapa cepat kamu mengerem saat lampu merah?</h2>
        <p className="light">Dua ronde: pertama tanpa gangguan, kedua dengan notifikasi HP yang masuk di tengah perjalanan. Tahan GAS, lalu REM begitu lampu berubah merah.</p>
        <button className="pill lg" onClick={() => { setA(null); setB(null); setStatus(''); setStat(null); setRun(1) }}>{a != null || b != null ? 'Ulangi simulasi' : 'Mulai simulasi'}</button>
        {(a != null || b != null) && (
          <>
            <div className="grid2" style={{ marginTop: 28 }}>
              <div className="cd"><small>Ronde 1: tanpa gangguan</small><div className="ms">{a ?? '-'} ms</div></div>
              <div className="cd"><small>Ronde 2: dengan notifikasi</small><div className="ms">{b ?? '-'} ms</div></div>
            </div>
            {sel != null && <p className="hasil">{sel > 0 ? `Dengan notifikasi, reaksimu ${sel} ms lebih lambat. Pada 40 km/jam, itu setara ±${Math.round(sel / 1000 * 40 / 3.6)} meter tambahan sebelum mulai mengerem.` : `Kali ini reaksimu ${Math.abs(sel)} ms lebih cepat. Coba ulangi beberapa kali: gangguan tetap berisiko di jalan nyata.`}</p>}
            {sel != null && <StatusSimpan status={status} kelas="light" />}
            {stat && stat.total_percobaan > 0 && (
              <p className="light">Rata-rata semua pengunjung ({stat.total_percobaan} percobaan): ronde 1 {Number(stat.rata_rata_ronde_1)} ms, ronde 2 {Number(stat.rata_rata_ronde_2)} ms.</p>
            )}
          </>
        )}
      </div>
      {active && <Sim key={run} ronde={run} notif={run === 2} onDone={done} onClose={() => setRun(0)} />}
    </section>
  )
}