import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/api";
import { getSession } from "@/lib/dal";
import {
  presignedUploadRequestSchema,
  type PresignedUploadResponse,
} from "@/lib/upload";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      {
        success: false,
        message: "Masuk terlebih dahulu sebelum mengunggah foto.",
      },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Format payload unggahan tidak valid." },
      { status: 400 }
    );
  }

  const parsed = presignedUploadRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message:
          parsed.error.issues[0]?.message ?? "Data berkas unggahan tidak valid.",
      },
      { status: 400 }
    );
  }

  const res = await backendFetch<PresignedUploadResponse>(
    "/api/uploads/presign",
    {
      method: "POST",
      token: session.accessToken,
      body: parsed.data,
      timeoutMs: 25000,
    }
  );

  if (!res.ok) {
    return NextResponse.json(
      { success: false, message: res.message },
      { status: res.status || 502 }
    );
  }

  return NextResponse.json(
    { success: true, data: res.data },
    { status: 201 }
  );
}
