import { z } from "zod";

/**
 * Validasi Unggah Foto Daun & Bukti Lapangan + Pola Presigned URL
 * Selaras dengan aturan Board 13089:
 * - MIME yang diizinkan: image/jpeg, image/png, image/webp
 * - Ukuran maksimal: 5 MB
 */
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const presignedUploadRequestSchema = z.object({
  fileName: z
    .string()
    .trim()
    .min(1, "Nama berkas tidak valid.")
    .max(180, "Nama berkas terlalu panjang."),
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES, {
    error: "Format berkas harus JPG, PNG, atau WebP.",
  }),
  sizeBytes: z
    .number()
    .int()
    .positive("Ukuran berkas tidak valid.")
    .max(
      MAX_UPLOAD_SIZE_BYTES,
      "Ukuran berkas melebihi batas maksimal 5 MB."
    ),
  category: z.enum(["foto_daun", "bukti_lahan", "profil_organisasi"]),
});

export type PresignedUploadRequest = z.infer<typeof presignedUploadRequestSchema>;

export interface PresignedUploadResponse {
  uploadUrl: string;
  objectKey: string;
  publicPreviewUrl: string;
  expiresInSeconds: number;
  isMock: boolean;
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validasi cepat di sisi klien (browser) sebelum meminta Presigned URL ke server.
 */
export function validateImageFile(file: File): FileValidationResult {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(file.type as AllowedImageMimeType)
  ) {
    return {
      valid: false,
      error: "Format foto tidak didukung. Gunakan file JPG, PNG, atau WebP.",
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: "Berkas gambar kosong dan tidak dapat diunggah.",
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2).replace(".", ",");
    return {
      valid: false,
      error: `Ukuran foto ${sizeMb} MB melebihi batas maksimal 5 MB.`,
    };
  }

  return { valid: true };
}

/**
 * Meminta Presigned URL unggahan ke API backend (atau fallback mock lokal
 * selama frontend berjalan mandiri sebelum backend terhubung).
 */
export async function requestPresignedUploadUrl(
  payload: PresignedUploadRequest
): Promise<PresignedUploadResponse> {
  const parsed = presignedUploadRequestSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Data berkas tidak valid.");
  }

  const endpoint = process.env.NEXT_PUBLIC_UPLOAD_SIGN_ENDPOINT;
  if (endpoint) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });

    if (!response.ok) {
      throw new Error("Gagal menyiapkan tautan unggah aman. Coba beberapa saat lagi.");
    }

    const data = (await response.json()) as Omit<PresignedUploadResponse, "isMock">;
    return { ...data, isMock: false };
  }

  // Fallback mock presigned URL (aman untuk pengujian UI Fase 1–5 sebelum backend siap)
  const sanitized = parsed.data.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const objectKey = `tanaruva/${parsed.data.category}/${Date.now()}-${sanitized}`;

  return {
    uploadUrl: `https://storage.tanaruva.local/presigned/${objectKey}`,
    objectKey,
    publicPreviewUrl: `/images/tanaruva-logo.png`,
    expiresInSeconds: 300,
    isMock: true,
  };
}

/**
 * Mengunggah berkas langsung ke Object Storage menggunakan Presigned PUT URL.
 */
export async function uploadFileToPresignedUrl(
  file: File,
  presigned: PresignedUploadResponse
): Promise<{ objectKey: string; previewUrl: string }> {
  const check = validateImageFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  if (presigned.isMock) {
    const localPreviewUrl =
      typeof URL !== "undefined" ? URL.createObjectURL(file) : presigned.publicPreviewUrl;
    return {
      objectKey: presigned.objectKey,
      previewUrl: localPreviewUrl,
    };
  }

  const uploadResponse = await fetch(presigned.uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    throw new Error("Gagal mengunggah gambar ke penyimpanan. Periksa koneksi Anda.");
  }

  return {
    objectKey: presigned.objectKey,
    previewUrl: presigned.publicPreviewUrl,
  };
}
