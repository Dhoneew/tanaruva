import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/api";
import { getSession } from "@/lib/dal";
import type { ConfirmUploadResponse } from "@/lib/upload";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sesi berakhir. Silakan masuk kembali." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { success: false, message: "ID berkas unggahan tidak valid." },
      { status: 400 }
    );
  }

  const res = await backendFetch<ConfirmUploadResponse>(
    `/api/uploads/${id}/confirm`,
    {
      method: "POST",
      token: session.accessToken,
      timeoutMs: 25000,
    }
  );

  if (!res.ok) {
    return NextResponse.json(
      { success: false, message: res.message },
      { status: res.status || 502 }
    );
  }

  return NextResponse.json({ success: true, data: res.data }, { status: 200 });
}
