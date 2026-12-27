/**
 * Utilitas pelaporan error terpusat untuk frontend Tanaruva.
 * Mencegah pemanggilan logging mentah tersebar di banyak berkas komponen/action
 * dan menjaga pesan tetap ringkas tanpa membocorkan detail sensitif ke UI.
 */
export interface ErrorReportContext {
  path?: string;
  method?: string;
  routeType?: string;
  routePath?: string;
  digest?: string;
}

export function reportError(
  scope: string,
  error: unknown,
  context?: ErrorReportContext
): void {
  const message =
    error instanceof Error ? error.message : String(error ?? "Unknown error");
  const digest =
    context?.digest ??
    (typeof error === "object" && error !== null && "digest" in error
      ? String((error as { digest?: unknown }).digest ?? "")
      : undefined);

  const payload = {
    scope,
    message,
    ...(digest ? { digest } : {}),
    ...(context?.path ? { path: context.path } : {}),
    ...(context?.method ? { method: context.method } : {}),
    ...(context?.routeType ? { routeType: context.routeType } : {}),
    ...(context?.routePath ? { routePath: context.routePath } : {}),
  };

  if (typeof window === "undefined") {
    if (typeof process !== "undefined" && process.stderr) {
      process.stderr.write(`[Tanaruva][${scope}] ${JSON.stringify(payload)}\n`);
    }
    return;
  }

  // Di browser, cukup kirim ke custom event observabilitas bila terpasang
  // (tanpa membanjiri console produksi dengan stack trace mentah).
  window.dispatchEvent(new CustomEvent("tanaruva:error", { detail: payload }));
}
