import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";
import request from "supertest";

// Atur variabel environment khusus test sebelum memuat app
process.env.NODE_ENV = "test";
process.env.DATABASE_URL =
  process.env.DATABASE_URL ?? "postgresql://postgres:test@localhost:5432/tanaruva";
process.env.JWT_SECRET =
  process.env.JWT_SECRET ?? "tanaruva-test-jwt-secret-minimal-32-karakter";
process.env.CORS_ORIGINS = "http://localhost:3000";

async function loadApp() {
  const mod = await import("../src/app");
  return mod.app;
}

test("Route tidak ditemukan -> 404 dengan amplop error + X-Request-Id", async () => {
  const app = await loadApp();
  const res = await request(app).get("/api/rute-tidak-ada");

  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, "ROUTE_NOT_FOUND");
  assert.ok(typeof res.body.error.requestId === "string" && res.body.error.requestId.length > 0);
  assert.equal(res.headers["x-request-id"], res.body.error.requestId);
  assert.equal(res.headers["x-powered-by"], undefined);
  assert.equal(res.headers["x-content-type-options"], "nosniff");
});

test("Error tak terduga -> 500 INTERNAL tanpa membocorkan stack trace", async () => {
  const app = await loadApp();
  const res = await request(app).get("/api/_test-boom");

  assert.equal(res.status, 500);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, "INTERNAL");
  assert.equal(res.body.error.message, "Terjadi kesalahan di server");
  const serialized = JSON.stringify(res.body);
  assert.ok(!serialized.includes("stack"));
  assert.ok(!serialized.includes("db_secret"));
});

test("Endpoint terproteksi tanpa token -> 401 AUTH_UNAUTHORIZED", async () => {
  const app = await loadApp();
  const res = await request(app).get("/api/lahan");

  assert.equal(res.status, 401);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, "AUTH_UNAUTHORIZED");
});

test("Token JWT tidak valid -> 403 AUTH_TOKEN_INVALID", async () => {
  const app = await loadApp();
  const res = await request(app)
    .get("/api/lahan")
    .set("Authorization", "Bearer token-palsu-tidak-sah");

  assert.equal(res.status, 403);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, "AUTH_TOKEN_INVALID");
});

test("RBAC lintas peran: Petani akses /api/pemantau/ringkasan -> 403 AUTH_FORBIDDEN_ROLE", async () => {
  const app = await loadApp();
  const petaniToken = jwt.sign(
    {
      sub: "11111111-1111-4111-8111-111111111101",
      email: "pak.slamet@pujon.id",
      role: "petani",
      namaLengkap: "Pak Slamet Widodo",
    },
    process.env.JWT_SECRET!,
    { expiresIn: "1h" }
  );

  const res = await request(app)
    .get("/api/pemantau/ringkasan")
    .set("Authorization", `Bearer ${petaniToken}`);

  assert.equal(res.status, 403);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, "AUTH_FORBIDDEN_ROLE");
});

test("Validasi Zod fail-fast -> 400 VALIDATION_ERROR dengan fieldErrors", async () => {
  const app = await loadApp();
  const res = await request(app).post("/api/auth/login").send({
    email: "bukan-email",
    password: "123",
  });

  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, "VALIDATION_ERROR");
  assert.ok(res.body.error.details.fieldErrors.email);
  assert.ok(res.body.error.details.fieldErrors.password);
});

test("CORS menolak origin asing yang tidak ada di allowlist -> 403", async () => {
  const app = await loadApp();
  const res = await request(app)
    .get("/api/peta-pangan/ringkasan")
    .set("Origin", "https://domain-asing.example");

  assert.equal(res.status, 403);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, "CORS_ORIGIN_DENIED");
});
