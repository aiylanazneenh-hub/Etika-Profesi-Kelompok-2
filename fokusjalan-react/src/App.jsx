import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Beranda from './pages/Beranda'
import Materi from './pages/Materi'
import Kalkulator from './pages/Kalkulator'
import Reaksi from './pages/Reaksi'
import Kuis from './pages/Kuis'
import Ikrar from './pages/Ikrar'

const pages = { beranda: Beranda, materi: Materi, kalkulator: Kalkulator, reaksi: Reaksi, kuis: Kuis, ikrar: Ikrar }
const get = () => location.hash.slice(1) || 'beranda'

export default function App() {
  const [h, setH] = useState(get)
  useEffect(() => {
    const f = () => { setH(get()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  const [p, arg] = h.split('/')
  const Page = pages[p] || Beranda
  return (<><Navbar active={p} /><Page key={p + '/' + (arg || '')} arg={arg} /></>)
}
