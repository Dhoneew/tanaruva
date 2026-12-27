import type { Instrumentation } from "next";
import { reportError } from "@/lib/telemetry";

export async function register() {
  // Titik inisialisasi observabilitas / telemetri server Tanaruva.
  // Siap dihubungkan ke OpenTelemetry / Sentry saat deployment produksi.
}

export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context
) => {
  reportError("RequestError", err, {
    path: request.path,
    method: request.method,
    routeType: context.routeType,
    routePath: context.routePath,
  });
};
