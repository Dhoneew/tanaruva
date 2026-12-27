import { Suspense, type ReactNode } from "react";
import { DasborShell } from "@/components/dasbor/DasborShell";
import { DashboardSkeleton } from "@/components/ui";
import { verifySession } from "@/lib/dal";
import { fetchNotificationsLive } from "@/lib/dasbor-api";

async function AuthenticatedDasborShell({ children }: { children: ReactNode }) {
  // Batas keamanan DAL (defense-in-depth bersama src/proxy.ts)
  const session = await verifySession();
  const initialNotifications = await fetchNotificationsLive(session.accessToken);

  return (
    <DasborShell
      profile={session.profile}
      initialNotifications={initialNotifications}
    >
      {children}
    </DasborShell>
  );
}

export default function DasborLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AuthenticatedDasborShell>{children}</AuthenticatedDasborShell>
    </Suspense>
  );
}
