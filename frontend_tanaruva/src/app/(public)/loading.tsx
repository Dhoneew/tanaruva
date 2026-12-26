import { MapSkeleton } from "@/components/ui";

export default function PublicLoading() {
  return (
    <main className="flex-1 bg-canvas py-6">
      <MapSkeleton />
    </main>
  );
}
