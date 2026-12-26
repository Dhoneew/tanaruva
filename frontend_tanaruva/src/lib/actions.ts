"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  actionClient,
  authActionClient,
  createRoleActionClient,
  TanaruvaActionError,
} from "@/lib/safe-action";
import { getRoleHomePath } from "@/lib/dal";
import {
  hitungSimulasiKuota,
  KUOTA_TERKALIBRASI_MALANG,
  formatAngkaId,
} from "@/lib/mock-data";
import {
  hapusAkunSchema,
  pembatalanKesepakatanSchema,
  rencanaTanamSchema,
  userRoleSchema,
} from "@/lib/schemas";
import { SESSION_COOKIE_NAME } from "@/proxy";

const petaniActionClient = createRoleActionClient(["petani"]);

/**
 * Masuk sesi demo RBAC sementara (sebelum backend autentikasi disambungkan).
 * Mengatur cookie HTTP-only tanaruva_session agar proxy.ts & DAL bekerja end-to-end.
 */
export const demoLoginAction = actionClient
  .inputSchema(
    z.object({
      role: userRoleSchema,
      redirectTo: z.string().optional(),
    })
  )
  .action(async ({ parsedInput }) => {
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, `demo:${parsedInput.role}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    revalidatePath("/", "layout");

    const target =
      parsedInput.redirectTo && parsedInput.redirectTo.startsWith("/dasbor")
        ? parsedInput.redirectTo
        : getRoleHomePath(parsedInput.role);

    return {
      role: parsedInput.role,
      redirectTo: target,
      message: "Sesi demo aktif. Mengarahkan ke dasbor Anda.",
    };
  });

/**
 * Keluar dari sesi aktif dengan aman (Overlay 21 · Modal Konfirmasi Keluar Akun).
 */
export const logoutAction = actionClient.action(async () => {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  revalidatePath("/", "layout");
  redirect("/masuk");
});

/**
 * Simulasi & pencatatan rencana tanam Petani dengan validasi batas kuota aman.
 * Menolak langsung apabila proyeksi masuk Zona Merah (>= 95%), selaras dengan
 * Overlay 13 · Toast Error & Validasi Bisnis di FigCraft.
 */
export const submitRencanaTanamAction = petaniActionClient
  .inputSchema(rencanaTanamSchema)
  .action(async ({ parsedInput }) => {
    const kuota = KUOTA_TERKALIBRASI_MALANG.find(
      (item) =>
        item.id === `${parsedInput.kecamatanId}-${parsedInput.komoditasId}` ||
        item.id === parsedInput.komoditasId
    );

    if (!kuota) {
      throw new TanaruvaActionError(
        "Data kuota komoditas untuk kecamatan tersebut belum tersedia."
      );
    }

    const simulasi = hitungSimulasiKuota(
      kuota.luasAktifHa,
      kuota.batasAmanHa,
      parsedInput.luasTanamHa
    );

    if (simulasi.statusSesudah === "penuh") {
      throw new TanaruvaActionError(
        `Kuota ${kuota.komoditas} ${kuota.kecamatan} akan mencapai ${formatAngkaId(
          simulasi.rasioSesudahPersen,
          1
        )}% (${formatAngkaId(simulasi.luasSesudahHa)} / ${formatAngkaId(
          simulasi.batasAmanHa,
          0
        )} ha, Zona Merah). Pilih komoditas Zona Hijau agar harga panen tetap aman.`
      );
    }

    revalidatePath("/dasbor/petani");
    revalidatePath("/peta-pangan");

    return {
      simulasi,
      title: "Rencana Tanam & Kuota Diperbarui",
      message: `${kuota.komoditas} ${formatAngkaId(
        parsedInput.luasTanamHa
      )} ha di ${kuota.kecamatan} resmi terjadwal dan langsung memperbarui Peta Pangan.`,
    };
  });

/**
 * Pembatalan kesepakatan beralasan wajib (Overlay 10 & Overlay 19).
 */
export const batalkanKesepakatanAction = authActionClient
  .inputSchema(pembatalanKesepakatanSchema)
  .action(async ({ parsedInput }) => {
    revalidatePath("/dasbor/petani/kelola-panen");
    revalidatePath("/dasbor/mitra");

    return {
      kesepakatanId: parsedInput.kesepakatanId,
      title: "Kesepakatan Dibatalkan dengan Catatan",
      message:
        "Alasan pembatalan telah dicatat dan stok panen kembali dibuka di daftar penawaran.",
    };
  });

/**
 * Pengajuan penghapusan akun dengan validasi transaksi aktif (Overlay 20).
 */
export const requestHapusAkunAction = authActionClient
  .inputSchema(hapusAkunSchema)
  .action(async ({ ctx }) => {
    if (ctx.session.profile.kesepakatanAktifDiterima > 0) {
      throw new TanaruvaActionError(
        `Masih terdeteksi ${ctx.session.profile.kesepakatanAktifDiterima} kesepakatan aktif berstatus Diterima. Selesaikan serah terima terlebih dahulu agar stok petani tidak terkunci.`
      );
    }

    return {
      title: "Pengajuan Penghapusan Akun Diterima",
      message: "Tim Tanaruva akan memproses penghapusan akun Anda dalam 1x24 jam.",
    };
  });
