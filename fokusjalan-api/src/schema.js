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

CREATE TABLE IF NOT EXISTS hasil_simulasi (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ikrar_id BIGINT NOT NULL REFERENCES ikrar(id),
  ronde_1_ms INT NOT NULL CHECK (ronde_1_ms BETWEEN 0 AND 60000),
  ronde_2_ms INT NOT NULL CHECK (ronde_2_ms BETWEEN 0 AND 60000),
  selisih_ms INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS soal_kuis (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pertanyaan TEXT NOT NULL,
  pilihan JSONB NOT NULL,
  jawaban_benar INT NOT NULL,
  penjelasan TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS hasil_kuis (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ikrar_id BIGINT NOT NULL REFERENCES ikrar(id),
  jumlah_benar INT NOT NULL,
  jumlah_soal INT NOT NULL,
  nilai INT NOT NULL CHECK (nilai BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_hasil_simulasi_ikrar
ON hasil_simulasi(ikrar_id);

CREATE INDEX IF NOT EXISTS idx_hasil_kuis_ikrar
ON hasil_kuis(ikrar_id);

CREATE INDEX IF NOT EXISTS idx_materi_jenis_urutan ON materi (jenis, urutan);
CREATE INDEX IF NOT EXISTS idx_ikrar_created_at ON ikrar (created_at DESC);

-- Backend memakai koneksi Postgres langsung, bukan Supabase REST API.
-- RLS diaktifkan tanpa policy supaya tabel tidak bisa diakses lewat anon key.
ALTER TABLE ikrar  ENABLE ROW LEVEL SECURITY;
ALTER TABLE materi ENABLE ROW LEVEL SECURITY;
ALTER TABLE hasil_simulasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE soal_kuis ENABLE ROW LEVEL SECURITY;
ALTER TABLE hasil_kuis ENABLE ROW LEVEL SECURITY;
`
