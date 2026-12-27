import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import pinoHttp from "pino-http";
import { logger } from "../config/logger";

const baseHttpLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const incoming = req.headers["x-request-id"];
    const id =
      typeof incoming === "string" && incoming.trim().length > 0
        ? incoming.trim()
        : randomUUID();
    res.setHeader("X-Request-Id", id);
    return id;
  },
  customProps: (req) => {
    const expressReq = req as unknown as Request;
    return {
      userId: expressReq.user?.id ?? null,
    };
  },
  serializers: {
    req(req) {
      return {
        id: req.id,
        method: req.method,
        url: req.url,
        remoteAddress: req.remoteAddress,
      };
    },
    res(res) {
      return {
        statusCode: res.statusCode,
      };
    },
  },
});

/**
 * Middleware logging HTTP terstruktur + injeksi X-Request-Id pada header dan res.locals.
 */
export function requestLoggerMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  baseHttpLogger(req, res, () => {
    res.locals.requestId = String(req.id ?? "");
    next();
  });
}
