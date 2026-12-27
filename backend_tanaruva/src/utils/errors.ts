/**
 * Kelas error terstruktur untuk seluruh kesalahan yang diharapkan (4xx).
 * Error di luar AppError otomatis diperlakukan sebagai 500 INTERNAL tanpa membocorkan stack trace.
 */
export class AppError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    if (details !== undefined) {
      this.details = details;
    }
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function badRequest(message: string, details?: unknown, code = "VALIDATION_ERROR"): AppError {
  return new AppError(400, code, message, details);
}

export function unauthorized(message = "Autentikasi diperlukan. Sertakan token akses yang valid.", code = "AUTH_UNAUTHORIZED"): AppError {
  return new AppError(401, code, message);
}

export function forbidden(message = "Anda tidak memiliki izin untuk mengakses sumber daya ini.", code = "AUTH_FORBIDDEN"): AppError {
  return new AppError(403, code, message);
}

export function notFound(message = "Data tidak ditemukan.", code = "RESOURCE_NOT_FOUND"): AppError {
  return new AppError(404, code, message);
}

export function conflict(message: string, code = "CONFLICT", details?: unknown): AppError {
  return new AppError(409, code, message, details);
}
