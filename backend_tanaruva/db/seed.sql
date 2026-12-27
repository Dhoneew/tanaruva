-- ============================================================================
-- Tanaruva Backend — Data Awal PostgreSQL (db/seed.sql)
-- 33 Kecamatan Kab. Malang, 7 Komoditas, Kuota Terkalibrasi, Akun Demo,
-- Lahan, Rencana Tanam, Panen, Proyeksi Bulanan, Kebutuhan & Penawaran Mitra,
-- Pustaka Tani, serta Saran Penyaluran Pemantau.
-- Aman dijalankan berulang (idempoten dengan ON CONFLICT DO UPDATE).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. 33 KECAMATAN KABUPATEN MALANG
-- ----------------------------------------------------------------------------
INSERT INTO kecamatan (
  id, nama, kode_pos, klaster, desa_contoh, komoditas_utama,
  luas_aktif_ha, kuota_aman_ha, terverifikasi_ha, menunggu_verifikasi_ha,
  jumlah_rencana_aktif, rasio_kuota_persen, status_zona,
  produksi_ton, kebutuhan_ton, selisih_neraca_ton, rasio_neraca_persen, status_neraca,
  saran_distribusi, has_data_dasar, diperbarui_label
) VALUES
  ('poncokusumo', 'Poncokusumo', '65157', 'Lereng Timur', 'Desa Gubugklakah, Blok Timur', 'Cabai Rawit',
   364.00, 350.00, 312.00, 52.00, 47, 104.0, 'penuh',
   980.00, 765.00, 215.00, 128.0, 'surplus',
   'Surplus Poncokusumo +215 ton siap diarahkan ke wilayah Singosari dan Lawang.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('dau', 'Dau', '65151', 'Lereng Barat', 'Desa Petungsewu, Blok Lereng', 'Tomat Rotasi',
   120.00, 250.00, 108.00, 12.00, 29, 84.0, 'waspada',
   410.00, 390.00, 20.00, 105.0, 'seimbang',
   'Pasokan Dau seimbang untuk kebutuhan pasar lokal Malang Barat dan Batu.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('tumpang', 'Tumpang', '65156', 'Lereng Timur', 'Desa Duwet Krajan, Blok Utara', 'Cabai Rawit',
   205.00, 250.00, 184.00, 21.00, 34, 82.0, 'waspada',
   560.00, 490.00, 70.00, 114.0, 'surplus',
   'Surplus Tumpang +70 ton mendukung pasokan harian Pasar Gadang.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('singosari', 'Singosari', '65153', 'Malang Utara', 'Desa Toyomarto, Blok Sawah', 'Bawang Merah',
   195.00, 250.00, 172.00, 23.00, 31, 78.0, 'waspada',
   315.00, 390.00, -75.00, 81.0, 'defisit',
   'Defisit Singosari -75 ton dapat ditutup dari surplus Poncokusumo dan Pujon.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('wajak', 'Wajak', '65173', 'Lereng Timur', 'Desa Patokpicis, Blok Selatan', 'Kubis Dataran Tinggi',
   201.00, 300.00, 186.00, 15.00, 28, 67.0, 'aman',
   640.00, 540.00, 100.00, 119.0, 'surplus',
   'Surplus Wajak +100 ton direkomendasikan menyuplai Turen dan Kepanjen.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('gondanglegi', 'Gondanglegi', '65174', 'Malang Selatan', 'Desa Sepanjang, Blok Timur', 'Jagung Pipilan',
   930.00, 1500.00, 840.00, 90.00, 62, 61.0, 'aman',
   2460.00, 1820.00, 640.00, 135.0, 'surplus',
   'Surplus Gondanglegi +640 ton mampu menopang kebutuhan pakan dan pangan Malang Selatan.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('kepanjen', 'Kepanjen', '65163', 'Malang Tengah', 'Desa Dilem, Blok Sawah Barat', 'Bawang Merah',
   108.00, 200.00, 96.00, 12.00, 19, 54.0, 'aman',
   270.00, 365.00, -95.00, 74.0, 'defisit',
   'Surplus Pujon 380 ton dan Ngantang 140 ton siap menutupi defisit 95 ton di Kepanjen.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('pujon', 'Pujon', '65391', 'Lereng Barat', 'Desa Pandesari, Blok A', 'Bawang Merah',
   252.00, 300.00, 210.00, 42.00, 54, 42.0, 'aman',
   1280.00, 900.00, 380.00, 142.0, 'surplus',
   'Surplus Pujon +380 ton menjadi penyangga utama kebutuhan sayur dataran tinggi Kepanjen.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('ngantang', 'Ngantang', '65392', 'Lereng Barat', 'Desa Sumberagung, Blok Bukit', 'Bawang Merah',
   95.00, 250.00, 84.00, 11.00, 22, 38.0, 'aman',
   620.00, 480.00, 140.00, 129.0, 'surplus',
   'Surplus Ngantang +140 ton melengkapi alokasi pasokan ke Kepanjen dan Malang Tengah.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('karangploso', 'Karangploso', '65152', 'Malang Utara', 'Desa Tawangargo, Blok Lereng', 'Kubis Dataran Tinggi',
   138.00, 220.00, 124.00, 14.00, 26, 63.0, 'aman',
   520.00, 450.00, 70.00, 116.0, 'surplus',
   'Surplus sayur Karangploso +70 ton menyokong wilayah Singosari.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('lawang', 'Lawang', '65211', 'Malang Utara', 'Desa Ketindan, Blok Utara', 'Tomat Rotasi',
   92.00, 160.00, 80.00, 12.00, 17, 58.0, 'aman',
   290.00, 372.00, -82.00, 78.0, 'defisit',
   'Defisit Lawang -82 ton disarankan dipasok dari surplus Pujon dan Karangploso.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('pakis', 'Pakis', '65154', 'Malang Timur', 'Desa Saptorenggo, Blok Tengah', 'Padi Sawah',
   280.00, 500.00, 252.00, 28.00, 33, 56.0, 'aman',
   980.00, 940.00, 40.00, 104.0, 'seimbang',
   'Neraca pangan Pakis berada pada kondisi seimbang (104%).', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('sumberpucung', 'Sumberpucung', '65165', 'Malang Barat Daya', 'Desa Jatiguwi, Blok Irigasi', 'Padi Sawah',
   230.00, 500.00, 210.00, 20.00, 24, 46.0, 'aman',
   890.00, 780.00, 110.00, 114.0, 'surplus',
   'Surplus padi Sumberpucung +110 ton siap serap penggilingan lokal.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('dampit', 'Dampit', '65181', 'Malang Tenggara', 'Desa Pamotan, Blok Perbukitan', 'Jagung Pipilan',
   472.00, 800.00, 430.00, 42.00, 38, 59.0, 'aman',
   1420.00, 1160.00, 260.00, 122.0, 'surplus',
   'Surplus jagung Dampit +260 ton siap menyokong koperasi ternak selatan.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('gedangan', 'Gedangan', '65178', 'Malang Selatan', 'Desa Sumberejo, Blok Selatan', 'Jagung Pipilan',
   246.00, 600.00, 222.00, 24.00, 21, 41.0, 'aman',
   760.00, 690.00, 70.00, 110.0, 'seimbang',
   'Kondisi pasokan Gedangan seimbang dengan ruang tanam masih longgar.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('donomulyo', 'Donomulyo', '65167', 'Malang Selatan', 'Desa Kedungsalam, Blok Tegalan', 'Jagung Pipilan',
   198.00, 600.00, 175.00, 23.00, 16, 33.0, 'aman',
   590.00, 560.00, 30.00, 105.0, 'seimbang',
   'Kapasitas tanam Donomulyo sangat aman (33%) untuk perluasan jagung.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('tirtoyudo', 'Tirtoyudo', '65182', 'Malang Tenggara', 'Desa Pujiharjo, Blok Selatan', 'Kentang Dataran Tinggi',
   0.00, 0.00, 0.00, 0.00, 0, 0.0, 'netral',
   0.00, 0.00, 0.00, 0.0, 'netral',
   'Data dasar wilayah sedang menunggu kalibrasi BPS dan verifikasi awal PPL.', FALSE, 'Menunggu kalibrasi BPS'),
  ('ampelgading', 'Ampelgading', '65183', 'Malang Tenggara', 'Desa Krajan, Kec. Ampelgading', 'Padi Sawah',
   180.00, 350.00, 158.00, 22.00, 18, 51.0, 'aman',
   508.00, 480.00, 28.00, 106.0, 'seimbang',
   'Neraca pangan Ampelgading seimbang (106%), pasokan lokal terjaga.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('bantur', 'Bantur', '65179', 'Malang Selatan', 'Desa Krajan, Kec. Bantur', 'Jagung Pipilan',
   310.00, 500.00, 273.00, 37.00, 31, 62.0, 'aman',
   575.00, 480.00, 95.00, 118.0, 'surplus',
   'Surplus Bantur (+95 ton) siap menyokong kecamatan berisiko defisit terdekat.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('bululawang', 'Bululawang', '65171', 'Malang Tengah', 'Desa Krajan, Kec. Bululawang', 'Padi Sawah',
   245.00, 400.00, 216.00, 29.00, 25, 61.0, 'aman',
   502.00, 480.00, 22.00, 104.0, 'seimbang',
   'Neraca pangan Bululawang seimbang (104%), pasokan lokal terjaga.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('jabung', 'Jabung', '65155', 'Lereng Timur', 'Desa Krajan, Kec. Jabung', 'Cabai Rawit',
   174.00, 220.00, 153.00, 21.00, 17, 79.0, 'waspada',
   544.00, 480.00, 64.00, 116.0, 'surplus',
   'Surplus Jabung (+64 ton) siap menyokong kecamatan berisiko defisit terdekat.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('kalipare', 'Kalipare', '65166', 'Malang Barat Daya', 'Desa Krajan, Kec. Kalipare', 'Jagung Pipilan',
   270.00, 520.00, 238.00, 32.00, 27, 52.0, 'aman',
   498.00, 480.00, 18.00, 103.0, 'seimbang',
   'Neraca pangan Kalipare seimbang (103%), pasokan lokal terjaga.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('kasembon', 'Kasembon', '65393', 'Lereng Barat', 'Desa Krajan, Kec. Kasembon', 'Kubis Dataran Tinggi',
   96.00, 200.00, 84.00, 12.00, 12, 48.0, 'aman',
   564.00, 480.00, 84.00, 121.0, 'surplus',
   'Surplus Kasembon (+84 ton) siap menyokong kecamatan berisiko defisit terdekat.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('kromengan', 'Kromengan', '65169', 'Malang Barat Daya', 'Desa Krajan, Kec. Kromengan', 'Padi Sawah',
   164.00, 300.00, 144.00, 20.00, 16, 55.0, 'aman',
   516.00, 480.00, 36.00, 108.0, 'seimbang',
   'Neraca pangan Kromengan seimbang (108%), pasokan lokal terjaga.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('ngajum', 'Ngajum', '65164', 'Lereng Kawi', 'Desa Krajan, Kec. Ngajum', 'Tomat Rotasi',
   132.00, 240.00, 116.00, 16.00, 13, 55.0, 'aman',
   514.00, 480.00, 34.00, 109.0, 'seimbang',
   'Neraca pangan Ngajum seimbang (109%), pasokan lokal terjaga.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('pagak', 'Pagak', '65168', 'Malang Selatan', 'Desa Krajan, Kec. Pagak', 'Jagung Pipilan',
   220.00, 460.00, 194.00, 26.00, 22, 48.0, 'aman',
   492.00, 480.00, 12.00, 102.0, 'seimbang',
   'Neraca pangan Pagak seimbang (102%), pasokan lokal terjaga.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('pagelaran', 'Pagelaran', '65177', 'Malang Selatan', 'Desa Krajan, Kec. Pagelaran', 'Padi Sawah',
   290.00, 480.00, 255.00, 35.00, 29, 60.0, 'aman',
   568.00, 480.00, 88.00, 117.0, 'surplus',
   'Surplus Pagelaran (+88 ton) siap menyokong kecamatan berisiko defisit terdekat.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('pakisaji', 'Pakisaji', '65162', 'Malang Tengah', 'Desa Krajan, Kec. Pakisaji', 'Bawang Merah',
   142.00, 220.00, 125.00, 17.00, 14, 65.0, 'aman',
   438.00, 480.00, -42.00, 86.0, 'defisit',
   'Defisit Pakisaji (-42 ton) disarankan disokong dari surplus Gondanglegi dan Pujon.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('sumbermanjing-wetan', 'Sumbermanjing Wetan', '65176', 'Malang Selatan', 'Desa Krajan, Kec. Sumbermanjing Wetan', 'Jagung Pipilan',
   390.00, 700.00, 343.00, 47.00, 39, 56.0, 'aman',
   592.00, 480.00, 112.00, 115.0, 'surplus',
   'Surplus Sumbermanjing Wetan (+112 ton) siap menyokong kecamatan berisiko defisit terdekat.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('tajinan', 'Tajinan', '65172', 'Malang Tengah', 'Desa Krajan, Kec. Tajinan', 'Padi Sawah',
   215.00, 340.00, 189.00, 26.00, 22, 63.0, 'aman',
   510.00, 480.00, 30.00, 107.0, 'seimbang',
   'Neraca pangan Tajinan seimbang (107%), pasokan lokal terjaga.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('turen', 'Turen', '65175', 'Malang Tenggara', 'Desa Krajan, Kec. Turen', 'Jagung Pipilan',
   420.00, 650.00, 370.00, 50.00, 42, 65.0, 'aman',
   610.00, 480.00, 130.00, 120.0, 'surplus',
   'Surplus Turen (+130 ton) siap menyokong kecamatan berisiko defisit terdekat.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('wagir', 'Wagir', '65158', 'Lereng Kawi', 'Desa Krajan, Kec. Wagir', 'Tomat Rotasi',
   156.00, 260.00, 137.00, 19.00, 16, 60.0, 'aman',
   498.00, 480.00, 18.00, 104.0, 'seimbang',
   'Neraca pangan Wagir seimbang (104%), pasokan lokal terjaga.', TRUE, '22 Des 2026 pukul 08.00 WIB'),
  ('wonosari', 'Wonosari', '65164', 'Lereng Kawi', 'Desa Krajan, Kec. Wonosari', 'Kubis Dataran Tinggi',
   118.00, 230.00, 104.00, 14.00, 12, 51.0, 'aman',
   532.00, 480.00, 52.00, 113.0, 'surplus',
   'Surplus Wonosari (+52 ton) siap menyokong kecamatan berisiko defisit terdekat.', TRUE, '22 Des 2026 pukul 08.00 WIB')
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  kode_pos = EXCLUDED.kode_pos,
  klaster = EXCLUDED.klaster,
  komoditas_utama = EXCLUDED.komoditas_utama,
  luas_aktif_ha = EXCLUDED.luas_aktif_ha,
  kuota_aman_ha = EXCLUDED.kuota_aman_ha,
  terverifikasi_ha = EXCLUDED.terverifikasi_ha,
  menunggu_verifikasi_ha = EXCLUDED.menunggu_verifikasi_ha,
  jumlah_rencana_aktif = EXCLUDED.jumlah_rencana_aktif,
  rasio_kuota_persen = EXCLUDED.rasio_kuota_persen,
  status_zona = EXCLUDED.status_zona,
  produksi_ton = EXCLUDED.produksi_ton,
  kebutuhan_ton = EXCLUDED.kebutuhan_ton,
  selisih_neraca_ton = EXCLUDED.selisih_neraca_ton,
  rasio_neraca_persen = EXCLUDED.rasio_neraca_persen,
  status_neraca = EXCLUDED.status_neraca,
  saran_distribusi = EXCLUDED.saran_distribusi,
  has_data_dasar = EXCLUDED.has_data_dasar,
  diperbarui_label = EXCLUDED.diperbarui_label;

-- ----------------------------------------------------------------------------
-- 2. 7 KOMODITAS UTAMA KABUPATEN MALANG
-- ----------------------------------------------------------------------------
INSERT INTO komoditas (
  id, nama, kategori, siklus_panen_hari, ketinggian_mdpl,
  harga_acuan_per_kg, estimasi_ton_per_ha, gambar_url, deskripsi
) VALUES
  ('cabai-rawit', 'Cabai Rawit', 'Hortikultura', 90, '500–1.200 mdpl', 38500, 8.50,
   '/images/komoditas-cabai-rawit.jpg', 'Komoditas hortikultura bernilai tinggi dengan fluktuasi pasokan sensitif.'),
  ('bawang-merah', 'Bawang Merah', 'Hortikultura', 65, '400–1.000 mdpl', 26400, 10.20,
   '/images/komoditas-bawang-merah.jpg', 'Varietas Bauji dan Tajuk adaptif lereng Pujon, Dau, dan Ngantang.'),
  ('kubis-dataran-tinggi', 'Kubis Dataran Tinggi', 'Sayuran Dataran Tinggi', 75, '900–1.500 mdpl', 13094, 24.00,
   '/images/komoditas-kubis-kentang.jpg', 'Komoditas rotasi ideal setelah Solanaceae dengan siklus panen cepat.'),
  ('kentang-dataran-tinggi', 'Kentang Dataran Tinggi', 'Sayuran Dataran Tinggi', 100, '1.000–1.600 mdpl', 16873, 18.50,
   '/images/komoditas-kentang.jpg', 'Kentang Granola Grade A & B untuk pasar grosir dan olahan UMKM Malang Raya.'),
  ('tomat-rotasi', 'Tomat Rotasi', 'Hortikultura', 80, '500–1.300 mdpl', 13993, 22.00,
   '/images/galeri-dau.jpg', 'Tomat rotasi untuk menjaga keseimbangan unsur hara dan serapan pasar segar.'),
  ('jagung-pipilan', 'Jagung Pipilan', 'Tanaman Pangan', 105, '300–650 mdpl', 5400, 6.80,
   '/images/komoditas-jagung-teras.jpg', 'Komoditas andalan Malang Selatan seperti Gondanglegi, Dampit, dan Turen.'),
  ('padi-sawah', 'Padi Sawah', 'Tanaman Pangan', 110, '200–700 mdpl', 6500, 6.40,
   '/images/komoditas-padi.jpg', 'Padi sawah irigasi teknis MT1–MT3 di Pakis, Sumberpucung, dan Kepanjen.')
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  kategori = EXCLUDED.kategori,
  siklus_panen_hari = EXCLUDED.siklus_panen_hari,
  ketinggian_mdpl = EXCLUDED.ketinggian_mdpl,
  harga_acuan_per_kg = EXCLUDED.harga_acuan_per_kg,
  estimasi_ton_per_ha = EXCLUDED.estimasi_ton_per_ha,
  gambar_url = EXCLUDED.gambar_url,
  deskripsi = EXCLUDED.deskripsi;

-- ----------------------------------------------------------------------------
-- 3. KUOTA KOMODITAS TERKALIBRASI (Sesuai Desain Final Tanaruva_UI)
--    - Pujon Cabai Rawit: 142,35 / 150 ha (94,9% Waspada) -> +0,35 ha = 95,1% Zona Merah
--    - Pujon Kubis: 84,00 / 200 ha (42,0% Aman)
--    - Pujon Bawang Merah: 252,00 / 300 ha (84,0% Waspada)
--    - Poncokusumo Cabai Rawit: 364,00 / 350 ha (104,0% Penuh)
-- ----------------------------------------------------------------------------
INSERT INTO kuota_komoditas (
  id, kecamatan_id, komoditas_id, luas_aktif_ha, batas_aman_ha,
  luas_terverifikasi_ha, luas_menunggu_verifikasi_ha,
  status_zona, status_neraca, permintaan_mitra_ton, periode
) VALUES
  ('pujon-cabai-rawit', 'pujon', 'cabai-rawit', 142.35, 150.00, 128.10, 14.25, 'waspada', 'seimbang', 18.00, 'Desember 2026'),
  ('pujon-kubis', 'pujon', 'kubis-dataran-tinggi', 84.00, 200.00, 76.00, 8.00, 'aman', 'surplus', 42.00, 'Desember 2026'),
  ('pujon-bawang-merah', 'pujon', 'bawang-merah', 252.00, 300.00, 210.00, 42.00, 'waspada', 'surplus', 28.00, 'Desember 2026'),
  ('pujon-kentang', 'pujon', 'kentang-dataran-tinggi', 112.00, 200.00, 102.00, 10.00, 'aman', 'surplus', 35.00, 'Desember 2026'),
  ('poncokusumo-cabai-rawit', 'poncokusumo', 'cabai-rawit', 364.00, 350.00, 312.00, 52.00, 'penuh', 'surplus', 12.00, 'Desember 2026'),
  ('poncokusumo-kubis', 'poncokusumo', 'kubis-dataran-tinggi', 92.40, 220.00, 84.00, 8.40, 'aman', 'seimbang', 32.00, 'Desember 2026'),
  ('dau-tomat', 'dau', 'tomat-rotasi', 120.00, 250.00, 108.00, 12.00, 'aman', 'seimbang', 35.00, 'Desember 2026'),
  ('dau-kubis', 'dau', 'kubis-dataran-tinggi', 82.80, 180.00, 74.00, 8.80, 'aman', 'surplus', 24.00, 'Desember 2026'),
  ('tumpang-cabai-rawit', 'tumpang', 'cabai-rawit', 205.00, 250.00, 184.00, 21.00, 'waspada', 'surplus', 20.00, 'Desember 2026'),
  ('singosari-bawang-merah', 'singosari', 'bawang-merah', 195.00, 250.00, 172.00, 23.00, 'waspada', 'defisit', 36.00, 'Desember 2026'),
  ('wajak-kubis', 'wajak', 'kubis-dataran-tinggi', 201.00, 300.00, 186.00, 15.00, 'aman', 'surplus', 30.00, 'Desember 2026'),
  ('gondanglegi-jagung', 'gondanglegi', 'jagung-pipilan', 930.00, 1500.00, 840.00, 90.00, 'aman', 'surplus', 140.00, 'Desember 2026'),
  ('kepanjen-bawang-merah', 'kepanjen', 'bawang-merah', 108.00, 200.00, 96.00, 12.00, 'aman', 'defisit', 95.00, 'Desember 2026'),
  ('lawang-kentang', 'lawang', 'kentang-dataran-tinggi', 78.00, 160.00, 70.00, 8.00, 'aman', 'defisit', 29.00, 'Desember 2026'),
  ('tirtoyudo-kentang', 'tirtoyudo', 'kentang-dataran-tinggi', 0.00, 0.00, 0.00, 0.00, 'netral', 'netral', 0.00, 'Desember 2026')
ON CONFLICT (id) DO UPDATE SET
  luas_aktif_ha = EXCLUDED.luas_aktif_ha,
  batas_aman_ha = EXCLUDED.batas_aman_ha,
  luas_terverifikasi_ha = EXCLUDED.luas_terverifikasi_ha,
  luas_menunggu_verifikasi_ha = EXCLUDED.luas_menunggu_verifikasi_ha,
  status_zona = EXCLUDED.status_zona,
  status_neraca = EXCLUDED.status_neraca,
  permintaan_mitra_ton = EXCLUDED.permintaan_mitra_ton;

-- ----------------------------------------------------------------------------
-- 4. USERS DEMO (Petani, Mitra Serap, Pemantau DTPHP + Petani Sekunder untuk Uji ABAC)
--    Password hash diperbarui ke bcrypt('Tanaruva123!') oleh scripts/db-seed.ts
-- ----------------------------------------------------------------------------
INSERT INTO users (
  id, nama_lengkap, inisial, email, password_hash, auth_provider, role,
  organisasi, kecamatan_id, wilayah, whatsapp, kode_instansi,
  status_verifikasi, onboarding_selesai, is_active
) VALUES
  ('11111111-1111-4111-8111-111111111101', 'Pak Slamet Widodo', 'PS', 'pak.slamet@pujon.id',
   '$2b$10$placeholderhashwillbereplacedbyseedscript000000000000000', 'local', 'petani',
   'Gapoktan Tani Maju, Pujon', 'pujon', 'Kec. Pujon, Kab. Malang', '+62 813-3300-1122', NULL,
   'Terverifikasi', TRUE, TRUE),
  ('22222222-2222-4222-8222-222222222202', 'CV Pangan Sejahtera', 'CV', 'pengadaan@pangansejahtera.id',
   '$2b$10$placeholderhashwillbereplacedbyseedscript000000000000000', 'local', 'mitra_serap',
   'Grosir & Pengolahan', 'kepanjen', '4 Kecamatan Malang', '+62 811-2233-4455', NULL,
   'Terverifikasi', TRUE, TRUE),
  ('33333333-3333-4333-8333-333333333303', 'DTPHP Kabupaten Malang', 'DT', 'pemantau@dtphp.malangkab.go.id',
   '$2b$10$placeholderhashwillbereplacedbyseedscript000000000000000', 'local', 'pemantau',
   'Bidang Ketahanan Pangan · DTPHP', 'kepanjen', '33 Kecamatan Malang', '+62 812-3456-7890', 'MLG-DTPHP-2026-8841',
   'Terverifikasi', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111104', 'Budi Santoso', 'BS', 'budi.santoso@dau.id',
   '$2b$10$placeholderhashwillbereplacedbyseedscript000000000000000', 'local', 'petani',
   'Kelompok Tani Subur, Dau', 'dau', 'Kec. Dau, Kab. Malang', '+62 815-4411-9988', NULL,
   'Terverifikasi', TRUE, TRUE)
ON CONFLICT (id) DO UPDATE SET
  nama_lengkap = EXCLUDED.nama_lengkap,
  inisial = EXCLUDED.inisial,
  email = EXCLUDED.email,
  role = EXCLUDED.role,
  organisasi = EXCLUDED.organisasi,
  kecamatan_id = EXCLUDED.kecamatan_id,
  wilayah = EXCLUDED.wilayah,
  whatsapp = EXCLUDED.whatsapp,
  kode_instansi = EXCLUDED.kode_instansi,
  status_verifikasi = EXCLUDED.status_verifikasi,
  onboarding_selesai = EXCLUDED.onboarding_selesai;

-- ----------------------------------------------------------------------------
-- 5. LAHAN PETANI (Pak Slamet total 1,40 ha + 1 petak petani lain di Dau)
-- ----------------------------------------------------------------------------
INSERT INTO lahan (
  id, user_id, kecamatan_id, nama_petak, desa_blok, luas_ha,
  komoditas_aktif, latitude, longitude, status_verifikasi, catatan_ppl, verified_by, verified_at
) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01', '11111111-1111-4111-8111-111111111101', 'pujon',
   'Lahan Blok A Pandesari', 'Desa Pandesari, Blok A', 0.85, 'Kentang Dataran Tinggi',
   -7.844210, 112.467820, 'terverifikasi', 'Koordinat dan batas petak sesuai survei PPL Pujon.',
   '33333333-3333-4333-8333-333333333303', '2026-12-10T03:00:00Z'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02', '11111111-1111-4111-8111-111111111101', 'pujon',
   'Lereng Timur Ngroto', 'Desa Ngroto, Lereng Timur', 0.55, 'Bawang Merah',
   -7.851090, 112.481200, 'menunggu', NULL, NULL, NULL),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa03', '11111111-1111-4111-8111-111111111104', 'dau',
   'Kebun Lereng Petungsewu', 'Desa Petungsewu, Blok B', 0.90, 'Tomat Rotasi',
   -7.924100, 112.566400, 'terverifikasi', 'Terverifikasi lapangan oleh PPL Kecamatan Dau.',
   '33333333-3333-4333-8333-333333333303', '2026-12-14T02:30:00Z')
ON CONFLICT (id) DO UPDATE SET
  nama_petak = EXCLUDED.nama_petak,
  luas_ha = EXCLUDED.luas_ha,
  komoditas_aktif = EXCLUDED.komoditas_aktif,
  status_verifikasi = EXCLUDED.status_verifikasi;

-- ----------------------------------------------------------------------------
-- 6. RENCANA TANAM
-- ----------------------------------------------------------------------------
INSERT INTO rencana_tanam (
  id, user_id, lahan_id, kecamatan_id, komoditas_id, kuota_komoditas_id,
  luas_tanam_ha, tanggal_tanam, estimasi_panen_tanggal, estimasi_hasil_ton,
  status, status_verifikasi, catatan_ppl, verified_by, verified_at
) VALUES
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01', '11111111-1111-4111-8111-111111111101',
   'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01', 'pujon', 'kentang-dataran-tinggi', 'pujon-kentang',
   0.50, '2026-11-10', '2027-02-18', 9.25,
   'aktif', 'terverifikasi', 'Sesuai jadwal rotasi lahan Blok A Pandesari.',
   '33333333-3333-4333-8333-333333333303', '2026-11-12T04:00:00Z'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb02', '11111111-1111-4111-8111-111111111101',
   'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02', 'pujon', 'bawang-merah', 'pujon-bawang-merah',
   0.35, '2026-12-28', '2027-03-03', 3.57,
   'terjadwal', 'menunggu', NULL, NULL, NULL),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb03', '11111111-1111-4111-8111-111111111104',
   'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa03', 'dau', 'tomat-rotasi', 'dau-tomat',
   0.60, '2026-12-01', '2027-02-20', 13.20,
   'aktif', 'menunggu', NULL, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  luas_tanam_ha = EXCLUDED.luas_tanam_ha,
  status = EXCLUDED.status,
  status_verifikasi = EXCLUDED.status_verifikasi;

-- ----------------------------------------------------------------------------
-- 7. PANEN (Penawaran Hasil Panen Petani)
-- ----------------------------------------------------------------------------
INSERT INTO panen (
  id, user_id, rencana_tanam_id, kecamatan_id, komoditas_id, grade,
  estimasi_stok_ton, volume_ton, volume_terserap_ton, harga_per_kg,
  tanggal_panen, status, catatan
) VALUES
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc01', '11111111-1111-4111-8111-111111111101',
   'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01', 'pujon', 'kentang-dataran-tinggi', 'A',
   6.00, 5.00, 1.50, 16500, '2027-02-18', 'sebagian_terserap',
   'Kentang Granola Grade A sortasi kebun, siap angkut pagi hari di Pandesari.'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc02', '11111111-1111-4111-8111-111111111101',
   NULL, 'pujon', 'kubis-dataran-tinggi', 'A',
   16.00, 14.00, 0.00, 13094, '2027-02-25', 'tersedia',
   'Kubis krop padat Gapoktan Tani Maju Pujon (Zona Hijau).'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc03', '11111111-1111-4111-8111-111111111104',
   'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb03', 'dau', 'tomat-rotasi', 'A',
   5.50, 4.80, 0.00, 13993, '2027-01-28', 'tersedia',
   'Tomat rotasi segar lereng Dau, siap kirim keranjang berventilasi.'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc04', '11111111-1111-4111-8111-111111111104',
   NULL, 'dau', 'bawang-merah', 'A',
   2.50, 2.20, 0.00, 26400, '2027-01-20', 'tersedia',
   'Bawang merah varietas Bauji kering askip.')
ON CONFLICT (id) DO UPDATE SET
  volume_ton = EXCLUDED.volume_ton,
  volume_terserap_ton = EXCLUDED.volume_terserap_ton,
  harga_per_kg = EXCLUDED.harga_per_kg,
  status = EXCLUDED.status;

-- ----------------------------------------------------------------------------
-- 8. PROYEKSI PANEN BULANAN (Pak Slamet 2026: Total tepat 74,8 ton, Okt 11,2 ton +18,4%)
-- ----------------------------------------------------------------------------
INSERT INTO proyeksi_panen_bulanan (
  user_id, tahun, bulan_index, bulan_label, proyeksi_ton, realisasi_ton, delta_yoy_persen, is_forecast
) VALUES
  ('11111111-1111-4111-8111-111111111101', 2026, 1, 'Jan', 3.20, 3.20, 6.20, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 2, 'Feb', 4.00, 4.00, 8.10, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 3, 'Mar', 4.80, 4.80, 9.50, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 4, 'Apr', 4.40, 4.40, 5.40, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 5, 'Mei', 5.40, 5.40, 11.20, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 6, 'Jun', 6.20, 6.20, 12.80, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 7, 'Jul', 5.80, 5.80, 10.10, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 8, 'Agu', 6.60, 6.60, 13.50, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 9, 'Sep', 6.00, 6.00, 11.00, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 10, 'Okt', 11.20, 11.20, 18.40, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2026, 11, 'Nov', 7.60, NULL, 14.20, TRUE),
  ('11111111-1111-4111-8111-111111111101', 2026, 12, 'Des', 9.60, NULL, 19.10, TRUE),
  ('11111111-1111-4111-8111-111111111101', 2025, 1, 'Jan', 3.58, 3.58, 2.00, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 2, 'Feb', 4.25, 4.25, 3.10, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 3, 'Mar', 4.93, 4.93, 4.20, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 4, 'Apr', 4.65, 4.65, 1.80, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 5, 'Mei', 5.49, 5.49, 5.00, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 6, 'Jun', 6.12, 6.12, 6.40, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 7, 'Jul', 5.81, 5.81, 4.90, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 8, 'Agu', 6.43, 6.43, 7.10, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 9, 'Sep', 6.13, 6.13, 5.20, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 10, 'Okt', 9.46, 9.46, 8.80, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 11, 'Nov', 8.41, 8.41, 6.50, FALSE),
  ('11111111-1111-4111-8111-111111111101', 2025, 12, 'Des', 9.91, 9.91, 7.90, FALSE)
ON CONFLICT (user_id, tahun, bulan_index) DO UPDATE SET
  proyeksi_ton = EXCLUDED.proyeksi_ton,
  realisasi_ton = EXCLUDED.realisasi_ton,
  delta_yoy_persen = EXCLUDED.delta_yoy_persen,
  is_forecast = EXCLUDED.is_forecast;

-- ----------------------------------------------------------------------------
-- 9. KEBUTUHAN SERAP (Mitra Serap: CV Pangan Sejahtera — total 77 ton)
-- ----------------------------------------------------------------------------
INSERT INTO kebutuhan_serap (
  id, mitra_id, komoditas_id, kecamatan_prioritas_id, wilayah_prioritas,
  grade, volume_ton, harga_target_per_kg, periode_kirim, status, catatan
) VALUES
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd01', '22222222-2222-4222-8222-222222222202',
   'kubis-dataran-tinggi', 'pujon', 'Pujon & Ngantang', 'A', 42.00, 13200,
   'Januari – Februari 2027', 'aktif', 'Pengambilan rutin 2x seminggu di gudang koperasi Pujon.'),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd02', '22222222-2222-4222-8222-222222222202',
   'kentang-dataran-tinggi', 'pujon', 'Pujon & Lawang', 'A', 25.00, 16800,
   'Februari 2027', 'aktif', 'Ukuran seragam untuk jaringan ritel & hotel Malang Raya.'),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd03', '22222222-2222-4222-8222-222222222202',
   'bawang-merah', 'dau', 'Dau & Kepanjen', 'Campur', 10.00, 26500,
   'Januari 2027', 'aktif', 'Kering askip bersih untuk pasokan Pasar Induk Gadang.')
ON CONFLICT (id) DO UPDATE SET
  volume_ton = EXCLUDED.volume_ton,
  harga_target_per_kg = EXCLUDED.harga_target_per_kg,
  status = EXCLUDED.status;

-- ----------------------------------------------------------------------------
-- 10. PENAWARAN MITRA (Kesepakatan Aktif Diterima & Tawaran Baru)
-- ----------------------------------------------------------------------------
INSERT INTO penawaran_mitra (
  id, panen_id, mitra_id, petani_id, volume_tawaran_ton, harga_tawaran_per_kg,
  catatan_pengiriman, status
) VALUES
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee01', 'cccccccc-cccc-4ccc-8ccc-cccccccccc01',
   '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101',
   1.50, 16500, 'Jemput truk pendingin pukul 06.30 WIB di Blok A Pandesari.', 'diterima'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee02', 'cccccccc-cccc-4ccc-8ccc-cccccccccc01',
   '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101',
   2.50, 16500, 'Tawaran tambahan gelombang kedua Kentang Grade A.', 'menunggu')
ON CONFLICT (id) DO UPDATE SET
  volume_tawaran_ton = EXCLUDED.volume_tawaran_ton,
  harga_tawaran_per_kg = EXCLUDED.harga_tawaran_per_kg,
  status = EXCLUDED.status;

-- ----------------------------------------------------------------------------
-- 11. PUSTAKA TANI (6 Panduan Resmi Web)
-- ----------------------------------------------------------------------------
INSERT INTO pustaka_tani (
  id, slug, judul, ringkasan, kategori, komoditas_id, komoditas_nama,
  badge_label, waktu_baca, siklus_panen, ketinggian, kuota_referensi,
  harga_acuan, lokasi_foto, gambar_url, peta_query, bagian_json, status, author_id
) VALUES
  ('ffffffff-ffff-4fff-8fff-ffffffffff01', 'rotasi-kubis',
   'Rotasi Kubis Dataran Tinggi Pujon & Poncokusumo',
   'Atur bedengan, jarak tanam, dan jadwal panen 75 hari untuk memutus hama.',
   'Budidaya', 'kubis-dataran-tinggi', 'Kubis Dataran Tinggi',
   'BUDIDAYA KUBIS', '5 menit baca', '75 hari', '900–1.500 mdpl', 'Zona Hijau 42%',
   'Rp13.094/kg', 'Lahan Kubis, Kec. Pujon, 1.150 mdpl', '/images/komoditas-kubis-kentang.jpg',
   '?kecamatan=pujon&komoditas=Kubis+Dataran+Tinggi',
   '[
     {"judul":"1. Mengapa Rotasi Kubis Setelah Cabai Rawit?","paragraf":"Penanaman cabai rawit berulang memicu penumpukan hama thrips dan layu bakteri, sekaligus menaikkan risiko kelebihan pasokan saat panen serentak. Kubis dari famili Brassicaceae memutus rantai hama Solanaceae dengan siklus panen cepat sekitar 75 hari."},
     {"judul":"2. Persiapan Bedengan, Jarak Tanam & Pemupukan Berimbang","langkah":["Buat bedengan tinggi 30 cm dengan saluran air lancar menghadapi hujan Pujon.","Berikan pupuk kandang matang 15 ton/ha dan kapur dolomit bila pH tanah rendah.","Gunakan jarak tanam 50 x 60 cm dan pupuk susulan pada hari ke-21 dan ke-42."]},
     {"judul":"3. Pascapanen & Sortasi Grade A / Grade B","paragraf":"Panen krop padat dengan menyisakan 2–3 helai daun pelindung. Pisahkan krop seragam Grade A untuk grosir dan krop ukuran kecil Grade B untuk katering serta olahan UMKM agar menekan susut hasil panen."}
   ]'::jsonb, 'terbit', '33333333-3333-4333-8333-333333333303'),
  ('ffffffff-ffff-4fff-8fff-ffffffffff02', 'bibit-bawang-merah-tahan-hujan',
   'Memilih Umbi Bibit Bawang Merah Tahan Hujan',
   'Pilih varietas Bauji & Tajuk serta seleksi bibit sebelum musim hujan.',
   'Pemilihan Bibit', 'bawang-merah', 'Bawang Merah',
   'BIBIT BAWANG MERAH', '4 menit baca', '65 hari', '400–1.000 mdpl', 'Zona Kuning 84%',
   'Rp26.400/kg', 'Seleksi Bibit Bawang Merah, Kec. Dau', '/images/komoditas-bawang-merah.jpg',
   '?kecamatan=pujon&komoditas=Bawang+Merah',
   '[
     {"judul":"1. Kriteria Varietas Adaptif Musim Hujan Malang","paragraf":"Varietas Bauji dan Tajuk dikenal memiliki ketahanan lebih baik terhadap percikan hujan serta risiko embun tepung. Pastikan umbi bibit berasal dari panen berumur minimal 70 hari dengan masa simpan 2–3 bulan."},
     {"judul":"2. Pemeriksaan Fisik Umbi Sebelum Tanam","langkah":["Pilih umbi padat, kulit mengilap, tidak keriput, dan bebas bercak busuk pangkal.","Potong ujung umbi sekitar 1/4 bagian hanya jika tunas belum muncul merata.","Taburkan fungisida hayati Trichoderma tipis-tipis untuk perlindungan awal di bedengan."]}
   ]'::jsonb, 'terbit', '33333333-3333-4333-8333-333333333303'),
  ('ffffffff-ffff-4fff-8fff-ffffffffff03', 'sortasi-grade-cabai-rawit',
   'Sortasi Grade A & Grade B untuk Tekan Susut Hasil Panen',
   'Pisahkan Grade A untuk pasar ritel dan Grade B untuk UMKM olahan.',
   'Pascapanen', 'cabai-rawit', 'Cabai Rawit',
   'PASCAPANEN CABAI', '6 menit baca', '90 hari', '500–1.200 mdpl', 'Zona Merah 104%',
   'Rp38.500/kg', 'Sortasi Cabai Rawit, Kec. Poncokusumo', '/images/komoditas-cabai-rawit.jpg',
   '?kecamatan=poncokusumo&komoditas=Cabai+Rawit',
   '[
     {"judul":"1. Waktu Petik Terbaik untuk Daya Simpan Lebih Lama","paragraf":"Petik cabai pada pagi hari setelah embun kering (sekitar pukul 07.30–10.00 WIB) bersama tangkainya agar buah tidak cepat layu atau membusuk di dalam keranjang angkut."},
     {"judul":"2. Pembagian Mutu untuk Menjaga Harga Jual","langkah":["Grade A: warna merah cerah merata 85–95%, panjang seragam, kulit mulus.","Grade B: ukuran sedikit bervariasi namun tetap segar untuk mitra UMKM olahan.","Pisahkan buah berlubang agar tidak menularkan busuk antraknosa."]}
   ]'::jsonb, 'terbit', '33333333-3333-4333-8333-333333333303'),
  ('ffffffff-ffff-4fff-8fff-ffffffffff04', 'pemupukan-berimbang-padi',
   'Pemupukan Berimbang Padi MT1–MT3 Kab. Malang',
   'Dosis pupuk organik dan NPK dari fase anakan hingga pengisian bulir.',
   'Pemupukan', 'padi-sawah', 'Padi Sawah',
   'PEMUPUKAN PADI', '4 menit baca', '110 hari', '200–700 mdpl', 'Zona Hijau 56%',
   'Rp6.500/kg GKP', 'Sawah Irigasi, Kec. Sumberpucung', '/images/komoditas-padi.jpg',
   '?kecamatan=sumberpucung&komoditas=Padi+Sawah',
   '[
     {"judul":"1. Uji Warna Daun dan Takaran Dasar","paragraf":"Pemupukan berimbang membantu mencegah tanaman rebah dan menghemat biaya produksi hingga 15%. Gunakan Bagan Warna Daun (BWD) sebelum memberi nitrogen susulan."},
     {"judul":"2. Jadwal Pemberian Pupuk Tiga Tahap","langkah":["Umur 7–10 HST: berikan 100% pupuk organik dasar serta 50% dosis NPK majemuk.","Umur 25–30 HST: berikan susulan Urea sesuai pembacaan BWD.","Umur 45–50 HST: lengkapi sisa NPK dan kalium untuk pengisian bulir bernas."]}
   ]'::jsonb, 'terbit', '33333333-3333-4333-8333-333333333303'),
  ('ffffffff-ffff-4fff-8fff-ffffffffff05', 'pengeringan-penyimpanan-jagung',
   'Pengeringan & Penyimpanan Jagung Kadar Air 14%',
   'Mencegah jamur aflatoksin pada stok surplus jagung pipilan di Gondanglegi dan Turen.',
   'Penyimpanan', 'jagung-pipilan', 'Jagung Pipilan',
   'PENYIMPANAN JAGUNG', '5 menit baca', '105 hari', '300–650 mdpl', 'Zona Hijau 61%',
   'Rp5.400/kg', 'Sentra Jagung, Kec. Gondanglegi', '/images/komoditas-jagung-teras.jpg',
   '?kecamatan=gondanglegi&komoditas=Jagung+Pipilan',
   '[
     {"judul":"1. Menurunkan Kadar Air Secara Bertahap","paragraf":"Jagung pipilan di atas kadar air 16% rentan ditumbuhi jamur Aspergillus. Jemur di atas terpal bersih setebal 5–7 cm dan balik setiap 2 jam hingga kadar air mencapai 14%."},
     {"judul":"2. Tata Ruang Gudang Kering","langkah":["Susun karung di atas palet kayu setinggi minimal 15 cm dari lantai semen.","Beri jarak minimal 50 cm antara tumpukan karung dan dinding gudang.","Periksa suhu karung dan tanda serangga bubuk setiap 7 hari sekali."]}
   ]'::jsonb, 'terbit', '33333333-3333-4333-8333-333333333303'),
  ('ffffffff-ffff-4fff-8fff-ffffffffff06', 'nilai-tambah-kentang-grade-b',
   'Nilai Tambah Kentang Grade B untuk Mitra Olahan',
   'Standar cuci, sortir ukuran, dan pasokan kentang untuk UMKM keripik.',
   'Pengolahan Hasil', 'kentang-dataran-tinggi', 'Kentang Dataran Tinggi',
   'OLAHAN KENTANG', '5 menit baca', '100 hari', '1.000–1.600 mdpl', 'Zona Hijau 56%',
   'Rp16.873/kg', 'Panen Kentang Granola, Kec. Pujon', '/images/pustaka-sortasi.jpg',
   '?kecamatan=pujon&komoditas=Kentang+Dataran+Tinggi',
   '[
     {"judul":"1. Peluang Serapan UMKM Malang Raya","paragraf":"Kentang berukuran sedang atau memiliki sedikit goresan kulit saat panen tetap bernilai tinggi bagi pengolah keripik dan perkedel beku di Malang Raya asalkan disortir bersih sejak di kebun."},
     {"judul":"2. Standar Pembersihan dan Pengemasan","langkah":["Angin-anginkan umbi di tempat teduh selama 24 jam agar kulit mengeras.","Pisahkan umbi yang menghijau karena paparan matahari langsung.","Catat estimasi volume Grade B terpisah di fitur Kelola Panen agar mitra olahan bisa menawar langsung."]}
   ]'::jsonb, 'terbit', '33333333-3333-4333-8333-333333333303')
ON CONFLICT (slug) DO UPDATE SET
  judul = EXCLUDED.judul,
  ringkasan = EXCLUDED.ringkasan,
  kategori = EXCLUDED.kategori,
  bagian_json = EXCLUDED.bagian_json,
  status = EXCLUDED.status;

-- ----------------------------------------------------------------------------
-- 12. SARAN PENYALURAN SURPLUS ANTARWILAYAH (Dasbor Pemantau)
-- ----------------------------------------------------------------------------
INSERT INTO saran_penyaluran (
  id, komoditas_id, kecamatan_asal_id, kecamatan_tujuan_id,
  surplus_asal_ton, defisit_tujuan_ton, saran_alokasi_ton, jarak_km,
  prioritas, status, catatan_arahan
) VALUES
  ('99999999-9999-4999-8999-999999999901', 'bawang-merah', 'pujon', 'kepanjen',
   380.00, -95.00, 95.00, 34, 'prioritas_defisit', 'usulan',
   'Prioritas alokasi bawang merah dari surplus Pujon ke Pasar Kepanjen.'),
  ('99999999-9999-4999-8999-999999999902', 'cabai-rawit', 'poncokusumo', 'singosari',
   215.00, -75.00, 45.00, 28, 'sedang', 'usulan',
   'Arahkan kelebihan pasokan cabai rawit Poncokusumo ke wilayah Singosari.'),
  ('99999999-9999-4999-8999-999999999903', 'tomat-rotasi', 'pujon', 'lawang',
   160.00, -82.00, 55.00, 31, 'sedang', 'dicatat',
   'Saran kebijakan penyaluran tomat segar ke pasar utara Lawang.')
ON CONFLICT (id) DO UPDATE SET
  saran_alokasi_ton = EXCLUDED.saran_alokasi_ton,
  prioritas = EXCLUDED.prioritas,
  status = EXCLUDED.status;

-- ----------------------------------------------------------------------------
-- 13. KODE INSTANSI PEMANTAU RESMI (DTPHP & PPL Kabupaten Malang)
-- ----------------------------------------------------------------------------
INSERT INTO kode_instansi_pemantau (kode, instansi, kuota_maks, terpakai, is_active) VALUES
  ('MLG-DTPHP-2026-8841', 'DTPHP Kabupaten Malang — Bidang Ketahanan Pangan', 20, 1, TRUE),
  ('MLG-DTPHP-2026-8842', 'BPP Kecamatan Pujon & Ngantang (PPL)', 15, 0, TRUE),
  ('MLG-DTPHP-2026-8843', 'BPP Kecamatan Poncokusumo, Dau & Tumpang (PPL)', 15, 0, TRUE),
  ('MLG-DTPHP-2026-9911', 'Unit Pemantau & Uji Lapangan DTPHP Malang', 25, 0, TRUE)
ON CONFLICT (kode) DO UPDATE SET
  instansi = EXCLUDED.instansi,
  kuota_maks = EXCLUDED.kuota_maks,
  is_active = EXCLUDED.is_active;

-- ----------------------------------------------------------------------------
-- 14. NOTIFIKASI AWAL UNTUK AKUN SEED (idempotent)
-- ----------------------------------------------------------------------------
INSERT INTO notifications (
  id, user_id, kategori, badge, badge_tone, judul, deskripsi,
  primary_label, primary_href, is_read
) VALUES
  ('77777777-7777-4777-8777-777777777701', '11111111-1111-4111-8111-111111111101',
   'verifikasi', 'Verifikasi', 'aman', 'Rencana Tanam Disetujui',
   'Pemantau Pujon menyetujui rencana tanam Kentang 0,50 ha di Blok A Pandesari.',
   'Lihat Rencana', '/dasbor/petani/perencana-tanam', FALSE),
  ('77777777-7777-4777-8777-777777777702', '11111111-1111-4111-8111-111111111101',
   'kuota_panen', 'Tawaran Mitra', 'waspada', 'Tawaran Pembelian Masuk',
   'CV Pangan Sejahtera mengajukan tawaran Kentang Grade A. Tinjau di Kelola Panen.',
   'Lihat Tawaran', '/dasbor/petani/kelola-panen', FALSE),
  ('77777777-7777-4777-8777-777777777703', '22222222-2222-4222-8222-222222222202',
   'kuota_panen', 'Kesepakatan', 'aman', 'Tawaran Kentang Grade A Diterima',
   'Pak Slamet Widodo (Pujon) menyetujui serah terima Kentang Grade A.',
   'Cek Kesepakatan', '/dasbor/mitra/kesepakatan', FALSE),
  ('77777777-7777-4777-8777-777777777704', '33333333-3333-4333-8333-333333333303',
   'verifikasi', 'Antrean PPL', 'penuh', 'Laporan Lapangan Menunggu Verifikasi',
   'Terdapat laporan lahan dan rencana tanam baru yang perlu pengecekan PPL.',
   'Buka Verifikasi', '/dasbor/pemantau/verifikasi', FALSE)
ON CONFLICT (id) DO NOTHING;
