-- ============================================================================
-- Tanaruva Backend — Skema Database PostgreSQL (db/schema.sql)
-- Ekosistem Pangan Digital Kabupaten Malang (33 Kecamatan)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Helper trigger untuk memperbarui kolom updated_at otomatis
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- 1. KECAMATAN (33 Kecamatan Kabupaten Malang)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS kecamatan (
  id                     VARCHAR(64) PRIMARY KEY,
  nama                   VARCHAR(100) NOT NULL UNIQUE,
  kode_pos               VARCHAR(10) NOT NULL,
  klaster                VARCHAR(60) NOT NULL,
  desa_contoh            VARCHAR(140) NOT NULL,
  komoditas_utama        VARCHAR(80) NOT NULL,
  luas_aktif_ha          NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (luas_aktif_ha >= 0),
  kuota_aman_ha          NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (kuota_aman_ha >= 0),
  terverifikasi_ha       NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (terverifikasi_ha >= 0),
  menunggu_verifikasi_ha NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (menunggu_verifikasi_ha >= 0),
  jumlah_rencana_aktif   INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_rencana_aktif >= 0),
  rasio_kuota_persen     NUMERIC(6, 1) NOT NULL DEFAULT 0,
  status_zona            VARCHAR(16) NOT NULL DEFAULT 'netral'
                           CHECK (status_zona IN ('aman', 'waspada', 'penuh', 'netral')),
  produksi_ton           NUMERIC(12, 2) NOT NULL DEFAULT 0,
  kebutuhan_ton          NUMERIC(12, 2) NOT NULL DEFAULT 0,
  selisih_neraca_ton     NUMERIC(12, 2) NOT NULL DEFAULT 0,
  rasio_neraca_persen    NUMERIC(6, 1) NOT NULL DEFAULT 0,
  status_neraca          VARCHAR(16) NOT NULL DEFAULT 'netral'
                           CHECK (status_neraca IN ('surplus', 'seimbang', 'defisit', 'netral')),
  saran_distribusi       TEXT NOT NULL DEFAULT '',
  has_data_dasar         BOOLEAN NOT NULL DEFAULT TRUE,
  diperbarui_label       VARCHAR(80) NOT NULL DEFAULT '22 Des 2026 pukul 08.00 WIB',
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. KOMODITAS UTAMA
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS komoditas (
  id                  VARCHAR(64) PRIMARY KEY,
  nama                VARCHAR(100) NOT NULL UNIQUE,
  kategori            VARCHAR(60) NOT NULL,
  siklus_panen_hari   INTEGER NOT NULL CHECK (siklus_panen_hari > 0),
  ketinggian_mdpl     VARCHAR(60) NOT NULL,
  harga_acuan_per_kg  INTEGER NOT NULL CHECK (harga_acuan_per_kg > 0),
  estimasi_ton_per_ha NUMERIC(6, 2) NOT NULL DEFAULT 10.00,
  gambar_url          TEXT,
  deskripsi           TEXT NOT NULL DEFAULT '',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. KUOTA KOMODITAS PER KECAMATAN (Zonasi Kuota Tanam Terkalibrasi)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS kuota_komoditas (
  id                         VARCHAR(80) PRIMARY KEY,
  kecamatan_id               VARCHAR(64) NOT NULL REFERENCES kecamatan(id) ON DELETE CASCADE,
  komoditas_id               VARCHAR(64) NOT NULL REFERENCES komoditas(id) ON DELETE CASCADE,
  luas_aktif_ha              NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (luas_aktif_ha >= 0),
  batas_aman_ha              NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (batas_aman_ha >= 0),
  luas_terverifikasi_ha      NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (luas_terverifikasi_ha >= 0),
  luas_menunggu_verifikasi_ha NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (luas_menunggu_verifikasi_ha >= 0),
  status_zona                VARCHAR(16) NOT NULL DEFAULT 'netral'
                               CHECK (status_zona IN ('aman', 'waspada', 'penuh', 'netral')),
  status_neraca              VARCHAR(16) NOT NULL DEFAULT 'netral'
                               CHECK (status_neraca IN ('surplus', 'seimbang', 'defisit', 'netral')),
  permintaan_mitra_ton       NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (permintaan_mitra_ton >= 0),
  periode                    VARCHAR(40) NOT NULL DEFAULT 'Desember 2026',
  created_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (kecamatan_id, komoditas_id, periode)
);

CREATE INDEX IF NOT EXISTS idx_kuota_kecamatan ON kuota_komoditas(kecamatan_id);
CREATE INDEX IF NOT EXISTS idx_kuota_komoditas ON kuota_komoditas(komoditas_id);

-- ----------------------------------------------------------------------------
-- 4. USERS (Petani, Mitra Serap, Pemantau DTPHP)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_lengkap        VARCHAR(120) NOT NULL,
  inisial             VARCHAR(4) NOT NULL,
  email               VARCHAR(160) NOT NULL UNIQUE,
  password_hash       TEXT,
  auth_provider       VARCHAR(20) NOT NULL DEFAULT 'local'
                        CHECK (auth_provider IN ('local', 'google')),
  google_sub          VARCHAR(128) UNIQUE,
  role                VARCHAR(20) NOT NULL DEFAULT 'petani'
                        CHECK (role IN ('petani', 'mitra_serap', 'pemantau')),
  organisasi          VARCHAR(160) NOT NULL DEFAULT '',
  kecamatan_id        VARCHAR(64) REFERENCES kecamatan(id) ON DELETE SET NULL,
  wilayah             VARCHAR(160) NOT NULL DEFAULT 'Kab. Malang',
  whatsapp            VARCHAR(32) NOT NULL DEFAULT '',
  kode_instansi       VARCHAR(40),
  status_verifikasi   VARCHAR(32) NOT NULL DEFAULT 'Menunggu Validasi'
                        CHECK (status_verifikasi IN ('Terverifikasi', 'Menunggu Validasi')),
  onboarding_selesai  BOOLEAN NOT NULL DEFAULT FALSE,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ----------------------------------------------------------------------------
-- 5. LAHAN (Petak Lahan Petani — ABAC user_id)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lahan (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kecamatan_id       VARCHAR(64) NOT NULL REFERENCES kecamatan(id),
  nama_petak         VARCHAR(140) NOT NULL,
  desa_blok          VARCHAR(160) NOT NULL,
  luas_ha            NUMERIC(8, 2) NOT NULL CHECK (luas_ha >= 0.05 AND luas_ha <= 50.00),
  komoditas_aktif    VARCHAR(100) NOT NULL DEFAULT '',
  latitude           NUMERIC(9, 6),
  longitude          NUMERIC(9, 6),
  status_verifikasi  VARCHAR(24) NOT NULL DEFAULT 'menunggu'
                       CHECK (status_verifikasi IN ('menunggu', 'terverifikasi', 'revisi', 'ditolak')),
  catatan_ppl        TEXT,
  verified_by        UUID REFERENCES users(id) ON DELETE SET NULL,
  verified_at        TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lahan_user ON lahan(user_id);
CREATE INDEX IF NOT EXISTS idx_lahan_kecamatan ON lahan(kecamatan_id);
CREATE INDEX IF NOT EXISTS idx_lahan_status ON lahan(status_verifikasi);

-- ----------------------------------------------------------------------------
-- 6. RENCANA TANAM (Terhubung Lahan & Kuota Komoditas)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rencana_tanam (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lahan_id               UUID NOT NULL REFERENCES lahan(id) ON DELETE CASCADE,
  kecamatan_id           VARCHAR(64) NOT NULL REFERENCES kecamatan(id),
  komoditas_id           VARCHAR(64) NOT NULL REFERENCES komoditas(id),
  kuota_komoditas_id     VARCHAR(80) REFERENCES kuota_komoditas(id) ON DELETE SET NULL,
  luas_tanam_ha          NUMERIC(8, 2) NOT NULL CHECK (luas_tanam_ha >= 0.05 AND luas_tanam_ha <= 50.00),
  tanggal_tanam          DATE NOT NULL,
  estimasi_panen_tanggal DATE NOT NULL,
  estimasi_hasil_ton     NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (estimasi_hasil_ton >= 0),
  status                 VARCHAR(24) NOT NULL DEFAULT 'terjadwal'
                           CHECK (status IN ('terjadwal', 'aktif', 'selesai', 'dibatalkan')),
  status_verifikasi      VARCHAR(24) NOT NULL DEFAULT 'menunggu'
                           CHECK (status_verifikasi IN ('menunggu', 'terverifikasi', 'revisi', 'ditolak')),
  catatan_ppl            TEXT,
  verified_by            UUID REFERENCES users(id) ON DELETE SET NULL,
  verified_at            TIMESTAMPTZ,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (estimasi_panen_tanggal > tanggal_tanam)
);

CREATE INDEX IF NOT EXISTS idx_rencana_user ON rencana_tanam(user_id);
CREATE INDEX IF NOT EXISTS idx_rencana_lahan ON rencana_tanam(lahan_id);
CREATE INDEX IF NOT EXISTS idx_rencana_kecamatan ON rencana_tanam(kecamatan_id);

-- ----------------------------------------------------------------------------
-- 7. PANEN (Estimasi & Penawaran Hasil Panen Petani)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS panen (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rencana_tanam_id     UUID REFERENCES rencana_tanam(id) ON DELETE SET NULL,
  kecamatan_id         VARCHAR(64) NOT NULL REFERENCES kecamatan(id),
  komoditas_id         VARCHAR(64) NOT NULL REFERENCES komoditas(id),
  grade                VARCHAR(8) NOT NULL DEFAULT 'A' CHECK (grade IN ('A', 'B', 'C')),
  estimasi_stok_ton    NUMERIC(10, 2) NOT NULL CHECK (estimasi_stok_ton > 0),
  volume_ton           NUMERIC(10, 2) NOT NULL CHECK (volume_ton >= 0.10 AND volume_ton <= estimasi_stok_ton),
  volume_terserap_ton  NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (volume_terserap_ton >= 0 AND volume_terserap_ton <= volume_ton),
  harga_per_kg         INTEGER NOT NULL CHECK (harga_per_kg >= 500 AND harga_per_kg <= 500000),
  tanggal_panen        DATE NOT NULL,
  status               VARCHAR(24) NOT NULL DEFAULT 'tersedia'
                         CHECK (status IN ('draft', 'tersedia', 'sebagian_terserap', 'habis', 'dibatalkan')),
  catatan              TEXT NOT NULL DEFAULT '',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_panen_user ON panen(user_id);
CREATE INDEX IF NOT EXISTS idx_panen_status ON panen(status);
CREATE INDEX IF NOT EXISTS idx_panen_kecamatan ON panen(kecamatan_id);

-- ----------------------------------------------------------------------------
-- 8. PROYEKSI PANEN BULANAN (Grafik 12 Bulan Dasbor Petani)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS proyeksi_panen_bulanan (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tahun           INTEGER NOT NULL CHECK (tahun >= 2020 AND tahun <= 2100),
  bulan_index     SMALLINT NOT NULL CHECK (bulan_index >= 1 AND bulan_index <= 12),
  bulan_label     VARCHAR(12) NOT NULL,
  proyeksi_ton    NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (proyeksi_ton >= 0),
  realisasi_ton   NUMERIC(10, 2),
  delta_yoy_persen NUMERIC(6, 2) NOT NULL DEFAULT 0,
  is_forecast     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, tahun, bulan_index)
);

-- ----------------------------------------------------------------------------
-- 9. KEBUTUHAN SERAP (Kebutuhan Pembelian Pratanam Mitra Serap)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS kebutuhan_serap (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mitra_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  komoditas_id           VARCHAR(64) NOT NULL REFERENCES komoditas(id),
  kecamatan_prioritas_id VARCHAR(64) REFERENCES kecamatan(id) ON DELETE SET NULL,
  wilayah_prioritas      VARCHAR(120) NOT NULL,
  grade                  VARCHAR(16) NOT NULL DEFAULT 'A' CHECK (grade IN ('A', 'B', 'Campur')),
  volume_ton             NUMERIC(10, 2) NOT NULL CHECK (volume_ton >= 0.50 AND volume_ton <= 500.00),
  harga_target_per_kg    INTEGER NOT NULL CHECK (harga_target_per_kg >= 1000),
  periode_kirim          VARCHAR(80) NOT NULL,
  status                 VARCHAR(20) NOT NULL DEFAULT 'aktif'
                           CHECK (status IN ('aktif', 'terpenuhi', 'ditutup')),
  catatan                TEXT NOT NULL DEFAULT '',
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kebutuhan_mitra ON kebutuhan_serap(mitra_id);
CREATE INDEX IF NOT EXISTS idx_kebutuhan_status ON kebutuhan_serap(status);

-- ----------------------------------------------------------------------------
-- 10. PENAWARAN MITRA (Tawaran Pembelian & Kesepakatan Mitra <-> Petani)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS penawaran_mitra (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  panen_id               UUID NOT NULL REFERENCES panen(id) ON DELETE CASCADE,
  mitra_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  petani_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  volume_tawaran_ton     NUMERIC(10, 2) NOT NULL CHECK (volume_tawaran_ton >= 0.10),
  harga_tawaran_per_kg   INTEGER NOT NULL CHECK (harga_tawaran_per_kg >= 500),
  catatan_pengiriman     TEXT NOT NULL DEFAULT '',
  status                 VARCHAR(20) NOT NULL DEFAULT 'menunggu'
                           CHECK (status IN ('menunggu', 'diterima', 'ditolak', 'selesai', 'dibatalkan')),
  alasan_pembatalan      VARCHAR(64)
                           CHECK (
                             alasan_pembatalan IS NULL OR alasan_pembatalan IN (
                               'gagal_panen_cuaca',
                               'perubahan_volume_lapangan',
                               'kendala_armada_logistik',
                               'kesepakatan_jadwal_ulang',
                               'lainnya'
                             )
                           ),
  penjelasan_pembatalan  TEXT,
  dibatalkan_oleh        UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_penawaran_panen ON penawaran_mitra(panen_id);
CREATE INDEX IF NOT EXISTS idx_penawaran_mitra ON penawaran_mitra(mitra_id);
CREATE INDEX IF NOT EXISTS idx_penawaran_petani ON penawaran_mitra(petani_id);
CREATE INDEX IF NOT EXISTS idx_penawaran_status ON penawaran_mitra(status);

-- ----------------------------------------------------------------------------
-- 11. PUSTAKA TANI (Panduan Budidaya, Bibit, Pemupukan & Pascapanen)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pustaka_tani (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            VARCHAR(160) NOT NULL UNIQUE,
  judul           VARCHAR(160) NOT NULL,
  ringkasan       TEXT NOT NULL,
  kategori        VARCHAR(60) NOT NULL
                    CHECK (kategori IN (
                      'Budidaya',
                      'Pemilihan Bibit',
                      'Persiapan Lahan',
                      'Pemupukan',
                      'Pascapanen',
                      'Penyimpanan',
                      'Pengolahan Hasil'
                    )),
  komoditas_id    VARCHAR(64) REFERENCES komoditas(id) ON DELETE SET NULL,
  komoditas_nama  VARCHAR(100) NOT NULL,
  badge_label     VARCHAR(60) NOT NULL,
  waktu_baca      VARCHAR(40) NOT NULL DEFAULT '5 menit baca',
  siklus_panen    VARCHAR(40) NOT NULL DEFAULT '75 hari',
  ketinggian      VARCHAR(60) NOT NULL DEFAULT '500–1.200 mdpl',
  kuota_referensi VARCHAR(60) NOT NULL DEFAULT 'Zona Hijau',
  harga_acuan     VARCHAR(60) NOT NULL DEFAULT 'Rp15.000/kg',
  lokasi_foto     VARCHAR(160) NOT NULL DEFAULT 'Kabupaten Malang',
  gambar_url      TEXT NOT NULL DEFAULT '/images/komoditas-kubis-kentang.jpg',
  peta_query      VARCHAR(180) NOT NULL DEFAULT '',
  bagian_json     JSONB NOT NULL DEFAULT '[]'::jsonb,
  status          VARCHAR(20) NOT NULL DEFAULT 'terbit'
                    CHECK (status IN ('draf', 'terbit', 'arsip')),
  author_id       UUID REFERENCES users(id) ON DELETE SET NULL,
  published_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pustaka_kategori ON pustaka_tani(kategori);
CREATE INDEX IF NOT EXISTS idx_pustaka_status ON pustaka_tani(status);

-- ----------------------------------------------------------------------------
-- 12. SARAN PENYALURAN & RIWAYAT KALIBRASI KUOTA (Pemantau DTPHP)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS saran_penyaluran (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  komoditas_id        VARCHAR(64) NOT NULL REFERENCES komoditas(id),
  kecamatan_asal_id   VARCHAR(64) NOT NULL REFERENCES kecamatan(id),
  kecamatan_tujuan_id VARCHAR(64) NOT NULL REFERENCES kecamatan(id),
  surplus_asal_ton    NUMERIC(10, 2) NOT NULL,
  defisit_tujuan_ton  NUMERIC(10, 2) NOT NULL,
  saran_alokasi_ton   NUMERIC(10, 2) NOT NULL CHECK (saran_alokasi_ton > 0),
  jarak_km            INTEGER NOT NULL CHECK (jarak_km > 0),
  prioritas           VARCHAR(24) NOT NULL DEFAULT 'sedang'
                        CHECK (prioritas IN ('prioritas_defisit', 'sedang', 'rendah')),
  status              VARCHAR(24) NOT NULL DEFAULT 'usulan'
                        CHECK (status IN ('usulan', 'disetujui', 'dicatat', 'selesai')),
  catatan_arahan      TEXT NOT NULL DEFAULT '',
  diproses_oleh       UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS riwayat_kalibrasi_kuota (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kuota_komoditas_id  VARCHAR(80) NOT NULL REFERENCES kuota_komoditas(id) ON DELETE CASCADE,
  pemantau_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  batas_lama_ha       NUMERIC(10, 2) NOT NULL,
  batas_baru_ha       NUMERIC(10, 2) NOT NULL,
  alasan_kalibrasi    TEXT NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 13. UPLOADED FILES (Modul 3 Presigned URL & Siklus Hidup Anti-File Yatim)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS uploaded_files (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  object_key     VARCHAR(255) NOT NULL UNIQUE,
  original_name  VARCHAR(200) NOT NULL,
  mime_type      VARCHAR(60) NOT NULL
                   CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes     INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 5242880),
  category       VARCHAR(40) NOT NULL
                   CHECK (category IN ('foto_daun', 'bukti_lahan', 'profil_organisasi')),
  status         VARCHAR(20) NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'ready', 'failed_delete')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_uploaded_files_user ON uploaded_files(user_id);

-- ----------------------------------------------------------------------------
-- 14. KODE INSTANSI PEMANTAU (Whitelist Kode Akses Resmi DTPHP / PPL)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS kode_instansi_pemantau (
  kode          VARCHAR(40) PRIMARY KEY,
  instansi      VARCHAR(160) NOT NULL,
  kuota_maks    INTEGER NOT NULL DEFAULT 20 CHECK (kuota_maks > 0),
  terpakai      INTEGER NOT NULL DEFAULT 0 CHECK (terpakai >= 0),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 15. LAPORAN HAMA & ESKALASI KLINIK DAUN -> PPL PEMANTAU
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS laporan_hama (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lahan_id          UUID REFERENCES lahan(id) ON DELETE SET NULL,
  kecamatan_id      VARCHAR(64) NOT NULL REFERENCES kecamatan(id),
  uploaded_file_id  UUID REFERENCES uploaded_files(id) ON DELETE SET NULL,
  foto_url          TEXT NOT NULL,
  komoditas         VARCHAR(100) NOT NULL DEFAULT 'Hortikultura',
  diagnosis         TEXT NOT NULL,
  tingkat_keyakinan VARCHAR(120) NOT NULL DEFAULT '',
  rekomendasi_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
  catatan_petani    TEXT NOT NULL DEFAULT '',
  status_verifikasi VARCHAR(20) NOT NULL DEFAULT 'menunggu'
                      CHECK (status_verifikasi IN ('menunggu', 'terverifikasi', 'revisi', 'ditolak')),
  catatan_ppl       TEXT,
  verified_by       UUID REFERENCES users(id) ON DELETE SET NULL,
  verified_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_laporan_hama_user ON laporan_hama(user_id);
CREATE INDEX IF NOT EXISTS idx_laporan_hama_status ON laporan_hama(status_verifikasi);

-- ----------------------------------------------------------------------------
-- 16. RIWAYAT OBROLAN ASISTEN JEMI (Persisten per Pengguna)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS jemi_chat_messages (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender        VARCHAR(16) NOT NULL CHECK (sender IN ('user', 'jemi')),
  pesan         TEXT NOT NULL,
  langkah_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
  kategori      VARCHAR(40) NOT NULL DEFAULT 'perencanaan_tanam',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_jemi_chat_user_created ON jemi_chat_messages(user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 17. NOTIFIKASI REAL-TIME PER PENGGUNA
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kategori       VARCHAR(24) NOT NULL DEFAULT 'lainnya'
                   CHECK (kategori IN ('kuota_panen', 'verifikasi', 'lainnya')),
  badge          VARCHAR(40) NOT NULL DEFAULT 'Info',
  badge_tone     VARCHAR(16) NOT NULL DEFAULT 'aman'
                   CHECK (badge_tone IN ('aman', 'waspada', 'penuh', 'netral')),
  judul          VARCHAR(160) NOT NULL,
  deskripsi      TEXT NOT NULL,
  primary_label  VARCHAR(60),
  primary_href   VARCHAR(200),
  is_read        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read, created_at DESC);

-- ----------------------------------------------------------------------------
-- TRIGGERS updated_at
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'kecamatan',
    'komoditas',
    'kuota_komoditas',
    'users',
    'lahan',
    'rencana_tanam',
    'panen',
    'proyeksi_panen_bulanan',
    'kebutuhan_serap',
    'penawaran_mitra',
    'pustaka_tani',
    'saran_penyaluran',
    'uploaded_files',
    'kode_instansi_pemantau',
    'laporan_hama'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END $$;
