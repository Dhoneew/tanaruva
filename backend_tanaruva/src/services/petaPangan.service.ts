import { query } from "../config/db";
import { AppError } from "../utils/errors";
import { hitungSimulasiKuota, type NeracaStatus, type ZoneStatus } from "../utils/quota";
import { toNumber } from "../utils/response";
import type {
  ListKecamatanQuery,
  ListKomoditasQuery,
  SimulasiKuotaBody,
} from "../validators/petaPangan.validator";

interface KecamatanDbRow {
  id: string;
  nama: string;
  kode_pos: string;
  klaster: string;
  desa_contoh: string;
  komoditas_utama: string;
  luas_aktif_ha: string;
  kuota_aman_ha: string;
  terverifikasi_ha: string;
  menunggu_verifikasi_ha: string;
  jumlah_rencana_aktif: number;
  rasio_kuota_persen: string;
  status_zona: ZoneStatus;
  produksi_ton: string;
  kebutuhan_ton: string;
  selisih_neraca_ton: string;
  rasio_neraca_persen: string;
  status_neraca: NeracaStatus;
  saran_distribusi: string;
  has_data_dasar: boolean;
  diperbarui_label: string;
}

interface KomoditasDbRow {
  id: string;
  nama: string;
  kategori: string;
  siklus_panen_hari: number;
  ketinggian_mdpl: string;
  harga_acuan_per_kg: number;
  estimasi_ton_per_ha: string;
  gambar_url: string | null;
  deskripsi: string;
}

interface KuotaJoinRow {
  id: string;
  kecamatan_id: string;
  kecamatan_nama: string;
  kode_pos: string;
  komoditas_id: string;
  komoditas_nama: string;
  siklus_panen_hari: number;
  harga_acuan_per_kg: number;
  luas_aktif_ha: string;
  batas_aman_ha: string;
  luas_terverifikasi_ha: string;
  luas_menunggu_verifikasi_ha: string;
  status_zona: ZoneStatus;
  status_neraca: NeracaStatus;
  permintaan_mitra_ton: string;
  periode: string;
}

function mapKecamatan(row: KecamatanDbRow) {
  return {
    id: row.id,
    nama: row.nama,
    kodePos: row.kode_pos,
    klaster: row.klaster,
    desaContoh: row.desa_contoh,
    komoditasUtama: row.komoditas_utama,
    luasAktifHa: toNumber(row.luas_aktif_ha),
    kuotaAmanHa: toNumber(row.kuota_aman_ha),
    terverifikasiHa: toNumber(row.terverifikasi_ha),
    menungguVerifikasiHa: toNumber(row.menunggu_verifikasi_ha),
    jumlahRencanaAktif: row.jumlah_rencana_aktif,
    rasioKuotaPersen: toNumber(row.rasio_kuota_persen),
    statusZona: row.status_zona,
    produksiTon: toNumber(row.produksi_ton),
    kebutuhanTon: toNumber(row.kebutuhan_ton),
    selisihNeracaTon: toNumber(row.selisih_neraca_ton),
    rasioNeracaPersen: toNumber(row.rasio_neraca_persen),
    statusNeraca: row.status_neraca,
    saranDistribusi: row.saran_distribusi,
    hasDataDasar: row.has_data_dasar,
    diperbarui: row.diperbarui_label,
  };
}

function mapKuota(row: KuotaJoinRow) {
  const luasAktifHa = toNumber(row.luas_aktif_ha);
  const batasAmanHa = toNumber(row.batas_aman_ha);
  const rasioKuotaPersen =
    batasAmanHa > 0 ? Number(((luasAktifHa / batasAmanHa) * 100).toFixed(1)) : 0;

  return {
    id: row.id,
    kecamatanId: row.kecamatan_id,
    kecamatan: row.kecamatan_nama,
    kodePos: row.kode_pos,
    komoditasId: row.komoditas_id,
    komoditas: row.komoditas_nama,
    siklusPanenHari: row.siklus_panen_hari,
    hargaAcuanPerKg: row.harga_acuan_per_kg,
    luasAktifHa,
    batasAmanHa,
    luasTerverifikasiHa: toNumber(row.luas_terverifikasi_ha),
    luasMenungguVerifikasiHa: toNumber(row.luas_menunggu_verifikasi_ha),
    rasioKuotaPersen,
    statusZona: row.status_zona,
    statusNeraca: row.status_neraca,
    permintaanMitraTon: toNumber(row.permintaan_mitra_ton),
    periode: row.periode,
  };
}

export async function getRingkasanPetaPangan() {
  const [kecResult, komResult, kebutuhanResult] = await Promise.all([
    query<KecamatanDbRow>("SELECT * FROM kecamatan ORDER BY rasio_kuota_persen DESC, nama ASC"),
    query<{ total: string }>("SELECT COUNT(*) AS total FROM komoditas"),
    query<{ total_ton: string }>(
      "SELECT COALESCE(SUM(volume_ton), 0) AS total_ton FROM kebutuhan_serap WHERE status = 'aktif'"
    ),
  ]);

  const rows = kecResult.rows;
  const totalKecamatan = rows.length;
  const totalLuasAktifHa = Number(
    rows.reduce((sum, r) => sum + toNumber(r.luas_aktif_ha), 0).toFixed(2)
  );
  const totalKuotaAmanHa = Number(
    rows.reduce((sum, r) => sum + toNumber(r.kuota_aman_ha), 0).toFixed(2)
  );
  const totalTerverifikasiHa = Number(
    rows.reduce((sum, r) => sum + toNumber(r.terverifikasi_ha), 0).toFixed(2)
  );

  const countZona = {
    aman: rows.filter((r) => r.status_zona === "aman").length,
    waspada: rows.filter((r) => r.status_zona === "waspada").length,
    penuh: rows.filter((r) => r.status_zona === "penuh").length,
    netral: rows.filter((r) => r.status_zona === "netral").length,
  };

  const countNeraca = {
    surplus: rows.filter((r) => r.status_neraca === "surplus").length,
    seimbang: rows.filter((r) => r.status_neraca === "seimbang").length,
    defisit: rows.filter((r) => r.status_neraca === "defisit").length,
    netral: rows.filter((r) => r.status_neraca === "netral").length,
  };

  const berdata = Math.max(1, totalKecamatan - countZona.netral);

  return {
    totalKecamatan,
    totalKomoditas: Number(komResult.rows[0]?.total ?? 0),
    totalLuasAktifHa,
    totalKuotaAmanHa,
    totalTerverifikasiHa,
    rasioVerifikasiPersen:
      totalLuasAktifHa > 0
        ? Number(((totalTerverifikasiHa / totalLuasAktifHa) * 100).toFixed(1))
        : 0,
    totalKebutuhanMitraAktifTon: toNumber(kebutuhanResult.rows[0]?.total_ton),
    distribusiZona: {
      ...countZona,
      persenAman: Math.round((countZona.aman / berdata) * 100),
      persenWaspada: Math.round((countZona.waspada / berdata) * 100),
      persenPenuh: Math.round((countZona.penuh / berdata) * 100),
    },
    distribusiNeraca: countNeraca,
    periodeAktif: "Desember 2026",
  };
}

export async function listKecamatan(filters: ListKecamatanQuery) {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.search) {
    params.push(`%${filters.search}%`);
    conditions.push(
      `(nama ILIKE $${params.length} OR kode_pos ILIKE $${params.length} OR komoditas_utama ILIKE $${params.length})`
    );
  }
  if (filters.statusZona) {
    params.push(filters.statusZona);
    conditions.push(`status_zona = $${params.length}`);
  }
  if (filters.statusNeraca) {
    params.push(filters.statusNeraca);
    conditions.push(`status_neraca = $${params.length}`);
  }
  if (filters.komoditas) {
    params.push(`%${filters.komoditas}%`);
    conditions.push(`komoditas_utama ILIKE $${params.length}`);
  }
  if (filters.klaster) {
    params.push(`%${filters.klaster}%`);
    conditions.push(`klaster ILIKE $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await query<KecamatanDbRow>(
    `SELECT * FROM kecamatan ${whereClause} ORDER BY rasio_kuota_persen DESC, nama ASC`,
    params
  );

  return result.rows.map(mapKecamatan);
}

export async function getKecamatanById(kecamatanId: string) {
  const kecResult = await query<KecamatanDbRow>(
    "SELECT * FROM kecamatan WHERE id = $1",
    [kecamatanId]
  );

  const kec = kecResult.rows[0];
  if (!kec) {
    throw new AppError(
      404,
      "KECAMATAN_NOT_FOUND",
      `Kecamatan "${kecamatanId}" tidak ditemukan.`
    );
  }

  const kuotaResult = await query<KuotaJoinRow>(
    `SELECT kk.id, kk.kecamatan_id, kec.nama AS kecamatan_nama, kec.kode_pos,
            kk.komoditas_id, kom.nama AS komoditas_nama, kom.siklus_panen_hari,
            kom.harga_acuan_per_kg, kk.luas_aktif_ha, kk.batas_aman_ha,
            kk.luas_terverifikasi_ha, kk.luas_menunggu_verifikasi_ha,
            kk.status_zona, kk.status_neraca, kk.permintaan_mitra_ton, kk.periode
     FROM kuota_komoditas kk
     JOIN kecamatan kec ON kec.id = kk.kecamatan_id
     JOIN komoditas kom ON kom.id = kk.komoditas_id
     WHERE kk.kecamatan_id = $1
     ORDER BY kk.luas_aktif_ha DESC`,
    [kecamatanId]
  );

  const kuotaKomoditas = kuotaResult.rows.map(mapKuota);
  const alternatifAman = kuotaKomoditas
    .filter((k) => k.statusZona === "aman")
    .sort((a, b) => a.rasioKuotaPersen - b.rasioKuotaPersen)
    .map((k) => ({
      komoditasId: k.komoditasId,
      komoditas: k.komoditas,
      rasioKuotaPersen: k.rasioKuotaPersen,
      permintaanMitraTon: k.permintaanMitraTon,
      detail: `Kuota aman ${k.rasioKuotaPersen}% (${k.luasAktifHa} / ${k.batasAmanHa} ha), panen ${k.siklusPanenHari} hari, mitra butuh ${k.permintaanMitraTon} ton`,
    }));

  return {
    ...mapKecamatan(kec),
    kuotaKomoditas,
    alternatifAman,
  };
}

export async function listKomoditas(filters: ListKomoditasQuery) {
  const komConditions: string[] = [];
  const komParams: unknown[] = [];

  if (filters.kategori) {
    komParams.push(filters.kategori);
    komConditions.push(`kategori = $${komParams.length}`);
  }

  const komWhere = komConditions.length > 0 ? `WHERE ${komConditions.join(" AND ")}` : "";

  const kuotaParams: unknown[] = [];
  const kuotaWhere = filters.kecamatanId
    ? (() => {
        kuotaParams.push(filters.kecamatanId);
        return `WHERE kk.kecamatan_id = $1`;
      })()
    : "";

  const [komResult, kuotaResult] = await Promise.all([
    query<KomoditasDbRow>(`SELECT * FROM komoditas ${komWhere} ORDER BY nama ASC`, komParams),
    query<KuotaJoinRow>(
      `SELECT kk.id, kk.kecamatan_id, kec.nama AS kecamatan_nama, kec.kode_pos,
              kk.komoditas_id, kom.nama AS komoditas_nama, kom.siklus_panen_hari,
              kom.harga_acuan_per_kg, kk.luas_aktif_ha, kk.batas_aman_ha,
              kk.luas_terverifikasi_ha, kk.luas_menunggu_verifikasi_ha,
              kk.status_zona, kk.status_neraca, kk.permintaan_mitra_ton, kk.periode
       FROM kuota_komoditas kk
       JOIN kecamatan kec ON kec.id = kk.kecamatan_id
       JOIN komoditas kom ON kom.id = kk.komoditas_id
       ${kuotaWhere}
       ORDER BY kec.nama ASC, kom.nama ASC`,
      kuotaParams
    ),
  ]);

  const kuotaMapped = kuotaResult.rows.map(mapKuota);

  return {
    komoditas: komResult.rows.map((row) => ({
      id: row.id,
      nama: row.nama,
      kategori: row.kategori,
      siklusPanenHari: row.siklus_panen_hari,
      ketinggianMdpl: row.ketinggian_mdpl,
      hargaAcuanPerKg: row.harga_acuan_per_kg,
      estimasiTonPerHa: toNumber(row.estimasi_ton_per_ha),
      gambarUrl: row.gambar_url,
      deskripsi: row.deskripsi,
    })),
    kuotaSebaran: kuotaMapped,
  };
}

export async function simulasiKuotaTanam(input: SimulasiKuotaBody) {
  const result = await query<KuotaJoinRow>(
    `SELECT kk.id, kk.kecamatan_id, kec.nama AS kecamatan_nama, kec.kode_pos,
            kk.komoditas_id, kom.nama AS komoditas_nama, kom.siklus_panen_hari,
            kom.harga_acuan_per_kg, kk.luas_aktif_ha, kk.batas_aman_ha,
            kk.luas_terverifikasi_ha, kk.luas_menunggu_verifikasi_ha,
            kk.status_zona, kk.status_neraca, kk.permintaan_mitra_ton, kk.periode
     FROM kuota_komoditas kk
     JOIN kecamatan kec ON kec.id = kk.kecamatan_id
     JOIN komoditas kom ON kom.id = kk.komoditas_id
     WHERE kk.kecamatan_id = $1 AND kk.komoditas_id = $2
     LIMIT 1`,
    [input.kecamatanId, input.komoditasId]
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(
      404,
      "KUOTA_NOT_FOUND",
      "Data kuota komoditas untuk kecamatan tersebut belum tersedia."
    );
  }

  const simulasi = hitungSimulasiKuota(
    toNumber(row.luas_aktif_ha),
    toNumber(row.batas_aman_ha),
    input.tambahanHa
  );

  const altResult = await query<KuotaJoinRow>(
    `SELECT kk.id, kk.kecamatan_id, kec.nama AS kecamatan_nama, kec.kode_pos,
            kk.komoditas_id, kom.nama AS komoditas_nama, kom.siklus_panen_hari,
            kom.harga_acuan_per_kg, kk.luas_aktif_ha, kk.batas_aman_ha,
            kk.luas_terverifikasi_ha, kk.luas_menunggu_verifikasi_ha,
            kk.status_zona, kk.status_neraca, kk.permintaan_mitra_ton, kk.periode
     FROM kuota_komoditas kk
     JOIN kecamatan kec ON kec.id = kk.kecamatan_id
     JOIN komoditas kom ON kom.id = kk.komoditas_id
     WHERE kk.kecamatan_id = $1 AND kk.status_zona = 'aman' AND kk.komoditas_id <> $2
     ORDER BY (CASE WHEN kk.batas_aman_ha > 0 THEN kk.luas_aktif_ha / kk.batas_aman_ha ELSE 1 END) ASC
     LIMIT 3`,
    [input.kecamatanId, input.komoditasId]
  );

  return {
    kuotaId: row.id,
    kecamatanId: row.kecamatan_id,
    kecamatan: row.kecamatan_nama,
    komoditasId: row.komoditas_id,
    komoditas: row.komoditas_nama,
    tambahanHa: input.tambahanHa,
    simulasi,
    alternatifAman: altResult.rows.map(mapKuota),
  };
}
