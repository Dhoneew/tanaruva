import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    DATABASE_URL: z
      .string()
      .trim()
      .min(1, "DATABASE_URL wajib diisi di berkas .env.")
      .refine(
        (val) => val.startsWith("postgres://") || val.startsWith("postgresql://"),
        "DATABASE_URL harus menggunakan protokol postgresql:// atau postgres://"
      ),
    DB_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
    JWT_SECRET: z
      .string()
      .trim()
      .min(16, "JWT_SECRET minimal 16 karakter (disarankan >= 32 karakter)."),
    JWT_EXPIRES_IN: z.string().trim().default("7d"),
    CORS_ORIGINS: z
      .string()
      .trim()
      .default("http://localhost:3000,http://127.0.0.1:3000"),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900_000),
    RATE_LIMIT_MAX: z.coerce.number().int().min(10).default(1000),
    TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(1),
    S3_BUCKET: z.string().trim().optional().default(""),
    S3_REGION: z.string().trim().optional().default("auto"),
    S3_ENDPOINT: z.string().trim().optional().default(""),
    S3_ACCESS_KEY_ID: z.string().trim().optional().default(""),
    S3_SECRET_ACCESS_KEY: z.string().trim().optional().default(""),
    CDN_BASE_URL: z.string().trim().optional().default(""),
    GOOGLE_CLIENT_ID: z.string().trim().optional().default(""),
    GROQ_API_KEY: z.string().trim().optional().default(""),
    GROQ_MODEL: z.string().trim().optional().default("openai/gpt-oss-120b"),
    GEMINI_API_KEY: z.string().trim().optional().default(""),
    GEMINI_MODEL: z.string().trim().optional().default("gemini-3.5-flash-lite"),
    PEMANTAU_MASTER_EMAILS: z.string().trim().optional().default(""),
  })
  .superRefine((data, ctx) => {
    const origins = data.CORS_ORIGINS.split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (data.NODE_ENV === "production") {
      if (data.JWT_SECRET.length < 32) {
        ctx.addIssue({
          code: "custom",
          path: ["JWT_SECRET"],
          message: "JWT_SECRET di produksi wajib minimal 32 karakter.",
        });
      }
      if (origins.includes("*")) {
        ctx.addIssue({
          code: "custom",
          path: ["CORS_ORIGINS"],
          message: "CORS_ORIGINS di produksi tidak boleh menggunakan wildcard (*).",
        });
      }
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".") || "ENV"}: ${issue.message}`)
    .join("\n");
  throw new Error(`Konfigurasi environment tidak valid saat startup:\n${formatted}`);
}

export const env = {
  ...parsed.data,
  corsOriginList: parsed.data.CORS_ORIGINS.split(",")
    .map((item) => item.trim())
    .filter(Boolean),
  isS3Configured: Boolean(
    parsed.data.S3_BUCKET &&
      parsed.data.S3_ACCESS_KEY_ID &&
      parsed.data.S3_SECRET_ACCESS_KEY
  ),
  isGoogleOAuthConfigured: Boolean(parsed.data.GOOGLE_CLIENT_ID),
  isGroqConfigured: Boolean(parsed.data.GROQ_API_KEY),
  isGeminiConfigured: Boolean(parsed.data.GEMINI_API_KEY),
  pemantauMasterEmailList: parsed.data.PEMANTAU_MASTER_EMAILS.split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean),
} as const;
