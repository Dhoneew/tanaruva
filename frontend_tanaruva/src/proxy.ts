import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16 Proxy (pengganti middleware.ts)
 * Melakukan pengalihan kasar (coarse redirect) untuk seluruh rute /dasbor/*
 * ketika cookie sesi belum tersedia. Validasi penuh & RBAC tetap dijalankan
 * di Data Access Layer (src/lib/dal.ts) pada setiap Server Component / Action.
 */
export const SESSION_COOKIE_NAME = "tanaruva_session";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/dasbor")) {
    const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value?.trim();
    const hasJwtShape = Boolean(sessionCookie && sessionCookie.split(".").length === 3);

    if (!hasJwtShape) {
      const loginUrl = new URL("/masuk", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dasbor/:path*"],
};
