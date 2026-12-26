import type { Instrumentation } from "next";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Titik inisialisasi observabilitas / telemetri server Tanaruva
    // Siap dihubungkan ke OpenTelemetry / Sentry saat integrasi backend & produksi.
    if (process.env.NODE_ENV === "development") {
      console.info("[Tanaruva] Server instrumentation aktif (Node.js runtime).");
    }
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context
) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error("[Tanaruva][RequestError]", {
    path: request.path,
    method: request.method,
    routeType: context.routeType,
    routePath: context.routePath,
    message,
  });
};
