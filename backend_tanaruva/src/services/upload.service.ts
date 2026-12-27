import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { query } from "../config/db";
import { env } from "../config/env";
import { AppError } from "../utils/errors";
import {
  MAX_UPLOAD_SIZE_BYTES,
  type PresignUploadBody,
} from "../validators/upload.validator";

const MIME_TO_EXT: Record<PresignUploadBody["mimeType"], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

let cachedS3Client: S3Client | null | undefined;

export function createS3Client(): S3Client | null {
  if (!env.isS3Configured) return null;
  if (cachedS3Client) return cachedS3Client;

  cachedS3Client = new S3Client({
    region: env.S3_REGION || "ap-southeast-1",
    ...(env.S3_ENDPOINT ? { endpoint: env.S3_ENDPOINT } : {}),
    // Wajib untuk kompatibilitas Supabase Storage S3 & mencegah mismatch checksum browser PUT
    forcePathStyle: true,
    maxAttempts: 3,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
  });

  return cachedS3Client;
}

/**
 * Menyusun URL publik objek:
 * 1) Menggunakan CDN_BASE_URL jika diisi eksplisit.
 * 2) Otomatis menurunkan URL publik bucket Supabase jika S3_ENDPOINT mengarah ke *.supabase.co.
 * 3) Fallback ke path preview internal selama masih dalam mode simulasi lokal.
 */
export function resolvePublicPreviewUrl(objectKey: string, fileId: string): string {
  if (env.CDN_BASE_URL) {
    return `${env.CDN_BASE_URL.replace(/\/$/, "")}/${objectKey}`;
  }

  if (env.S3_ENDPOINT && env.S3_BUCKET) {
    const supabaseRefMatch = env.S3_ENDPOINT.match(
      /^https:\/\/([a-z0-9-]+)\.(?:storage\.)?supabase\.co\//i
    );
    if (supabaseRefMatch?.[1]) {
      return `https://${supabaseRefMatch[1]}.supabase.co/storage/v1/object/public/${env.S3_BUCKET}/${objectKey}`;
    }
  }

  return `/api/uploads/preview/${fileId}`;
}

/**
 * Modul 3 — Penerbitan Presigned URL (Supabase Storage S3 / R2 / S3):
 * - Validasi auth, allowlist MIME, batas 5 MB sebelum tanda tangan terbit.
 * - Object key dibentuk server: uploads/{category}/{userId}/{uuid}.{ext}
 * - Content-Type ikut ditandatangani, masa berlaku singkat 60 detik.
 */
export async function createPresignedUpload(
  userId: string,
  input: PresignUploadBody
) {
  const ext = MIME_TO_EXT[input.mimeType];
  const objectKey = `uploads/${input.category}/${userId}/${randomUUID()}.${ext}`;
  const expiresInSeconds = 60;

  const inserted = await query<{ id: string }>(
    `INSERT INTO uploaded_files (
       user_id, object_key, original_name, mime_type, size_bytes, category, status
     )
     VALUES ($1, $2, $3, $4, $5, $6, 'pending')
     RETURNING id`,
    [
      userId,
      objectKey,
      input.fileName,
      input.mimeType,
      input.sizeBytes,
      input.category,
    ]
  );

  const fileId = inserted.rows[0]?.id;
  if (!fileId) {
    throw new Error("Gagal mencatat metadata unggahan.");
  }

  const s3 = createS3Client();
  let uploadUrl: string;
  let mode: "s3_presigned" | "local_simulation" = "local_simulation";

  if (s3) {
    const command = new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: objectKey,
      ContentType: input.mimeType,
    });
    uploadUrl = await getSignedUrl(s3, command, { expiresIn: expiresInSeconds });
    mode = "s3_presigned";
  } else {
    uploadUrl = `https://storage.tanaruva.local/presigned/${objectKey}?expires=${expiresInSeconds}`;
  }

  const publicPreviewUrl = resolvePublicPreviewUrl(objectKey, fileId);

  return {
    fileId,
    uploadUrl,
    objectKey,
    publicPreviewUrl,
    expiresInSeconds,
    mode,
    requiredHeaders: {
      "Content-Type": input.mimeType,
    },
  };
}

/**
 * Daftar berkas terkonfirmasi milik user aktif (ABAC: user_id = $1).
 */
export async function listUploadedFiles(userId: string, category?: string) {
  const params: unknown[] = [userId];
  let filterSql = "";
  if (category) {
    params.push(category);
    filterSql = "AND category = $2";
  }

  const res = await query<{
    id: string;
    object_key: string;
    original_name: string;
    mime_type: string;
    size_bytes: number;
    category: string;
    status: string;
    created_at: string;
  }>(
    `SELECT id, object_key, original_name, mime_type, size_bytes, category, status, created_at
     FROM uploaded_files
     WHERE user_id = $1 AND status = 'ready' ${filterSql}
     ORDER BY created_at DESC
     LIMIT 20`,
    params
  );

  return res.rows.map((row) => ({
    fileId: row.id,
    objectKey: row.object_key,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    category: row.category,
    status: row.status,
    publicPreviewUrl: resolvePublicPreviewUrl(row.object_key, row.id),
    createdAt: row.created_at,
  }));
}

/**
 * Konfirmasi pasca-upload (verifikasi ukuran asli via HeadObject saat S3 aktif).
 */
export async function confirmUploadedFile(fileId: string, userId: string) {
  const found = await query<{
    id: string;
    object_key: string;
    mime_type: string;
    size_bytes: number;
    status: string;
  }>(
    "SELECT id, object_key, mime_type, size_bytes, status FROM uploaded_files WHERE id = $1 AND user_id = $2",
    [fileId, userId]
  );

  const row = found.rows[0];
  if (!row) {
    throw new AppError(404, "FILE_NOT_FOUND", "Berkas unggahan tidak ditemukan.");
  }

  let verifiedSizeBytes = row.size_bytes;
  const s3 = createS3Client();
  if (s3) {
    let head;
    try {
      head = await s3.send(
        new HeadObjectCommand({ Bucket: env.S3_BUCKET, Key: row.object_key })
      );
    } catch {
      throw new AppError(
        400,
        "UPLOAD_OBJECT_MISSING",
        "Objek berkas belum diterima di Cloud Storage. Ulangi proses unggah."
      );
    }

    const actualSize = head.ContentLength ?? 0;
    if (actualSize <= 0 || actualSize > MAX_UPLOAD_SIZE_BYTES) {
      await s3.send(
        new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: row.object_key })
      );
      await query("DELETE FROM uploaded_files WHERE id = $1", [fileId]);
      throw new AppError(
        400,
        "UPLOAD_SIZE_VIOLATION",
        "Ukuran berkas aktual tidak valid atau melebihi batas 5 MB."
      );
    }
    verifiedSizeBytes = actualSize;
  }

  await query(
    "UPDATE uploaded_files SET status = 'ready', size_bytes = $3 WHERE id = $1 AND user_id = $2",
    [fileId, userId, verifiedSizeBytes]
  );

  return {
    fileId: row.id,
    objectKey: row.object_key,
    sizeBytes: verifiedSizeBytes,
    publicPreviewUrl: resolvePublicPreviewUrl(row.object_key, row.id),
    status: "ready",
  };
}

/**
 * Penghapusan anti-file yatim (Modul 3 slide 20):
 * 1) Cek kepemilikan userId (cegah IDOR)
 * 2) Hapus objek di storage DULU
 * 3) Baru hapus baris di database
 */
export async function deleteUploadedFile(fileId: string, userId: string) {
  const found = await query<{ id: string; object_key: string }>(
    "SELECT id, object_key FROM uploaded_files WHERE id = $1 AND user_id = $2",
    [fileId, userId]
  );

  const row = found.rows[0];
  if (!row) {
    throw new AppError(404, "FILE_NOT_FOUND", "Berkas unggahan tidak ditemukan.");
  }

  const s3 = createS3Client();
  if (s3) {
    try {
      await s3.send(
        new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: row.object_key })
      );
    } catch (error) {
      await query("UPDATE uploaded_files SET status = 'failed_delete' WHERE id = $1", [
        fileId,
      ]);
      throw error;
    }
  }

  await query("DELETE FROM uploaded_files WHERE id = $1 AND user_id = $2", [
    fileId,
    userId,
  ]);

  return { deleted: true, fileId, objectKey: row.object_key };
}
