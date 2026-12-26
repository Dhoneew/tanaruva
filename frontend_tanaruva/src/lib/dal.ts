import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  DEMO_PROFILES,
  type DemoProfile,
  type UserRole,
} from "@/lib/mock-data";
import { SESSION_COOKIE_NAME } from "@/proxy";

export interface TanaruvaSession {
  isAuthenticated: true;
  userId: string;
  role: UserRole;
  profile: DemoProfile;
  sessionToken: string;
}

const VALID_ROLES = new Set<UserRole>(["petani", "mitra_serap", "pemantau"]);

function parseRoleFromToken(token: string | undefined): UserRole | null {
  if (!token) return null;
  if (token.startsWith("demo:")) {
    const candidate = token.slice(5) as UserRole;
    return VALID_ROLES.has(candidate) ? candidate : null;
  }
  // Nantinya saat backend JWT / session store terhubung, verifikasi tanda tangan & klaim peran di sini.
  return null;
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case "petani":
      return "/dasbor/petani";
    case "mitra_serap":
      return "/dasbor/mitra";
    case "pemantau":
      return "/dasbor/pemantau";
  }
}

/**
 * Data Access Layer (DAL) — di-memoize per request dengan React cache().
 * Mengembalikan sesi aktif atau null tanpa melempar redirect (cocok untuk header publik / action).
 */
export const getSession = cache(async (): Promise<TanaruvaSession | null> => {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const role = parseRoleFromToken(rawToken);

  if (!rawToken || !role) {
    return null;
  }

  const profile = DEMO_PROFILES[role];

  return {
    isAuthenticated: true,
    userId: profile.id,
    role,
    profile,
    sessionToken: rawToken,
  };
});

/**
 * Batas keamanan wajib untuk seluruh rute terautentikasi (/dasbor/*).
 * Jika sesi tidak sah, langsung alihkan ke /masuk.
 */
export const verifySession = cache(async (): Promise<TanaruvaSession> => {
  const session = await getSession();
  if (!session) {
    redirect("/masuk");
  }
  return session;
});

/**
 * Penjaga RBAC per halaman/komponen server:
 * Memastikan peran pengguna termasuk dalam daftar peran yang diizinkan.
 * Jika peran tidak cocok, arahkan otomatis ke dasbor sesuai perannya sendiri.
 */
export async function requireRole(
  allowedRoles: readonly UserRole[]
): Promise<TanaruvaSession> {
  const session = await verifySession();
  if (!allowedRoles.includes(session.role)) {
    redirect(getRoleHomePath(session.role));
  }
  return session;
}
