import { z } from "zod";

/**
 * Validasi Unggah Foto Daun & Bukti Lapangan + Pola Presigned URL (Modul 3)
 * - MIME yang diizinkan: image/jpeg, image/png, image/webp
 * - Ukuran maksimal: 5 MB
 * - BFF Next.js (/api/uploads/*) meneruskan JWT HttpOnly ke backend Express,
 *   lalu browser mengunggah biner langsung ke Supabase Storage via XHR PUT.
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

export type PresignedUploadRequest = z.infer<
  typeof presignedUploadRequestSchema
>;

export type UploadStorageMode = "s3_presigned" | "local_simulation";

export interface PresignedUploadResponse {
  fileId: string;
  uploadUrl: string;
  objectKey: string;
  publicPreviewUrl: string;
  expiresInSeconds: number;
  mode: UploadStorageMode;
  requiredHeaders?: Record<string, string>;
}

export interface ConfirmUploadResponse {
  fileId: string;
  objectKey: string;
  sizeBytes: number;
  publicPreviewUrl: string;
  status: "ready";
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export interface UploadProgressOptions {
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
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
 * 1. Meminta Presigned URL unggahan ke BFF Next.js (/api/uploads/presign)
 *    yang meneruskan Bearer JWT secara aman ke backend Tanaruva.
 */
export async function requestPresignedUploadUrl(
  payload: PresignedUploadRequest
): Promise<PresignedUploadResponse> {
  const parsed = presignedUploadRequestSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Data berkas tidak valid."
    );
  }

  const response = await fetch("/api/uploads/presign", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });

  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: PresignedUploadResponse;
  } | null;

  if (!response.ok || !json?.success || !json.data) {
    throw new Error(
      json?.message ??
        "Gagal menyiapkan tautan unggah aman. Pastikan sesi Anda masih aktif."
    );
  }

  return json.data;
}

function sleepAbortable(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Unggahan dibatalkan.", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Unggahan dibatalkan.", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * 2. Mengunggah berkas langsung dari browser ke Supabase Storage S3 via XHR PUT
 *    dengan dukungan progress bar real-time (xhr.upload.onprogress) & AbortSignal.
 */
export async function uploadFileToPresignedUrl(
  file: File,
  presigned: PresignedUploadResponse,
  options?: UploadProgressOptions
): Promise<{
  fileId: string;
  objectKey: string;
  previewUrl: string;
  mode: UploadStorageMode;
  isBlobPreview: boolean;
}> {
  const check = validateImageFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const { onProgress, signal } = options ?? {};

  if (presigned.mode === "local_simulation") {
    onProgress?.(35);
    await sleepAbortable(140, signal);
    onProgress?.(78);
    await sleepAbortable(140, signal);
    onProgress?.(100);

    const localPreviewUrl =
      typeof URL !== "undefined"
        ? URL.createObjectURL(file)
        : presigned.publicPreviewUrl;

    return {
      fileId: presigned.fileId,
      objectKey: presigned.objectKey,
      previewUrl: localPreviewUrl,
      mode: "local_simulation",
      isBlobPreview: localPreviewUrl.startsWith("blob:"),
    };
  }

  await new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Unggahan dibatalkan.", "AbortError"));
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", presigned.uploadUrl);
    xhr.setRequestHeader(
      "Content-Type",
      presigned.requiredHeaders?.["Content-Type"] ?? file.type
    );

    const onAbort = () => {
      xhr.abort();
    };
    signal?.addEventListener("abort", onAbort, { once: true });

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(
          100,
          Math.max(1, Math.round((event.loaded / event.total) * 100))
        );
        onProgress?.(pct);
      }
    };

    xhr.onload = () => {
      signal?.removeEventListener("abort", onAbort);
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(
          new Error(
            `Cloud Storage menolak unggahan (HTTP ${xhr.status}). Periksa kebijakan bucket atau koneksi Anda.`
          )
        );
      }
    };

    xhr.onerror = () => {
      signal?.removeEventListener("abort", onAbort);
      reject(
        new Error(
          "Koneksi ke Cloud Storage terputus saat mengunggah gambar. Coba beberapa saat lagi."
        )
      );
    };

    xhr.onabort = () => {
      signal?.removeEventListener("abort", onAbort);
      reject(new DOMException("Unggahan dibatalkan oleh pengguna.", "AbortError"));
    };

    xhr.send(file);
  });

  return {
    fileId: presigned.fileId,
    objectKey: presigned.objectKey,
    previewUrl: presigned.publicPreviewUrl,
    mode: "s3_presigned",
    isBlobPreview: false,
  };
}

/**
 * 3. Konfirmasi pasca-upload: backend memverifikasi ukuran aktual via HeadObject
 *    dan menandai metadata berkas menjadi status "ready".
 */
export async function confirmUploadedFile(
  fileId: string
): Promise<ConfirmUploadResponse> {
  const response = await fetch(`/api/uploads/${fileId}/confirm`, {
    method: "POST",
    credentials: "same-origin",
  });

  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: ConfirmUploadResponse;
  } | null;

  if (!response.ok || !json?.success || !json.data) {
    throw new Error(
      json?.message ?? "Gagal memverifikasi berkas unggahan di server."
    );
  }

  return json.data;
}

/**
 * 4. Penghapusan anti-file yatim: backend menghapus objek di Supabase Storage
 *    lebih dulu, lalu menghapus baris metadata di database.
 */
export async function deleteUploadedFile(fileId: string): Promise<void> {
  const response = await fetch(`/api/uploads/${fileId}`, {
    method: "DELETE",
    credentials: "same-origin",
  });

  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;

  if (!response.ok || !json?.success) {
    throw new Error(
      json?.message ?? "Gagal menghapus berkas foto dari penyimpanan."
    );
  }
}
