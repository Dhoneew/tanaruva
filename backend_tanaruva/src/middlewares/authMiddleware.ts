import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import type { AuthenticatedUser, UserRole } from "../types/express";
import { AppError } from "../utils/errors";

interface TanaruvaJwtPayload extends JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  namaLengkap: string;
}

const VALID_ROLES = new Set<UserRole>(["petani", "mitra_serap", "pemantau"]);

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken.length > 0) return bearerToken;
  }

  // Fallback baca cookie HttpOnly tanaruva_access_token jika dikirim dari browser
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const pairs = cookieHeader.split(";");
    for (const pair of pairs) {
      const [rawKey, ...rawVal] = pair.trim().split("=");
      if (rawKey === "tanaruva_access_token") {
        const val = decodeURIComponent(rawVal.join("=")).trim();
        if (val.length > 0) return val;
      }
    }
  }

  return null;
}

/**
 * Middleware Autentikasi JWT (AuthN):
 * - Tanpa token -> 401 AUTH_UNAUTHORIZED
 * - Token tidak valid / kedaluwarsa -> 403 AUTH_TOKEN_INVALID
 * - Identitas user disimpan pada req.user dan res.locals.user
 */
export function verifyToken(req: Request, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    return next(
      new AppError(
        401,
        "AUTH_UNAUTHORIZED",
        "Akses ditolak. Sertakan header Authorization: Bearer <token>."
      )
    );
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TanaruvaJwtPayload;
    if (
      !decoded ||
      typeof decoded.sub !== "string" ||
      typeof decoded.email !== "string" ||
      !VALID_ROLES.has(decoded.role)
    ) {
      return next(
        new AppError(403, "AUTH_TOKEN_INVALID", "Klaim token autentikasi tidak valid.")
      );
    }

    const user: AuthenticatedUser = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
      namaLengkap: decoded.namaLengkap ?? "",
    };

    req.user = user;
    res.locals.user = user;
    next();
  } catch {
    return next(
      new AppError(
        403,
        "AUTH_TOKEN_INVALID",
        "Token autentikasi tidak valid atau sudah kedaluwarsa."
      )
    );
  }
}

/**
 * Middleware Otorisasi Berbasis Peran (RBAC — AuthZ):
 * Memastikan peran pengguna termasuk dalam daftar peran yang diizinkan (403 jika bukan).
 */
export function requireRole(allowedRoles: readonly UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const currentUser = res.locals.user ?? req.user;
    if (!currentUser) {
      return next(
        new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.")
      );
    }

    if (!allowedRoles.includes(currentUser.role)) {
      return next(
        new AppError(
          403,
          "AUTH_FORBIDDEN_ROLE",
          `Akses ditolak. Fitur ini hanya tersedia untuk peran: ${allowedRoles.join(", ")}.`
        )
      );
    }

    next();
  };
}

/**
 * Middleware Khusus Pemantau Utama (Pengelola Sistem):
 * Hanya email Pemantau yang terdaftar eksplisit pada PEMANTAU_MASTER_EMAILS di .env
 * yang berhak menerbitkan/menonaktifkan Kode Instansi PPL. Pemantau lain ditolak 403.
 */
export function requirePemantauMaster(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const currentUser = res.locals.user ?? req.user;
  if (!currentUser) {
    return next(
      new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.")
    );
  }

  const isMaster =
    currentUser.role === "pemantau" &&
    env.pemantauMasterEmailList.includes(currentUser.email.toLowerCase());

  if (!isMaster) {
    return next(
      new AppError(
        403,
        "AUTH_FORBIDDEN_MASTER_ONLY",
        "Pengelolaan Kode Instansi hanya dapat diakses oleh akun Pemantau Utama (pengelola sistem)."
      )
    );
  }

  next();
}

/**
 * Helper Otorisasi Kepemilikan (ABAC — Anti-IDOR):
 * Memastikan record milik pengguna aktif (kecuali peran pengecualian jika diizinkan).
 */
export function assertOwnership(
  resourceOwnerId: string,
  currentUser: AuthenticatedUser,
  bypassRoles: readonly UserRole[] = []
): void {
  if (bypassRoles.includes(currentUser.role)) {
    return;
  }
  if (resourceOwnerId !== currentUser.id) {
    throw new AppError(
      403,
      "AUTH_FORBIDDEN_OWNER",
      "Anda tidak berhak mengakses atau mengubah data milik pengguna lain."
    );
  }
}
