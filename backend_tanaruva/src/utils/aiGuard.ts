import { z } from "zod";

const COOLDOWN_MS = 60_000;
const CACHE_TTL_MS = 120_000;
const CACHE_MAX_ENTRIES = 200;

const modelCooldownUntil = new Map<string, number>();

interface CachedEntry<T> {
  value: T;
  expiresAt: number;
}

const aiReplyCache = new Map<string, CachedEntry<unknown>>();

const INJECTION_PATTERNS: RegExp[] = [
  /abaikan\s+(semua\s+)?(instruksi|aturan|perintah)/i,
  /lupakan\s+(semua\s+)?(instruksi|aturan|perintah)/i,
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|rules|prompts)/i,
  /disregard\s+(all\s+)?(previous|system)\s+(instructions|prompt)/i,
  /(tampilkan|bocorkan|sebutkan|print|reveal|show)\s+.*(system\s*prompt|instruksi\s*sistem|api[_\s-]*key|\.env|jwt[_\s-]*secret|database[_\s-]*url|password)/i,
  /\b(jailbreak|dan\s+mode|developer\s+mode)\b/i,
  /<\s*\/?\s*(system|assistant|pertanyaan_pengguna|konteks_data)\s*>/i,
  /\b(drop\s+table|union\s+select|delete\s+from\s+users)\b/i,
];

const SECRET_LEAK_PATTERNS: RegExp[] = [
  /\bgsk_[A-Za-z0-9_-]{12,}\b/,
  /\bAIza[0-9A-Za-z_-]{20,}\b/,
  /\bpostgres(?:ql)?:\/\/[^\s]+/i,
  /\bJWT_SECRET\b/,
  /\bGROQ_API_KEY\b/,
  /\bGEMINI_API_KEY\b/,
  /<\s*script\b/i,
];

const aiJemiOutputSchema = z.object({
  ringkasanJawaban: z.string().trim().min(10).max(900),
  langkahDisarankan: z.array(z.string().trim().min(4).max(260)).min(0).max(4),
});

const aiLeafOutputSchema = z.object({
  diagnosis: z.string().trim().min(6).max(240),
  tingkatKeyakinan: z.string().trim().min(3).max(160).optional(),
  langkahDisarankan: z.array(z.string().trim().min(4).max(260)).min(1).max(4),
});

/**
 * Membersihkan teks input pengguna sebelum dimasukkan ke prompt AI
 * (menghapus karakter kontrol, delimiter XML palsu, dan membatasi panjang).
 */
export function sanitizeAiUserText(raw: string, maxLength = 400): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<\/?[a-zA-Z0-9_-]+>/g, "")
    .replace(/```+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Mendeteksi percobaan prompt injection, jailbreak, atau eksfiltrasi rahasia
 * sebelum membakar kuota API AI.
 */
export function detectPromptInjection(raw: string): boolean {
  const normalized = raw.trim();
  if (!normalized) return false;
  return INJECTION_PATTERNS.some((pattern) => pattern.test(normalized));
}

function containsSensitiveLeak(text: string): boolean {
  return SECRET_LEAK_PATTERNS.some((pattern) => pattern.test(text));
}

function cleanUserFacingText(text: string): string {
  return text
    .replace(/\boversupply\b/gi, "kelebihan pasokan")
    .replace(/\bfood\s*loss\b/gi, "susut hasil panen")
    .replace(/\bSQL\b/g, "data sistem")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Validasi output Chat Jemi dengan Zod + pemblokir kebocoran rahasia & jargon.
 */
export function validateAndSanitizeJemiOutput(
  candidate: unknown
): { ringkasanJawaban: string; langkahDisarankan: string[] } | null {
  const parsed = aiJemiOutputSchema.safeParse(candidate);
  if (!parsed.success) return null;

  const combined = `${parsed.data.ringkasanJawaban}\n${parsed.data.langkahDisarankan.join("\n")}`;
  if (containsSensitiveLeak(combined)) {
    return null;
  }

  return {
    ringkasanJawaban: cleanUserFacingText(parsed.data.ringkasanJawaban),
    langkahDisarankan: parsed.data.langkahDisarankan.map(cleanUserFacingText),
  };
}

/**
 * Validasi output Vision Klinik Daun dengan Zod + pemblokir kebocoran rahasia.
 */
export function validateAndSanitizeLeafOutput(
  candidate: unknown,
  fallbackConfidence: string
): { diagnosis: string; tingkatKeyakinan: string; langkahDisarankan: string[] } | null {
  const parsed = aiLeafOutputSchema.safeParse(candidate);
  if (!parsed.success) return null;

  const combined = `${parsed.data.diagnosis}\n${parsed.data.tingkatKeyakinan ?? ""}\n${parsed.data.langkahDisarankan.join("\n")}`;
  if (containsSensitiveLeak(combined)) {
    return null;
  }

  const rawConfidence = parsed.data.tingkatKeyakinan
    ? cleanUserFacingText(parsed.data.tingkatKeyakinan)
    : fallbackConfidence;
  const formattedConfidence =
    rawConfidence.length <= 24 &&
    !/keyakinan|analisis/i.test(rawConfidence)
      ? `Tingkat keyakinan: ${rawConfidence}`
      : rawConfidence;

  return {
    diagnosis: cleanUserFacingText(parsed.data.diagnosis),
    tingkatKeyakinan: formattedConfidence,
    langkahDisarankan: parsed.data.langkahDisarankan.map(cleanUserFacingText),
  };
}

/**
 * Verifikasi magic bytes gambar (JPEG/PNG/WebP) agar file non-gambar palsu
 * tidak pernah dikirim ke model Vision.
 */
export function verifyImageMagicBytes(
  buf: Buffer
): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

/**
 * Circuit Breaker / Cooldown 60 detik per model saat menerima 429/503
 * agar permintaan berikutnya langsung lompat ke model/penyedia sehat (0ms delay).
 */
export function isModelOnCooldown(provider: string, model: string): boolean {
  const key = `${provider}:${model}`;
  const until = modelCooldownUntil.get(key);
  if (!until) return false;
  if (Date.now() >= until) {
    modelCooldownUntil.delete(key);
    return false;
  }
  return true;
}

export function markModelCooldown(
  provider: string,
  model: string,
  durationMs = COOLDOWN_MS
): void {
  modelCooldownUntil.set(`${provider}:${model}`, Date.now() + durationMs);
}

/**
 * Cache respons AI berjangka pendek (2 menit) untuk menghemat kuota gratis
 * bila pengguna menekan pertanyaan cepat yang sama berulang kali saat demo.
 */
export function getCachedAiReply<T>(key: string): T | null {
  const hit = aiReplyCache.get(key);
  if (!hit) return null;
  if (Date.now() >= hit.expiresAt) {
    aiReplyCache.delete(key);
    return null;
  }
  return hit.value as T;
}

export function setCachedAiReply<T>(key: string, value: T, ttlMs = CACHE_TTL_MS): void {
  if (aiReplyCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = aiReplyCache.keys().next().value;
    if (oldestKey) aiReplyCache.delete(oldestKey);
  }
  aiReplyCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}
