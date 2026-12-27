# Tanaruva — Ekosistem Pertanian Digital Kabupaten Malang

**Tanam Tepat, Panen Terarah, Pangan Terjaga.**

**Tanaruva** adalah platform web ekosistem pertanian digital untuk **33 kecamatan di Kabupaten Malang** yang menghubungkan **Petani (Hulu)**, **Mitra Serap (Hilir)**, dan **Pemantau Dinas/PPL (DTPHP)** dalam satu lingkaran data terpadu. Sistem ini membantu mencegah penanaman serempak berlebih melalui simulasi kuota aman wilayah (*Zona Hijau / Kuning / Merah*), mempertemukan kebutuhan pasokan sejak pratanam, memantau neraca pangan antarwilayah, serta menghadirkan asisten agronomi **Jemi AI** dan analisis foto daun tanaman.

## Tautan Demo Live

| Layanan | Tautan Publik | Platform |
|---|---|---|
| **Website Utama (Frontend)** | https://tanaruva.vercel.app | Vercel (Next.js 16) |
| **REST API & Health Check (Backend)** | https://tanaruva-backend.vercel.app/health | Vercel Serverless (Express 5 · `sin1`) |
| **Database & Object Storage** | PostgreSQL + S3 Presigned Upload | Supabase (`ap-southeast-1` Singapura) |

> Untuk pengujian cepat seluruh peran (Petani, Mitra Serap, dan Pemantau DTPHP) pada situs live maupun lokal, silakan gunakan tabel **[Akun Uji Awal](#akun-uji-awal-hasil-npm-run-dbseed)** di bawah.

---

## Fitur Utama

### 1. Portal Publik (Tanpa Login)
- **Beranda Publik**: Ringkasan kondisi pangan 33 kecamatan *real-time* dari PostgreSQL, ekosistem 3 peran, komoditas unggulan, galeri lapangan Malang, dan FAQ/glosarium.
- **Peta Pangan Interaktif (`/peta-pangan` & `/peta-pangan/tabel`)**: Peta *choropleth* 33 kecamatan Kabupaten Malang dengan dua mode (*Zonasi Kuota Tanam* dan *Neraca Pangan Surplus/Defisit*), pencarian kode pos, serta mode tabel lengkap.
- **Pustaka Tani (`/pustaka-tani`)**: Katalog panduan budidaya, pengendalian hama, dan pascapanen resmi dari penyuluh.

### 2. Dasbor Petani (`/dasbor/petani`)
- **Ringkasan & Cuaca Lapangan**: Skor kesiapan tanam, proyeksi panen bulanan 12 bulan, komposisi komoditas lahan, dan prakiraan cuaca kecamatan *live* (Open-Meteo).
- **Manajemen Lahan**: Pendaftaran & pengelolaan petak lahan (otomatis masuk antrean verifikasi PPL).
- **Perencana Tanam & Simulasi Kuota**: Validasi otomatis batas kuota aman kecamatan — rencana yang menembus **Zona Merah ($\ge 95\%$)** ditolak dengan rekomendasi komoditas alternatif Zona Hijau.
- **Kelola Panen & Tawaran Masuk**: Publikasi lot panen Grade A/B serta persetujuan/penolakan tawaran langsung dari Mitra Serap dengan pembaruan stok atomik.
- **Klinik Tanaman & Asisten Jemi AI**: Konsultasi agronomi berbasis data wilayah dan unggah foto daun (Cloud S3 Presigned URL + Gemini Vision) lengkap dengan eskalasi laporan hama ke PPL.

### 3. Dasbor Mitra Serap (`/dasbor/mitra`)
- **Kebutuhan Pratanam**: Publikasi rencana serapan komoditas agar petani mengetahui permintaan pasar sebelum menanam.
- **Penawaran Siap Serap & Kesepakatan**: Pengajuan tawaran langsung ke lot panen petani, pelacakan status kesepakatan (*Menunggu → Diterima → Selesai*), dan pembatalan beralasan yang mengembalikan stok secara transaksional.
- **Verifikasi Legalitas Mitra**: Akun mitra baru berada dalam mode baca (*read-only*) hingga diverifikasi oleh Pemantau DTPHP.

### 4. Dasbor Pemantau DTPHP & PPL (`/dasbor/pemantau`)
- **Indeks Ketahanan Pangan & Saran Penyaluran**: Pemantauan agregat 33 kecamatan, wilayah surplus vs defisit, dan arahan distribusi antarwilayah.
- **Verifikasi Lapangan**: Persetujuan, permintaan revisi, atau penolakan untuk petak lahan, rencana tanam, laporan hama foto daun, dan akun Mitra Serap.
- **Kalibrasi Kuota Aman & Kelola Pustaka Tani**: Penyesuaian batas kuota aman komoditas (tercatat di riwayat kalibrasi) serta penerbitan artikel Pustaka Tani.
- **Kelola Kode Instansi (Khusus Pemantau Utama)**: Penerbitan & penonaktifan kode aktivasi resmi `MLG-DTPHP-YYYY-XXXX` bagi petugas PPL baru.

---

## Struktur Repositori

Frontend dan Backend dipisahkan dalam dua direktori mandiri di dalam repositori ini:

```text
tanaruva/
├── backend_tanaruva/          # REST API Express 5 + TypeScript + PostgreSQL
│   ├── db/
│   │   ├── schema.sql         # Skema lengkap 17 tabel PostgreSQL + indeks
│   │   └── seed.sql           # Data awal 33 kecamatan, 7 komoditas, kuota & akun uji
│   ├── scripts/
│   │   ├── db-init.ts         # Otomatis membuat DB `tanaruva` & menjalankan schema.sql
│   │   ├── db-seed.ts         # Mengisi data awal idempoten (seed.sql)
│   │   └── test-storage.ts    # Uji live siklus upload Presigned URL S3/Supabase
│   ├── src/
│   │   ├── config/            # Validasi env fail-fast (Zod), pg.Pool, Pino logger
│   │   ├── controllers/       # Handler HTTP tipis per domain
│   │   ├── middlewares/       # Auth JWT, RBAC, Pemantau Master, Zod validator, Error Handler
│   │   ├── routes/            # Modular Express routers + rate limiting berlapis
│   │   ├── services/          # Logika bisnis & transaksi PostgreSQL (termasuk petani/ & pemantau/)
│   │   ├── utils/             # AppError, guardrail AI, kalkulasi kuota, amplop respons
│   │   └── validators/        # Skema validasi Zod untuk seluruh payload & parameter
│   ├── tests/                 # Unit test keamanan/error & integrasi transaksi E2E
│   └── .env.example
│
├── frontend_tanaruva/         # Web App Next.js 16 (App Router) + React 19 + Tailwind CSS 4
│   ├── public/images/         # Aset visual & ilustrasi Tanaruva
│   ├── src/
│   │   ├── app/               # Rute (public), (auth), (dasbor), dan API proxy upload
│   │   ├── components/        # Komponen UI, animasi Framer Motion, dan modul per peran
│   │   ├── lib/               # DAL (server-only), Server Actions modular, domain types, Zod
│   │   └── proxy.ts           # Next.js 16 Proxy proteksi sesi rute /dasbor/*
│   └── .env.example
│
└── README.md
```

---

## Teknologi & Lisensi Pihak Ketiga

Seluruh pustaka dan *framework* pihak ketiga yang digunakan berlisensi *open-source* resmi:

| Komponen | Teknologi / Library | Lisensi |
|---|---|---|
| Frontend Framework | Next.js 16, React 19, TypeScript | MIT |
| Styling & Animasi | Tailwind CSS 4, Framer Motion, Lucide React | MIT / ISC |
| Form & Validasi | Zod 4, React Hook Form, `next-safe-action` | MIT |
| Backend Framework | Express 5, TypeScript, `tsx` | MIT |
| Database | PostgreSQL, `pg` (`pg.Pool`) | PostgreSQL / MIT |
| Keamanan & Logging | `helmet`, `cors`, `express-rate-limit`, `bcryptjs`, `jsonwebtoken`, `pino` | MIT |
| Cloud Object Storage | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` (Supabase Storage S3) | Apache-2.0 |
| Layanan Eksternal (Opsional) | Open-Meteo API (cuaca), Google OAuth 2.0, Groq API, Google Gemini API | Sesuai ketentuan layanan |

---

## Prasyarat Sistem

Pastikan perangkat lokal sudah terpasang:
- **Node.js** versi `>= 22.0.0` (disarankan Node.js 22 atau 24 LTS) dan **npm**
- **PostgreSQL** versi `>= 15` (berjalan di `localhost:5432`)
- **Git**

---

## Petunjuk Instalasi & Menjalankan Lokal

### 1. Clone Repositori
```bash
git clone https://github.com/Dhoneew/tanaruva.git
cd tanaruva
```

### 2. Setup Database & Backend (`backend_tanaruva`)
```bash
cd backend_tanaruva
npm install
```

Salin berkas contoh environment menjadi `.env`:
- **Windows (PowerShell)**:
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux**:
  ```bash
  cp .env.example .env
  ```

Buka `backend_tanaruva/.env` lalu sesuaikan minimal variabel wajib berikut:
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://postgres:PASSWORD_POSTGRES_ANDA@localhost:5432/tanaruva
JWT_SECRET=tanaruva-dev-jwt-secret-minimal-32-karakter-aman
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
PEMANTAU_MASTER_EMAILS=pemantau@dtphp.malangkab.go.id
```

Inisialisasi database `tanaruva` (otomatis membuat database, 17 tabel dari `db/schema.sql`, dan mengisi data awal dari `db/seed.sql`):
```bash
npm run db:init
npm run db:seed
```

Jalankan server backend:
```bash
npm run dev
```
Verifikasi backend aktif dengan membuka `http://localhost:5000/health` — respons sukses menampilkan `"database": "connected"`.

### 3. Setup & Jalankan Frontend (`frontend_tanaruva`)
Buka terminal baru pada direktori root repositori:
```bash
cd frontend_tanaruva
npm install
```

Salin berkas contoh environment menjadi `.env.local`:
- **Windows (PowerShell)**:
  ```powershell
  Copy-Item .env.example .env.local
  ```
- **macOS / Linux**:
  ```bash
  cp .env.example .env.local
  ```

Pastikan isi `frontend_tanaruva/.env.local` mengarah ke backend lokal:
```env
API_BASE_URL=http://127.0.0.1:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

Jalankan aplikasi frontend:
```bash
npm run dev
```
Buka **`http://localhost:3000`** di browser.

### 4. Konfigurasi Integrasi Opsional (AI, Cloud Storage & Google OAuth)
Seluruh integrasi eksternal di bawah bersifat opsional — bila variabel dibiarkan kosong, sistem tetap berjalan aman tanpa error dengan mode *fallback* agronomi lokal:
- **Cloud Object Storage (Supabase Storage S3)**: isi `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, dan `CDN_BASE_URL` di `backend_tanaruva/.env`.
- **Multi-Provider AI Jemi (Groq + Gemini Vision)**: isi `GROQ_API_KEY` dan/atau `GEMINI_API_KEY` di `backend_tanaruva/.env`.
- **Masuk dengan Google (Google OAuth 2.0)**: isi `GOOGLE_CLIENT_ID` di `backend_tanaruva/.env` dan nilai yang sama pada `NEXT_PUBLIC_GOOGLE_CLIENT_ID` di `frontend_tanaruva/.env.local`.

---

## Akun Uji Awal (Hasil `npm run db:seed`)

Untuk memudahkan pengujian langsung seluruh peran setelah menjalankan `npm run db:seed`:

| Peran | Email | Kata Sandi | Keterangan |
|---|---|---|---|
| **Petani** | `pak.slamet@pujon.id` | `Tanaruva123!` | Gapoktan Tani Maju, Kec. Pujon (Terverifikasi) |
| **Mitra Serap** | `pengadaan@pangansejahtera.id` | `Tanaruva123!` | CV Pangan Sejahtera (Terverifikasi) |
| **Pemantau Utama (DTPHP)** | `pemantau@dtphp.malangkab.go.id` | `Tanaruva123!` | DTPHP Kabupaten Malang (berhak kelola Kode Instansi) |

- **Kode Instansi PPL Awal** (untuk registrasi akun Pemantau baru): `MLG-DTPHP-2026-8841`
- Anda juga dapat mendaftar akun baru langsung melalui halaman **`/daftar`** dan memilih peran pada **`/onboarding-peran`**.

---

## Pengujian & Verifikasi Kualitas Kode

### Backend (`cd backend_tanaruva`)
```bash
npm run typecheck     # TypeScript strict check (0 error)
npm run build         # Kompilasi produksi ke dist/
npm test              # 7 tes keamanan (401/403/404/500, RBAC, CORS, Zod)
npm run test:e2e      # 5 tes integrasi transaksi PostgreSQL & kuota
npm run storage:test  # Uji live Presigned URL upload (jika S3 dikonfigurasi)
```

### Frontend (`cd frontend_tanaruva`)
```bash
npm run lint          # ESLint check (0 error, 0 warning)
npx tsc --noEmit      # TypeScript strict check (0 error)
npm run build         # Build produksi Next.js 16
```

---

## Ringkasan Endpoint API Utama

| Modul | Endpoint | Akses |
|---|---|---|
| Kesehatan | `GET /health` | Publik |
| Peta Pangan | `GET /api/peta-pangan/ringkasan`, `/kecamatan`, `/komoditas`, `POST /simulasi-kuota` | Publik |
| Pustaka Tani | `GET /api/pustaka-tani`, `GET /api/pustaka-tani/:slug`, `POST/PATCH` | Publik / Pemantau |
| Autentikasi | `POST /api/auth/register`, `/login`, `/google`, `GET /me`, `PATCH /onboarding`, `/profile` | Publik / Auth |
| Petani | `GET /api/lahan/ringkasan`, CRUD `/api/lahan`, `/api/rencana-tanam`, `/api/panen` | Petani |
| Mitra Serap | `GET /api/mitra-serap/ringkasan`, CRUD `/kebutuhan`, `/kesepakatan` | Mitra Serap |
| Pemantau | `GET /api/pemantau/ringkasan`, `/verifikasi`, `PATCH /kuota-aman/:id`, `/kode-instansi` | Pemantau / Master |
| Jemi AI & Upload | `POST /api/jemi/rekomendasi`, `/analisis-daun`, `/laporan-hama`, `/api/uploads/presign` | Auth / Petani |
