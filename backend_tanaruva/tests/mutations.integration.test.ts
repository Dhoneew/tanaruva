import assert from "node:assert/strict";
import path from "node:path";
import test, { after, before } from "node:test";
import dotenv from "dotenv";
import request from "supertest";

// Muat .env lokal agar terhubung langsung ke PostgreSQL tanaruva
// Uji koneksi live Supabase Storage dilakukan terpisah lewat `npm run storage:test`
// agar test transaksi PostgreSQL ini selalu deterministik & cepat meski offline.
dotenv.config({ path: path.resolve(__dirname, "../.env") });
process.env.NODE_ENV = "test";
process.env.S3_BUCKET = "";

let app: import("express").Express;
let query: typeof import("../src/config/db").query;
let closeDatabasePool: typeof import("../src/config/db").closeDatabasePool;

let petaniToken = "";
let mitraToken = "";
let pemantauToken = "";

function futureIsoDate(daysFromNow: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

before(async () => {
  const appMod = await import("../src/app");
  const dbMod = await import("../src/config/db");
  app = appMod.app;
  query = dbMod.query;
  closeDatabasePool = dbMod.closeDatabasePool;

  const [pRes, mRes, pmRes] = await Promise.all([
    request(app)
      .post("/api/auth/login")
      .send({ email: "pak.slamet@pujon.id", password: "Tanaruva123!" }),
    request(app)
      .post("/api/auth/login")
      .send({ email: "pengadaan@pangansejahtera.id", password: "Tanaruva123!" }),
    request(app)
      .post("/api/auth/login")
      .send({ email: "pemantau@dtphp.malangkab.go.id", password: "Tanaruva123!" }),
  ]);

  assert.equal(pRes.status, 200);
  assert.equal(mRes.status, 200);
  assert.equal(pmRes.status, 200);

  petaniToken = pRes.body.data.accessToken;
  mitraToken = mRes.body.data.accessToken;
  pemantauToken = pmRes.body.data.accessToken;
});

after(async () => {
  await closeDatabasePool();
});

test("Kalibrasi Proyeksi Panen Bulanan 2026 = tepat 74,8 ton & sorotan Okt 11,2 ton", async () => {
  const res = await request(app)
    .get("/api/panen/proyeksi-bulanan?tahun=2026")
    .set("Authorization", `Bearer ${petaniToken}`);

  assert.equal(res.status, 200);
  assert.equal(res.body.data.totalTahunanTon, 74.8);
  assert.equal(res.body.data.highlight.bulan, "Okt 2026");
  assert.equal(res.body.data.highlight.proyeksiTon, 11.2);
  assert.equal(res.body.data.bars.length, 12);
});

test("Auth Register -> Validasi Onboarding Pemantau -> Blokir Hapus Akun Overlay 20", async () => {
  const uniqueEmail = `uji.e2e.${Date.now()}@tanaruva.test`;
  let createdUserId = "";

  try {
    // 1. Register akun baru
    const reg = await request(app).post("/api/auth/register").send({
      namaLengkap: "Penguji Otomatis Tanaruva",
      email: uniqueEmail,
      password: "PasswordUji123!",
      setujuPrivasi: true,
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.success, true);
    assert.ok(!JSON.stringify(reg.body).includes("password_hash"));
    createdUserId = reg.body.data.user.id;
    const tempToken: string = reg.body.data.accessToken;

    // 2. Onboarding Pemantau tanpa kode instansi -> 400 VALIDATION_ERROR
    const badOnboard = await request(app)
      .patch("/api/auth/onboarding")
      .set("Authorization", `Bearer ${tempToken}`)
      .send({
        peran: "pemantau",
        organisasi: "DTPHP Uji",
        kecamatanId: "kepanjen",
        whatsapp: "+6281200001111",
      });
    assert.equal(badOnboard.status, 400);
    assert.equal(badOnboard.body.error.code, "VALIDATION_ERROR");

    // 3. Onboarding Pemantau dengan kode instansi sah -> 200 & rotasi token
    const okOnboard = await request(app)
      .patch("/api/auth/onboarding")
      .set("Authorization", `Bearer ${tempToken}`)
      .send({
        peran: "pemantau",
        organisasi: "DTPHP Unit Uji",
        kecamatanId: "kepanjen",
        whatsapp: "+6281200001111",
        kodeInstansi: "MLG-DTPHP-2026-9911",
      });
    assert.equal(okOnboard.status, 200);
    assert.equal(okOnboard.body.data.user.role, "pemantau");
    assert.equal(okOnboard.body.data.user.statusVerifikasi, "Terverifikasi");

    // 4. Overlay 20: Mitra dengan kesepakatan berstatus 'diterima' ditolak hapus akun (409)
    const blockedDelete = await request(app)
      .delete("/api/auth/account")
      .set("Authorization", `Bearer ${mitraToken}`)
      .send({ konfirmasiFrasa: "HAPUS AKUN" });
    assert.equal(blockedDelete.status, 409);
    assert.equal(blockedDelete.body.error.code, "ACTIVE_AGREEMENT_BLOCK");
  } finally {
    if (createdUserId) {
      await query("DELETE FROM users WHERE id = $1", [createdUserId]);
    }
  }
});

test("Transaksi Lahan + Rencana Tanam: Tolak Zona Merah (409 + Rollback) & Terima Zona Hijau lalu Pulihkan", async () => {
  let lahanId = "";
  let rencanaId = "";

  try {
    // 1. Buat lahan uji 0,60 ha di Pujon
    const createLahan = await request(app)
      .post("/api/lahan")
      .set("Authorization", `Bearer ${petaniToken}`)
      .send({
        namaPetak: "Petak Uji Transaksi Pandesari",
        kecamatanId: "pujon",
        desaBlok: "Desa Pandesari, Blok Uji",
        luasHa: 0.6,
        komoditasAktif: "Kubis Dataran Tinggi",
      });
    assert.equal(createLahan.status, 201);
    lahanId = createLahan.body.data.id;

    // 2. Coba tanam Cabai Rawit 0,35 ha di Pujon (142,35 + 0,35 = 142,70 / 150 ha = 95,1% Zona Merah)
    const redZone = await request(app)
      .post("/api/rencana-tanam")
      .set("Authorization", `Bearer ${petaniToken}`)
      .send({
        lahanId,
        komoditasId: "cabai-rawit",
        luasTanamHa: 0.35,
        tanggalTanam: futureIsoDate(2),
        estimasiPanenTanggal: futureIsoDate(92),
      });
    assert.equal(redZone.status, 409);
    assert.equal(redZone.body.error.code, "QUOTA_RED_ZONE_EXCEEDED");
    assert.equal(redZone.body.error.details.simulasi.rasioSesudahPersen, 95.1);

    // Pastikan transaksi ROLLBACK: kuota Cabai Rawit Pujon tetap 142.35 ha
    const checkCabai = await query<{ luas_aktif_ha: string }>(
      "SELECT luas_aktif_ha FROM kuota_komoditas WHERE id = 'pujon-cabai-rawit'"
    );
    assert.equal(Number(checkCabai.rows[0]?.luas_aktif_ha), 142.35);

    // 3. Tanam Kubis Dataran Tinggi 0,35 ha di Pujon (Zona Hijau: kubisBefore -> +0.35 ha)
    const checkKubisBefore = await query<{ luas_aktif_ha: string }>(
      "SELECT luas_aktif_ha FROM kuota_komoditas WHERE id = 'pujon-kubis'"
    );
    const kubisBefore = Number(checkKubisBefore.rows[0]?.luas_aktif_ha ?? 84);

    const greenZone = await request(app)
      .post("/api/rencana-tanam")
      .set("Authorization", `Bearer ${petaniToken}`)
      .send({
        lahanId,
        komoditasId: "kubis-dataran-tinggi",
        luasTanamHa: 0.35,
        tanggalTanam: futureIsoDate(2),
        estimasiPanenTanggal: futureIsoDate(77),
      });
    assert.equal(greenZone.status, 201);
    rencanaId = greenZone.body.data.id;

    const checkKubisAfter = await query<{ luas_aktif_ha: string }>(
      "SELECT luas_aktif_ha FROM kuota_komoditas WHERE id = 'pujon-kubis'"
    );
    assert.equal(
      Number(checkKubisAfter.rows[0]?.luas_aktif_ha),
      Number((kubisBefore + 0.35).toFixed(2))
    );

    // 4. Lahan tidak boleh dihapus selagi ada rencana tanam aktif -> 409
    const delLahanBlocked = await request(app)
      .delete(`/api/lahan/${lahanId}`)
      .set("Authorization", `Bearer ${petaniToken}`);
    assert.equal(delLahanBlocked.status, 409);
    assert.equal(delLahanBlocked.body.error.code, "LAHAN_HAS_ACTIVE_PLAN");

    // 5. Hapus rencana tanam -> kuota Kubis Pujon pulih tepat ke kubisBefore
    const delRencana = await request(app)
      .delete(`/api/rencana-tanam/${rencanaId}`)
      .set("Authorization", `Bearer ${petaniToken}`);
    assert.equal(delRencana.status, 200);
    rencanaId = "";

    const checkKubisRestored = await query<{ luas_aktif_ha: string }>(
      "SELECT luas_aktif_ha FROM kuota_komoditas WHERE id = 'pujon-kubis'"
    );
    assert.equal(Number(checkKubisRestored.rows[0]?.luas_aktif_ha), kubisBefore);

    // 6. Hapus lahan uji -> 200
    const delLahan = await request(app)
      .delete(`/api/lahan/${lahanId}`)
      .set("Authorization", `Bearer ${petaniToken}`);
    assert.equal(delLahan.status, 200);
    lahanId = "";
  } finally {
    if (rencanaId) {
      await request(app)
        .delete(`/api/rencana-tanam/${rencanaId}`)
        .set("Authorization", `Bearer ${petaniToken}`);
    }
    if (lahanId) {
      await query("DELETE FROM lahan WHERE id = $1", [lahanId]);
    }
  }
});

test("Transaksi Panen -> Tawaran Mitra -> Terima -> Batal Beralasan (Overlay 10 & 19) + Pulihkan Stok", async () => {
  let panenId = "";
  let kesepakatanId = "";

  try {
    // 1. Validasi tanggal panen < 14 hari -> 400
    const badDate = await request(app)
      .post("/api/panen")
      .set("Authorization", `Bearer ${petaniToken}`)
      .send({
        kecamatanId: "pujon",
        komoditasId: "kubis-dataran-tinggi",
        grade: "A",
        estimasiStokTon: 4,
        volumeTon: 3,
        hargaPerKg: 13000,
        tanggalPanen: futureIsoDate(3),
      });
    assert.equal(badDate.status, 400);

    // 2. Buat penawaran panen valid (stok 4 ton, ditawarkan 3 ton)
    const createdPanen = await request(app)
      .post("/api/panen")
      .set("Authorization", `Bearer ${petaniToken}`)
      .send({
        kecamatanId: "pujon",
        komoditasId: "kubis-dataran-tinggi",
        grade: "A",
        estimasiStokTon: 4,
        volumeTon: 3,
        hargaPerKg: 13200,
        tanggalPanen: futureIsoDate(30),
        catatan: "Lot uji transaksi panen",
      });
    assert.equal(createdPanen.status, 201);
    panenId = createdPanen.body.data.id;

    // 3. Mitra ajukan tawaran melebihi stok (5 ton > 3 ton) -> 400
    const overBid = await request(app)
      .post("/api/mitra-serap/kesepakatan")
      .set("Authorization", `Bearer ${mitraToken}`)
      .send({
        panenId,
        volumeTawaranTon: 5,
        hargaTawaranPerKg: 13200,
      });
    assert.equal(overBid.status, 400);
    assert.equal(overBid.body.error.code, "VOLUME_EXCEEDS_AVAILABLE_STOCK");

    // 4. Mitra ajukan tawaran valid 1,5 ton -> 201
    const bid = await request(app)
      .post("/api/mitra-serap/kesepakatan")
      .set("Authorization", `Bearer ${mitraToken}`)
      .send({
        panenId,
        volumeTawaranTon: 1.5,
        hargaTawaranPerKg: 13200,
        catatanPengiriman: "Jemput pagi di koperasi Pujon",
      });
    assert.equal(bid.status, 201);
    kesepakatanId = bid.body.data.id;

    // 5. Petani menerima tawaran -> stok terserap 1,5 ton, status 'sebagian_terserap'
    const accept = await request(app)
      .patch(`/api/panen/tawaran/${kesepakatanId}/respon`)
      .set("Authorization", `Bearer ${petaniToken}`)
      .send({ keputusan: "terima" });
    assert.equal(accept.status, 200);
    assert.equal(accept.body.data.status, "diterima");
    assert.equal(accept.body.data.panenStatus, "sebagian_terserap");
    assert.equal(accept.body.data.volumeTerserapTon, 1.5);

    // 6. Petani tidak boleh batalkan panen selagi ada deal 'diterima' -> 409
    const blockedCancelPanen = await request(app)
      .delete(`/api/panen/${panenId}`)
      .set("Authorization", `Bearer ${petaniToken}`);
    assert.equal(blockedCancelPanen.status, 409);
    assert.equal(blockedCancelPanen.body.error.code, "PANEN_HAS_ACCEPTED_DEAL");

    // 7. Overlay 10: Mitra batal dengan penjelasan < 10 karakter -> 400
    const badCancel = await request(app)
      .patch(`/api/mitra-serap/kesepakatan/${kesepakatanId}/batal`)
      .set("Authorization", `Bearer ${mitraToken}`)
      .send({ alasan: "kendala_armada_logistik", penjelasanSingkat: "pendek" });
    assert.equal(badCancel.status, 400);

    // 8. Mitra batal beralasan sah -> stok 1,5 ton otomatis dipulihkan!
    const okCancel = await request(app)
      .patch(`/api/mitra-serap/kesepakatan/${kesepakatanId}/batal`)
      .set("Authorization", `Bearer ${mitraToken}`)
      .send({
        alasan: "kendala_armada_logistik",
        penjelasanSingkat: "Armada pendingin mengalami perbaikan mendadak di jalur Pujon.",
      });
    assert.equal(okCancel.status, 200);
    assert.equal(okCancel.body.data.stokDipulihkanTon, 1.5);

    // 9. Sekarang petani bisa membatalkan penawaran panen (Overlay 19) -> 200
    const cancelPanen = await request(app)
      .delete(`/api/panen/${panenId}`)
      .set("Authorization", `Bearer ${petaniToken}`);
    assert.equal(cancelPanen.status, 200);
  } finally {
    if (kesepakatanId) {
      await query("DELETE FROM penawaran_mitra WHERE id = $1", [kesepakatanId]);
    }
    if (panenId) {
      await query("DELETE FROM panen WHERE id = $1", [panenId]);
    }
  }
});

test("Pemantau Pustaka Tani CRUD & Validasi Catatan PPL + Modul 3 Presigned Upload Lifecycle", async () => {
  const testSlug = `uji-panduan-${Date.now()}`;
  let uploadFileId = "";

  try {
    // 1. Pemantau validasi revisi tanpa catatan >= 10 karakter -> 400
    const badVerif = await request(app)
      .patch("/api/pemantau/verifikasi/lahan/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02")
      .set("Authorization", `Bearer ${pemantauToken}`)
      .send({ keputusan: "revisi", catatanPpl: "kurang" });
    assert.equal(badVerif.status, 400);

    // 2. Pemantau CRUD Pustaka Tani
    const createPub = await request(app)
      .post("/api/pustaka-tani")
      .set("Authorization", `Bearer ${pemantauToken}`)
      .send({
        slug: testSlug,
        judul: "Panduan Uji Budidaya Kubis Lereng Barat",
        ringkasan: "Panduan singkat pengujian CRUD Pustaka Tani untuk petani Malang.",
        kategori: "Budidaya",
        komoditasId: "kubis-dataran-tinggi",
        komoditasNama: "Kubis Dataran Tinggi",
        bagian: [{ judul: "1. Persiapan Bedengan", paragraf: "Pastikan drainase lancar." }],
      });
    assert.equal(createPub.status, 201);

    const updatePub = await request(app)
      .patch(`/api/pustaka-tani/${testSlug}`)
      .set("Authorization", `Bearer ${pemantauToken}`)
      .send({ waktuBaca: "7 menit baca" });
    assert.equal(updatePub.status, 200);
    assert.equal(updatePub.body.data.waktuBaca, "7 menit baca");

    const delPub = await request(app)
      .delete(`/api/pustaka-tani/${testSlug}`)
      .set("Authorization", `Bearer ${pemantauToken}`);
    assert.equal(delPub.status, 200);

    // 3. Modul 3 Upload Presigned URL: tolak MIME ilegal & > 5 MB
    const badMime = await request(app)
      .post("/api/uploads/presign")
      .set("Authorization", `Bearer ${petaniToken}`)
      .send({
        fileName: "dokumen.pdf",
        mimeType: "application/pdf",
        sizeBytes: 100000,
        category: "foto_daun",
      });
    assert.equal(badMime.status, 400);

    const samplePng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
      "base64"
    );

    const okPresign = await request(app)
      .post("/api/uploads/presign")
      .set("Authorization", `Bearer ${petaniToken}`)
      .send({
        fileName: "daun-cabai.png",
        mimeType: "image/png",
        sizeBytes: samplePng.length,
        category: "foto_daun",
      });
    assert.equal(okPresign.status, 201);
    uploadFileId = okPresign.body.data.fileId;
    assert.match(okPresign.body.data.objectKey, /^uploads\/foto_daun\/.+\.png$/);

    // Bila S3 aktif (Supabase Storage), unggah biner sungguhan lewat Presigned PUT dulu
    if (okPresign.body.data.mode === "s3_presigned") {
      let putOk = false;
      for (let attempt = 0; attempt < 3 && !putOk; attempt++) {
        try {
          const putRes = await fetch(okPresign.body.data.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": "image/png" },
            body: samplePng,
          });
          putOk = putRes.ok;
        } catch {
          await new Promise((r) => setTimeout(r, 700));
        }
      }
      assert.equal(putOk, true, "Direct PUT ke Supabase Storage harus berhasil (2xx)");
    }

    const confirmRes = await request(app)
      .post(`/api/uploads/${uploadFileId}/confirm`)
      .set("Authorization", `Bearer ${petaniToken}`);
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.body.data.status, "ready");

    // ABAC Anti-IDOR pada upload: Mitra tidak bisa menghapus file milik Petani
    const idorDel = await request(app)
      .delete(`/api/uploads/${uploadFileId}`)
      .set("Authorization", `Bearer ${mitraToken}`);
    assert.equal(idorDel.status, 404);

    // Pemilik menghapus objek + metadata bersih
    const ownerDel = await request(app)
      .delete(`/api/uploads/${uploadFileId}`)
      .set("Authorization", `Bearer ${petaniToken}`);
    assert.equal(ownerDel.status, 200);
    uploadFileId = "";
  } finally {
    await query("DELETE FROM pustaka_tani WHERE slug = $1", [testSlug]);
    if (uploadFileId) {
      await query("DELETE FROM uploaded_files WHERE id = $1", [uploadFileId]);
    }
  }
});
