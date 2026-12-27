import { query } from "../../config/db";
import { toNumber } from "../../utils/response";
import { getLiveWeatherForKecamatan } from "../weather.service";
import { listLahanPetani } from "./lahan.service";
import { listTawaranMasukPetani } from "./panen.service";
import { listRencanaTanamPetani } from "./rencanaTanam.service";

/**
 * Ringkasan live Dasbor Petani — 100% dihitung dari data akun aktif + cuaca Open-Meteo.
 */
export async function getRingkasanPetani(userId: string) {
  const [userRes, lahanList, rencanaList, tawaranList, panenRes] = await Promise.all([
    query<{ kecamatan_id: string | null; wilayah: string }>(
      "SELECT kecamatan_id, wilayah FROM users WHERE id = $1",
      [userId]
    ),
    listLahanPetani(userId),
    listRencanaTanamPetani(userId),
    listTawaranMasukPetani(userId),
    query<{ total_volume: string }>(
      "SELECT COALESCE(SUM(volume_ton), 0) AS total_volume FROM panen WHERE user_id = $1 AND status <> 'dibatalkan'",
      [userId]
    ),
  ]);

  const kecamatanUtamaId =
    lahanList[0]?.kecamatanId ?? userRes.rows[0]?.kecamatan_id ?? "pujon";

  const [kecRes, kuotaRes, cuaca] = await Promise.all([
    query<{ id: string; nama: string }>("SELECT id, nama FROM kecamatan WHERE id = $1", [
      kecamatanUtamaId,
    ]),
    query<{
      id: string;
      komoditas_id: string;
      komoditas_nama: string;
      luas_aktif_ha: string;
      batas_aman_ha: string;
      status_zona: string;
      permintaan_mitra_ton: string;
    }>(
      `SELECT kk.id, kk.komoditas_id, kom.nama AS komoditas_nama,
              kk.luas_aktif_ha, kk.batas_aman_ha, kk.status_zona, kk.permintaan_mitra_ton
       FROM kuota_komoditas kk
       JOIN komoditas kom ON kom.id = kk.komoditas_id
       WHERE kk.kecamatan_id = $1
       ORDER BY (CASE WHEN kk.batas_aman_ha > 0 THEN kk.luas_aktif_ha / kk.batas_aman_ha ELSE 0 END) DESC`,
      [kecamatanUtamaId]
    ),
    getLiveWeatherForKecamatan(kecamatanUtamaId),
  ]);

  const kecamatanUtamaNama = kecRes.rows[0]?.nama ?? cuaca.kecamatanNama;
  const kuotaMapped = kuotaRes.rows.map((k) => {
    const aktif = toNumber(k.luas_aktif_ha);
    const batas = toNumber(k.batas_aman_ha);
    return {
      id: k.id,
      komoditasId: k.komoditas_id,
      komoditas: k.komoditas_nama,
      luasAktifHa: aktif,
      batasAmanHa: batas,
      rasioPersen: batas > 0 ? Math.round((aktif / batas) * 100) : 0,
      statusZona: k.status_zona,
      permintaanMitraTon: toNumber(k.permintaan_mitra_ton),
    };
  });

  const kuotaSorotan =
    kuotaMapped.find((k) => k.statusZona === "waspada" || k.statusZona === "penuh") ??
    kuotaMapped[0] ??
    null;
  const komoditasAman = kuotaMapped.filter((k) => k.statusZona === "aman").slice(0, 3);

  const totalLuasHa = Number(
    lahanList.reduce((acc, l) => acc + l.luasHa, 0).toFixed(2)
  );
  const jumlahPetak = lahanList.length;
  const terverifikasiCount = lahanList.filter(
    (l) => l.statusVerifikasi === "terverifikasi"
  ).length;

  const compMap = new Map<string, number>();
  for (const l of lahanList) {
    const key = l.komoditasAktif || "Belum Ditentukan";
    compMap.set(key, Number(((compMap.get(key) ?? 0) + l.luasHa).toFixed(2)));
  }
  const palette = ["#1E4D16", "#BFD931", "#FFD62F", "#4B5E46"];
  const komposisiKomoditas = Array.from(compMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([label, luas], idx) => ({
      label,
      luasHa: luas,
      pct: totalLuasHa > 0 ? Math.round((luas / totalLuasHa) * 100) : 0,
      color: palette[idx % palette.length]!,
    }));

  const estimasiPanenTon = Number(
    Math.max(
      toNumber(panenRes.rows[0]?.total_volume),
      rencanaList.reduce((acc, r) => acc + r.estimasiHasilTon, 0)
    ).toFixed(1)
  );

  const skorKesiapan =
    jumlahPetak === 0
      ? 45
      : Math.min(
          98,
          Math.round(
            55 +
              (terverifikasiCount / Math.max(1, jumlahPetak)) * 20 +
              (komoditasAman.length > 0 ? 12 : 4) +
              (rencanaList.length > 0 ? 8 : 0)
          )
        );

  const totalPermintaanAmanTon = komoditasAman.reduce(
    (acc, k) => acc + k.permintaanMitraTon,
    0
  );

  return {
    totalLuasHa,
    jumlahPetak,
    kecamatanUtamaId,
    kecamatanUtamaNama,
    estimasiPanenMusimIniTon: estimasiPanenTon,
    skorKesiapan,
    kuotaSorotan,
    komoditasAman,
    totalPermintaanAmanTon,
    komposisiKomoditas,
    cuaca,
    tawaranMasukMenunggu: tawaranList.filter((t) => t.status === "menunggu").length,
    tawaranMasukTerbaru: tawaranList.slice(0, 3),
  };
}

export async function getProyeksiPanenBulanan(userId: string, tahun: number) {
  const result = await query<{
    bulan_index: number;
    bulan_label: string;
    proyeksi_ton: string;
    realisasi_ton: string | null;
    delta_yoy_persen: string;
    is_forecast: boolean;
  }>(
    `SELECT bulan_index, bulan_label, proyeksi_ton, realisasi_ton, delta_yoy_persen, is_forecast
     FROM proyeksi_panen_bulanan
     WHERE user_id = $1 AND tahun = $2
     ORDER BY bulan_index ASC`,
    [userId, tahun]
  );

  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];

  let items = result.rows.map((r) => ({
    bulanIndex: r.bulan_index,
    month: r.bulan_label,
    proyeksiTon: toNumber(r.proyeksi_ton),
    realisasiTon: r.realisasi_ton !== null ? toNumber(r.realisasi_ton) : null,
    deltaYoyPersen: toNumber(r.delta_yoy_persen),
    isForecast: r.is_forecast,
  }));

  if (items.length === 0) {
    const panenMonthly = await query<{ bulan: number; total_ton: string }>(
      `SELECT EXTRACT(MONTH FROM tanggal_panen)::int AS bulan,
              COALESCE(SUM(volume_ton), 0) AS total_ton
       FROM panen
       WHERE user_id = $1 AND EXTRACT(YEAR FROM tanggal_panen)::int = $2 AND status <> 'dibatalkan'
       GROUP BY bulan`,
      [userId, tahun]
    );
    const byMonth = new Map<number, number>();
    for (const r of panenMonthly.rows) {
      byMonth.set(r.bulan, toNumber(r.total_ton));
    }

    items = months.map((label, idx) => {
      const m = idx + 1;
      return {
        bulanIndex: m,
        month: label,
        proyeksiTon: byMonth.get(m) ?? 0,
        realisasiTon: null,
        deltaYoyPersen: 0,
        isForecast: m >= 11,
      };
    });
  }

  const maxTon = Math.max(1, ...items.map((i) => i.proyeksiTon));
  const totalTon = Number(
    items.reduce((sum, i) => sum + i.proyeksiTon, 0).toFixed(1)
  );
  const rataRataTon = Number((totalTon / Math.max(1, items.length)).toFixed(1));

  const nonForecast = items.filter((i) => !i.isForecast);
  const highlightCandidate = (nonForecast.length > 0 ? nonForecast : items).reduce(
    (best, cur) => (cur.proyeksiTon > best.proyeksiTon ? cur : best),
    items[0]!
  );

  return {
    tahun,
    totalTahunanTon: totalTon,
    rataRataBulananTon: rataRataTon,
    highlight: {
      bulan: `${highlightCandidate.month} ${tahun}`,
      proyeksiTon: highlightCandidate.proyeksiTon,
      deltaYoyPersen: highlightCandidate.deltaYoyPersen,
    },
    bars: items.map((item) => ({
      ...item,
      pct: Math.round((item.proyeksiTon / maxTon) * 90),
      isHighlight: item.bulanIndex === highlightCandidate.bulanIndex,
    })),
  };
}
