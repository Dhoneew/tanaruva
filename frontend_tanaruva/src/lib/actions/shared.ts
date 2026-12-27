import { z } from "zod";
import { KECAMATAN_MALANG_33 } from "@/lib/public-data";

export interface DasborActionState {
  status: "idle" | "error" | "success";
  title?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
  data?: Record<string, string | number | boolean>;
}

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function collectFieldErrors(error: z.ZodError): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!map[key]) map[key] = issue.message;
  }
  return map;
}

export function resolveKomoditasSlug(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes("cabai")) return "cabai-rawit";
  if (lower.includes("bawang")) return "bawang-merah";
  if (lower.includes("kubis")) return "kubis-dataran-tinggi";
  if (lower.includes("kentang")) return "kentang-dataran-tinggi";
  if (lower.includes("tomat")) return "tomat-rotasi";
  if (lower.includes("jagung")) return "jagung-pipilan";
  if (lower.includes("padi")) return "padi-sawah";
  return "kubis-dataran-tinggi";
}

export function resolveKecamatanSlug(raw: string): string {
  const lower = raw.toLowerCase();
  const found = KECAMATAN_MALANG_33.find(
    (k) => lower.includes(k.nama.toLowerCase()) || lower.includes(k.id)
  );
  return found?.id ?? "pujon";
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}
