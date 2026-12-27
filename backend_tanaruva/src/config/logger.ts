import pino from "pino";
import { env } from "./env";

/**
 * Structured JSON logger (Pino) — menyensor header sensitif (Authorization, Cookie)
 * dan tidak pernah mencatat kata sandi, token, maupun body request.
 */
export const logger = pino({
  level: env.NODE_ENV === "test" ? "silent" : env.LOG_LEVEL,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
      "password",
      "password_hash",
      "token",
      "accessToken",
      "*.password",
      "*.password_hash",
      "*.token",
    ],
    censor: "[REDACTED]",
  },
  base: {
    service: "backend_tanaruva",
    env: env.NODE_ENV,
  },
});
