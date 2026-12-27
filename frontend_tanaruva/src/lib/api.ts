import "server-only";

export interface BackendSuccessEnvelope<T> {
  success: true;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export interface BackendErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    requestId?: string;
    details?: {
      fieldErrors?: Record<string, string[] | undefined>;
      [key: string]: unknown;
    };
  };
}

export type BackendResult<T> =
  | {
      ok: true;
      status: number;
      message: string;
      data: T;
      meta?: Record<string, unknown>;
    }
  | {
      ok: false;
      status: number;
      code: string;
      message: string;
      fieldErrors?: Record<string, string>;
      details?: Record<string, unknown>;
      networkError?: boolean;
    };

export function getApiBaseUrl(): string {
  const raw = process.env.API_BASE_URL?.trim();
  if (raw && raw.length > 0) {
    return raw.replace(/\/$/, "");
  }
  return "http://127.0.0.1:5000";
}

function normalizeFieldErrors(
  raw: Record<string, string[] | undefined> | undefined
): Record<string, string> | undefined {
  if (!raw) return undefined;
  const mapped: Record<string, string> = {};
  for (const [key, messages] of Object.entries(raw)) {
    const first = messages?.[0];
    if (first) mapped[key] = first;
  }
  return Object.keys(mapped).length > 0 ? mapped : undefined;
}

export interface BackendFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  token?: string;
  body?: unknown;
  timeoutMs?: number;
  noStore?: boolean;
}

/**
 * Klien HTTP server-only untuk memanggil REST API backend_tanaruva.
 * Membaca API_BASE_URL saat runtime dan memetakan amplop JSON seragam Tanaruva.
 */
export async function backendFetch<T>(
  path: string,
  options: BackendFetchOptions = {}
): Promise<BackendResult<T>> {
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  try {
    const fetchInit: RequestInit = {
      method: options.method ?? "GET",
      headers,
      signal: AbortSignal.timeout(options.timeoutMs ?? 15000),
    };

    if (options.body !== undefined) {
      fetchInit.body = JSON.stringify(options.body);
    }
    if (options.noStore !== false) {
      fetchInit.cache = "no-store";
    }

    const res = await fetch(url, fetchInit);
    const json = (await res.json().catch(() => null)) as
      | BackendSuccessEnvelope<T>
      | BackendErrorEnvelope
      | null;

    if (res.ok && json && json.success === true) {
      return {
        ok: true,
        status: res.status,
        message: json.message,
        data: json.data,
        meta: json.meta,
      };
    }

    const errObj = json && json.success === false ? json.error : null;
    return {
      ok: false,
      status: res.status,
      code: errObj?.code ?? "BACKEND_ERROR",
      message:
        errObj?.message ??
        "Permintaan ke server tidak dapat diproses. Silakan coba lagi.",
      fieldErrors: normalizeFieldErrors(errObj?.details?.fieldErrors),
      details: errObj?.details,
    };
  } catch {
    return {
      ok: false,
      status: 503,
      code: "BACKEND_UNAVAILABLE",
      message:
        "Layanan backend Tanaruva sedang tidak dapat dijangkau. Coba muat ulang beberapa saat lagi.",
      networkError: true,
    };
  }
}
