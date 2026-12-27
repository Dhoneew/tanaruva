import { z } from "zod";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const presignUploadBodySchema = z.object({
  fileName: z
    .string()
    .trim()
    .min(1, "Nama berkas tidak valid.")
    .max(180, "Nama berkas terlalu panjang."),
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES, {
    error: "Format berkas harus JPG, PNG, atau WebP.",
  }),
  sizeBytes: z.coerce
    .number()
    .int()
    .positive("Ukuran berkas tidak valid.")
    .max(MAX_UPLOAD_SIZE_BYTES, "Ukuran berkas melebihi batas maksimal 5 MB."),
  category: z.enum(["foto_daun", "bukti_lahan", "profil_organisasi"]),
});

export type PresignUploadBody = z.infer<typeof presignUploadBodySchema>;
