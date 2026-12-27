import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/errors";

interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

/**
 * Middleware validasi skema Zod 4 (safeParse) fail-fast (400 Bad Request).
 * Mengembalikan error per field melalui details.fieldErrors agar mudah ditampilkan di form.
 */
export function validateRequest(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        return next(
          new AppError(400, "VALIDATION_ERROR", "Parameter URL tidak valid.", {
            fieldErrors: parsed.error.flatten().fieldErrors,
          })
        );
      }
      req.params = parsed.data as Request["params"];
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        return next(
          new AppError(400, "VALIDATION_ERROR", "Parameter query tidak valid.", {
            fieldErrors: parsed.error.flatten().fieldErrors,
          })
        );
      }
      Object.defineProperty(req, "query", {
        value: parsed.data,
        writable: true,
        configurable: true,
        enumerable: true,
      });
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (!parsed.success) {
        return next(
          new AppError(
            400,
            "VALIDATION_ERROR",
            "Periksa kembali data masukan yang dikirim.",
            {
              fieldErrors: parsed.error.flatten().fieldErrors,
            }
          )
        );
      }
      req.body = parsed.data;
    }

    next();
  };
}
