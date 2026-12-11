// Pesan kecil status penyimpanan hasil ke server.
export default function StatusSimpan({ status, kelas = 'muted' }) {
  if (status === 'tersimpan') return <p className={kelas}>✓ Hasilmu tersimpan di server.</p>
  if (status === 'tertunda') {
    return (
      <p className={kelas}>
        Hasilmu belum tersimpan karena kamu belum berikrar. <a className="link" href="#ikrar">Buat ikrar</a> dan hasil ini ikut tersimpan otomatis.
      </p>
    )
  }
  if (status === 'gagal') return <p className={kelas}>Hasilmu belum bisa disimpan ke server.</p>
  return null
}
