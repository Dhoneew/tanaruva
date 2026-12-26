import type { ReactNode } from "react";
import { BackToTopButton } from "@/components/public/BackToTopButton";
import { PublicFooter } from "@/components/public/PublicFooter";
import { PublicNavbar } from "@/components/public/PublicNavbar";

export default function PublicLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas-warm text-ink">
      <PublicNavbar />
      <div className="flex flex-1 flex-col">{children}</div>
      <PublicFooter />
      <BackToTopButton />
    </div>
  );
}
