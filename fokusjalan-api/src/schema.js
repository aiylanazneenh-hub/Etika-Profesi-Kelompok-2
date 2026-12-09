// Definisi tabel milik Orang 1 (ikrar & materi).
// Semua statement memakai IF NOT EXISTS, jadi aman dijalankan berulang kali.
export const schema = `
CREATE TABLE IF NOT EXISTS ikrar (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama        VARCHAR(60) NOT NULL CHECK (char_length(btrim(nama)) > 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS materi (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  jenis       TEXT NOT NULL CHECK (jenis IN ('distraksi', 'mitos', 'aturan')),
  judul       TEXT NOT NULL,              -- distraksi: t | mitos: m | aturan: judul
  isi         TEXT NOT NULL,              -- distraksi: d | mitos: f | aturan: isi
  sumber      TEXT NOT NULL DEFAULT '',   -- referensi (opsional, terutama untuk mitos)
  urutan      INT  NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (jenis, judul)
);

CREATE INDEX IF NOT EXISTS idx_materi_jenis_urutan ON materi (jenis, urutan);
CREATE INDEX IF NOT EXISTS idx_ikrar_created_at ON ikrar (created_at DESC);

-- Backend memakai koneksi Postgres langsung, bukan Supabase REST API.
-- RLS diaktifkan tanpa policy supaya tabel tidak bisa diakses lewat anon key.
ALTER TABLE ikrar  ENABLE ROW LEVEL SECURITY;
ALTER TABLE materi ENABLE ROW LEVEL SECURITY;
`
