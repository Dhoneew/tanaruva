/**
 * Layanan Cuaca Wilayah Live via Open-Meteo (Gratis, Tanpa API Key)
 * Menyediakan suhu (°C), kelembapan relatif (% RH), dan ringkasan kondisi cuaca
 * untuk seluruh 33 kecamatan di Kabupaten Malang dengan cache memori 15 menit.
 */

export interface LiveWeatherSnapshot {
  kecamatanId: string;
  kecamatanNama: string;
  suhuC: number;
  kelembapanRh: number;
  kondisi: string;
  sumber: "open-meteo" | "estimasi-wilayah";
  diperbaruiIso: string;
}

const KECAMATAN_COORDS: Record<string, { nama: string; lat: number; lon: number }> = {
  pujon: { nama: "Pujon", lat: -7.848, lon: 112.467 },
  ngantang: { nama: "Ngantang", lat: -7.849, lon: 112.371 },
  kasembon: { nama: "Kasembon", lat: -7.801, lon: 112.319 },
  dau: { nama: "Dau", lat: -7.926, lon: 112.567 },
  karangploso: { nama: "Karangploso", lat: -7.887, lon: 112.605 },
  singosari: { nama: "Singosari", lat: -7.893, lon: 112.665 },
  lawang: { nama: "Lawang", lat: -7.835, lon: 112.695 },
  jabung: { nama: "Jabung", lat: -7.949, lon: 112.747 },
  pakis: { nama: "Pakis", lat: -7.963, lon: 112.712 },
  tumpang: { nama: "Tumpang", lat: -8.006, lon: 112.762 },
  poncokusumo: { nama: "Poncokusumo", lat: -8.053, lon: 112.796 },
  wajak: { nama: "Wajak", lat: -8.106, lon: 112.734 },
  tajinan: { nama: "Tajinan", lat: -8.067, lon: 112.696 },
  bululawang: { nama: "Bululawang", lat: -8.089, lon: 112.641 },
  pakisaji: { nama: "Pakisaji", lat: -8.069, lon: 112.596 },
  wagir: { nama: "Wagir", lat: -8.001, lon: 112.559 },
  ngajum: { nama: "Ngajum", lat: -8.081, lon: 112.521 },
  wonosari: { nama: "Wonosari", lat: -8.037, lon: 112.501 },
  kromengan: { nama: "Kromengan", lat: -8.122, lon: 112.507 },
  kepanjen: { nama: "Kepanjen", lat: -8.131, lon: 112.573 },
  gondanglegi: { nama: "Gondanglegi", lat: -8.174, lon: 112.634 },
  pagelaran: { nama: "Pagelaran", lat: -8.187, lon: 112.602 },
  turen: { nama: "Turen", lat: -8.169, lon: 112.697 },
  dampit: { nama: "Dampit", lat: -8.213, lon: 112.749 },
  tirtoyudo: { nama: "Tirtoyudo", lat: -8.251, lon: 112.838 },
  ampelgading: { nama: "Ampelgading", lat: -8.235, lon: 112.905 },
  sumbermanjingwetan: { nama: "Sumbermanjing Wetan", lat: -8.318, lon: 112.707 },
  gedangan: { nama: "Gedangan", lat: -8.328, lon: 112.634 },
  bantur: { nama: "Bantur", lat: -8.316, lon: 112.581 },
  pagak: { nama: "Pagak", lat: -8.268, lon: 112.517 },
  kalipare: { nama: "Kalipare", lat: -8.214, lon: 112.467 },
  donmul: { nama: "Donomulyo", lat: -8.299, lon: 112.437 },
  donomulyo: { nama: "Donomulyo", lat: -8.299, lon: 112.437 },
  sumberpucung: { nama: "Sumberpucung", lat: -8.157, lon: 112.482 },
};

const CACHE_TTL_MS = 15 * 60 * 1000;
const weatherCache = new Map<string, { expiresAt: number; data: LiveWeatherSnapshot }>();

function describeWmoCode(code: number): string {
  if (code === 0) return "cerah";
  if (code <= 2) return "cerah berawan";
  if (code === 3) return "berawan";
  if (code === 45 || code === 48) return "berkabut";
  if (code >= 51 && code <= 57) return "gerimis ringan";
  if (code >= 61 && code <= 65) return "hujan ringan";
  if (code >= 80 && code <= 82) return "hujan lokal";
  if (code >= 95) return "hujan disertai petir";
  return "berawan tipis";
}

export async function getLiveWeatherForKecamatan(
  kecamatanId: string
): Promise<LiveWeatherSnapshot> {
  const key = kecamatanId.toLowerCase().trim() || "pujon";
  const coord = KECAMATAN_COORDS[key] ?? KECAMATAN_COORDS.pujon!;

  const cached = weatherCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${coord.lat}&longitude=${coord.lon}` +
      `&current=temperature_2m,relative_humidity_2m,weather_code&timezone=Asia%2FJakarta`;

    const res = await fetch(url, {
      signal: AbortSignal.timeout(2500),
      headers: { Accept: "application/json" },
    });

    if (res.ok) {
      const json = (await res.json()) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          weather_code?: number;
          time?: string;
        };
      };

      const temp = json.current?.temperature_2m;
      const rh = json.current?.relative_humidity_2m;
      const code = json.current?.weather_code ?? 2;

      if (typeof temp === "number" && typeof rh === "number") {
        const data: LiveWeatherSnapshot = {
          kecamatanId: key,
          kecamatanNama: coord.nama,
          suhuC: Math.round(temp),
          kelembapanRh: Math.round(rh),
          kondisi: describeWmoCode(code),
          sumber: "open-meteo",
          diperbaruiIso: json.current?.time ?? new Date().toISOString(),
        };
        weatherCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, data });
        return data;
      }
    }
  } catch {
    // Fallback aman bila offline / timeout
  }

  const isDataranTinggi = ["pujon", "ngantang", "poncokusumo", "dau", "tumpang"].includes(
    key
  );
  return {
    kecamatanId: key,
    kecamatanNama: coord.nama,
    suhuC: isDataranTinggi ? 21 : 27,
    kelembapanRh: isDataranTinggi ? 82 : 74,
    kondisi: isDataranTinggi ? "berawan sejuk" : "cerah berawan",
    sumber: "estimasi-wilayah",
    diperbaruiIso: new Date().toISOString(),
  };
}
