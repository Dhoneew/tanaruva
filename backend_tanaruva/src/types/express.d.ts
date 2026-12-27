export type UserRole = "petani" | "mitra_serap" | "pemantau";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  namaLengkap: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }

    interface Locals {
      user?: AuthenticatedUser;
      requestId?: string;
    }
  }
}
