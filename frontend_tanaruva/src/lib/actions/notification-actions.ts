"use server";

import { revalidatePath } from "next/cache";
import { backendFetch } from "@/lib/api";
import { getSession } from "@/lib/dal";
import { UUID_REGEX } from "@/lib/actions/shared";

export async function markNotificationReadAction(id: string): Promise<boolean> {
  const session = await getSession();
  if (!session || !UUID_REGEX.test(id)) return false;

  const res = await backendFetch(`/api/notifications/${id}/read`, {
    method: "PATCH",
    token: session.accessToken,
  });

  if (res.ok) {
    revalidatePath("/dasbor", "layout");
  }
  return res.ok;
}

export async function markAllNotificationsReadAction(): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;

  const res = await backendFetch("/api/notifications/read-all", {
    method: "PATCH",
    token: session.accessToken,
  });

  if (res.ok) {
    revalidatePath("/dasbor", "layout");
  }
  return res.ok;
}
