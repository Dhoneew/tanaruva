import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/errors";

interface PgDatabaseError extends Error {
  code?: string;
  detail?: string;
  constraint?: string;
}

/**
 * Menangkap route yang tidak terdaftar -> 404 ROUTE_NOT_FOUND
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(
    new AppError(
      404,
      "ROUTE_NOT_FOUND",
      `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`
    )
  );
}

function mapPgError(err: PgDatabaseError): AppError | null {
  switch (err.code) {
    case "23505":
      return new AppError(
        409,
        "DUPLICATE_RESOURCE",
        "Data dengan identitas unik tersebut sudah terdaftar."
      );
    case "23503":
      return new AppError(
        400,
        "INVALID_REFERENCE",
        "Referensi data terkait tidak ditemukan di basis data."
      );
    case "22P02":
      return new AppError(
        400,
        "INVALID_INPUT_FORMAT",
        "Format pengenal (ID) atau nilai input tidak valid."
      );
    case "23514":
      return new AppError(
        400,
        "CONSTRAINT_VIOLATION",
        "Nilai masukan melanggar batasan aturan data."
      );
    default:
      return null;
  }
}

/**
 * Global Error Handling Middleware (WAJIB 4 argumen & dipasang paling akhir).
 * - Error terduga (AppError / constraint DB) -> status 4xx dengan kode jelas.
 * - Error tak terduga -> 500 INTERNAL tanpa pernah membocorkan stack trace ke klien.
 * - Mencatat 1 log terstruktur via req.log lengkap dengan requestId.
 */
export function globalErrorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    return next(err);
  }

  const requestId =
    res.locals.requestId ??
    (typeof req.id === "string" || typeof req.id === "number" ? String(req.id) : "unknown");

  let appErr: AppError | null = null;

  if (err instanceof AppError) {
    appErr = err;
  } else if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400
  ) {
    appErr = new AppError(400, "INVALID_JSON", "Format JSON pada body request tidak valid.");
  } else if (err instanceof Error) {
    appErr = mapPgError(err as PgDatabaseError);
  }

  const status = appErr ? appErr.status : 500;
  const code = appErr ? appErr.code : "INTERNAL";
  const message = appErr ? appErr.message : "Terjadi kesalahan di server";

  if (status >= 500) {
    req.log.error(
      { err, requestId, userId: req.user?.id ?? null, code },
      "Kesalahan server tak terduga"
    );
  } else {
    req.log.warn(
      { requestId, userId: req.user?.id ?? null, code, status },
      message
    );
  }

  const errorBody: {
    code: string;
    message: string;
    requestId: string;
    details?: unknown;
  } = {
    code,
    message,
    requestId,
  };

  if (appErr && appErr.details !== undefined) {
    errorBody.details = appErr.details;
  }

  res.status(status).json({
    success: false,
    error: errorBody,
  });
}
