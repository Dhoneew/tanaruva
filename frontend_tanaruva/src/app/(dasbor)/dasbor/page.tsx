import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardSkeleton } from "@/components/ui";
import { getRoleHomePath, verifySession } from "@/lib/dal";

async function DasborRedirector(): Promise<React.ReactNode> {
  const session = await verifySession();
  redirect(getRoleHomePath(session.role));
}

export default function DasborRootPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DasborRedirector />
    </Suspense>
  );
}
