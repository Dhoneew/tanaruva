import type { Request, Response } from "express";
import { env } from "../config/env";
import * as authService from "../services/auth.service";
import { AppError } from "../utils/errors";
import { sendSuccess } from "../utils/response";
import type {
  GoogleAuthBody,
  LoginBody,
  OnboardingBody,
  RegisterBody,
  RequestPemantauAccessBody,
  UpdateProfileBody,
} from "../validators/auth.validator";

function setSessionCookie(res: Response, token: string): void {
  res.cookie("tanaruva_access_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export async function registerController(req: Request, res: Response): Promise<void> {
  const result = await authService.registerUser(req.body as RegisterBody);
  setSessionCookie(res, result.accessToken);
  sendSuccess(res, {
    status: 201,
    message: "Pendaftaran akun berhasil. Silakan lanjutkan pemilihan peran.",
    data: result,
  });
}

export async function loginController(req: Request, res: Response): Promise<void> {
  const result = await authService.loginWithEmail(req.body as LoginBody);
  setSessionCookie(res, result.accessToken);
  sendSuccess(res, {
    message: "Berhasil masuk ke akun Tanaruva.",
    data: result,
  });
}

export async function googleAuthController(req: Request, res: Response): Promise<void> {
  const result = await authService.authenticateWithGoogle(req.body as GoogleAuthBody);
  setSessionCookie(res, result.accessToken);
  sendSuccess(res, {
    message: "Autentikasi akun Google berhasil.",
    data: result,
  });
}

export async function verifyKodeInstansiController(req: Request, res: Response): Promise<void> {
  const kode = String(req.query.kode ?? "");
  const data = await authService.verifyKodeInstansiPemantau(kode);
  sendSuccess(res, {
    message: "Kode akses instansi terdaftar dan aktif.",
    data,
  });
}

export async function requestPemantauAccessController(
  req: Request,
  res: Response
): Promise<void> {
  const userId = res.locals.user?.id ?? req.user?.id;
  if (!userId) {
    throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.");
  }
  const data = await authService.requestPemantauAccess(
    userId,
    req.body as RequestPemantauAccessBody
  );
  sendSuccess(res, {
    message:
      "Permohonan kode instansi telah dikirim ke Pemantau Utama DTPHP Kabupaten Malang.",
    data,
  });
}

export async function logoutController(_req: Request, res: Response): Promise<void> {
  res.clearCookie("tanaruva_access_token", {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  });
  sendSuccess(res, {
    message: "Berhasil keluar dari sesi Tanaruva.",
    data: { loggedOut: true },
  });
}

export async function getMeController(req: Request, res: Response): Promise<void> {
  const userId = res.locals.user?.id ?? req.user?.id;
  if (!userId) {
    throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.");
  }
  const user = await authService.getCurrentUserProfile(userId);
  sendSuccess(res, {
    message: "Profil pengguna berhasil dimuat.",
    data: { user },
  });
}

export async function onboardingController(req: Request, res: Response): Promise<void> {
  const userId = res.locals.user?.id ?? req.user?.id;
  if (!userId) {
    throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.");
  }
  const result = await authService.completeUserOnboarding(
    userId,
    req.body as OnboardingBody
  );
  setSessionCookie(res, result.accessToken);
  sendSuccess(res, {
    message: "Peran dan profil awal berhasil disimpan.",
    data: result,
  });
}

export async function updateProfileController(req: Request, res: Response): Promise<void> {
  const userId = res.locals.user?.id ?? req.user?.id;
  if (!userId) {
    throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.");
  }
  const user = await authService.updateUserProfile(
    userId,
    req.body as UpdateProfileBody
  );
  sendSuccess(res, {
    message: "Profil akun berhasil diperbarui.",
    data: { user },
  });
}

export async function deleteAccountController(req: Request, res: Response): Promise<void> {
  const userId = res.locals.user?.id ?? req.user?.id;
  if (!userId) {
    throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.");
  }
  const result = await authService.deleteUserAccount(userId);
  res.clearCookie("tanaruva_access_token", { path: "/" });
  sendSuccess(res, {
    message: "Akun berhasil dinonaktifkan.",
    data: result,
  });
}
