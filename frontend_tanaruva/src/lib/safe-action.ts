import { createSafeActionClient } from "next-safe-action";
import { getSession } from "@/lib/dal";
import type { UserRole } from "@/lib/domain";
import { reportError } from "@/lib/telemetry";

export class TanaruvaActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TanaruvaActionError";
  }
}

/**
 * Safe Action Client publik (login, registrasi, simulasi publik).
 * Hanya menampilkan pesan error bisnis dari TanaruvaActionError agar detail
 * teknis server tidak bocor ke klien.
 */
export const actionClient = createSafeActionClient({
  handleServerError(error) {
    if (error instanceof TanaruvaActionError) {
      return error.message;
    }

    reportError("SafeActionError", error);
    return "Terjadi kendala saat memproses permintaan. Silakan coba beberapa saat lagi.";
  },
});

/**
 * Safe Action Client terautentikasi: selalu memverifikasi sesi via DAL sebelum
 * menjalankan mutasi apa pun.
 */
export const authActionClient = actionClient.use(async ({ next }) => {
  const session = await getSession();

  if (!session) {
    throw new TanaruvaActionError(
      "Sesi Anda telah berakhir. Silakan masuk kembali untuk melanjutkan."
    );
  }

  return next({ ctx: { session } });
});

/**
 * Safe Action Client berbasis RBAC (Petani, Mitra Serap, atau Pemantau).
 */
export function createRoleActionClient(allowedRoles: readonly UserRole[]) {
  return authActionClient.use(async ({ ctx, next }) => {
    if (!allowedRoles.includes(ctx.session.role)) {
      throw new TanaruvaActionError(
        "Akun Anda tidak memiliki hak akses untuk melakukan tindakan ini."
      );
    }

    return next({ ctx });
  });
}
