import dns from "node:dns";
import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "../src/config/env";
import { createS3Client, resolvePublicPreviewUrl } from "../src/services/upload.service";

dns.setDefaultResultOrder("ipv4first");

// Gambar PNG 1x1 transparan minimal (68 byte) untuk uji koneksi Presigned PUT
const SAMPLE_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

async function main() {
  if (!env.isS3Configured) {
    console.log(
      "[storage:test] S3_BUCKET / S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY belum diisi di .env."
    );
    console.log(
      "[storage:test] Saat ini backend berjalan pada mode simulasi lokal aman. Isi kredensial Supabase Storage di backend_tanaruva/.env lalu jalankan ulang npm run storage:test."
    );
    process.exit(0);
  }

  const s3 = createS3Client();
  if (!s3) {
    throw new Error("Gagal menginisialisasi S3Client.");
  }

  const testKey = `uploads/foto_daun/healthcheck-${Date.now()}.png`;
  const pngBuffer = Buffer.from(SAMPLE_PNG_BASE64, "base64");

  console.log(`[storage:test] Menguji bucket "${env.S3_BUCKET}" di ${env.S3_ENDPOINT}...`);

  // 1. Terbitkan Presigned PUT URL
  const putCommand = new PutObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: testKey,
    ContentType: "image/png",
  });
  const presignedUrl = await getSignedUrl(s3, putCommand, { expiresIn: 60 });
  console.log("[1/4] Presigned PUT URL berhasil diterbitkan.");

  // 2. Unggah langsung via HTTP PUT (meniru perilaku browser)
  const putRes = await fetch(presignedUrl, {
    method: "PUT",
    headers: { "Content-Type": "image/png" },
    body: pngBuffer,
  });
  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`HTTP PUT gagal (${putRes.status}): ${errText}`);
  }
  console.log("[2/4] Direct PUT upload ke Supabase Storage sukses (HTTP " + putRes.status + ").");

  // 3. Verifikasi HeadObject (ukuran asli) + cek URL publik
  const head = await s3.send(
    new HeadObjectCommand({ Bucket: env.S3_BUCKET, Key: testKey })
  );
  console.log(
    `[3/4] HeadObject terverifikasi (ContentLength=${head.ContentLength} byte, ContentType=${head.ContentType}).`
  );

  const publicUrl = resolvePublicPreviewUrl(testKey, "healthcheck");
  if (publicUrl.startsWith("http")) {
    const pubRes = await fetch(publicUrl, { method: "HEAD" });
    console.log(
      `[3b/4] Cek akses Public URL (${publicUrl}): HTTP ${pubRes.status} ${pubRes.ok ? "OK" : "(Pastikan bucket disetel Public)"}`
    );
  }

  // 4. Hapus objek uji (anti-file yatim)
  await s3.send(new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: testKey }));
  console.log("[4/4] DeleteObject cleanup selesai. Koneksi Supabase Storage 100% siap!");
}

main().catch((err) => {
  console.error("[storage:test] GAGAL:", err instanceof Error ? err.message : err);
  if (err instanceof Error && "cause" in err && err.cause) {
    console.error("[storage:test] CAUSE:", err.cause);
  }
  process.exit(1);
});
