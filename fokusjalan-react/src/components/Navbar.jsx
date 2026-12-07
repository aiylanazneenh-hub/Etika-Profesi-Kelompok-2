const items = [['materi', 'Materi'], ['kalkulator', 'Kalkulator'], ['reaksi', 'Uji Reaksi'], ['kuis', 'Kuis']]
export default function Navbar({ active }) {
  return (
    <header className="nav">
      <a href="#beranda" className="logo">Fokus<b>Jalan</b></a>
      <nav>{items.map(([id, t]) => <a key={id} href={`#${id}`} className={active === id ? 'on' : ''}>{t}</a>)}</nav>
      <a href="#ikrar" className="pill">Ambil Ikrar</a>
    </header>
  )
}
