import type { StatusBadgeTone } from "@/components/ui";
import type { KecamatanPanganData } from "@/lib/public-data";

export type PetaTab = "zonasi" | "neraca";

export function getPolygonFill(
  item: KecamatanPanganData | undefined,
  tab: PetaTab
): string {
  if (!item || !item.hasDataDasar) return "#DCE6D1";

  if (tab === "neraca") {
    if (item.statusNeraca === "defisit") return "#C42B1C";
    if (item.statusNeraca === "surplus") return "#2F6B1E";
    return "#BFD931";
  }

  if (item.statusZona === "penuh") return "#C42B1C";
  if (item.statusZona === "waspada") return "#FFD62F";
  if (item.rasioKuotaPersen >= 65) return "#2F6B1E";
  if (item.rasioKuotaPersen >= 55) return "#9BC930";
  return "#BFD931";
}

export function getPolygonTextColor(
  item: KecamatanPanganData | undefined,
  tab: PetaTab
): string {
  const fill = getPolygonFill(item, tab);
  if (fill === "#2F6B1E" || fill === "#C42B1C") return "#FFFBF5";
  return "#11120D";
}

export function getPolygonActiveStroke(
  item: KecamatanPanganData | undefined,
  tab: PetaTab
): string {
  if (!item || !item.hasDataDasar) return "#4B5E46";

  if (tab === "neraca") {
    if (item.statusNeraca === "defisit") return "#A82014";
    if (item.statusNeraca === "surplus") return "#2E6B1E";
    return "#4B5E46";
  }

  if (item.statusZona === "penuh") return "#A82014";
  if (item.statusZona === "waspada") return "#9A7000";
  if (item.statusZona === "aman") return "#2E6B1E";
  return "#4B5E46";
}

export function getZonaBadgeProps(item: KecamatanPanganData): {
  label: string;
  tone: StatusBadgeTone;
  barClass: string;
} {
  if (!item.hasDataDasar) {
    return {
      label: "Data Dasar Belum Tersedia",
      tone: "netral",
      barClass: "bg-divider",
    };
  }
  if (item.statusZona === "penuh") {
    return {
      label: `Zona Merah, Kuota Penuh ${item.rasioKuotaPersen}%`,
      tone: "penuh",
      barClass: "bg-danger",
    };
  }
  if (item.statusZona === "waspada") {
    return {
      label: `Zona Kuning, Waspada ${item.rasioKuotaPersen}%`,
      tone: "waspada",
      barClass: "bg-waspada-accent",
    };
  }
  return {
    label: `Zona Hijau, Aman ${item.rasioKuotaPersen}%`,
    tone: "aman",
    barClass: "bg-leaf",
  };
}

export function getNeracaBadgeProps(item: KecamatanPanganData): {
  label: string;
  tone: StatusBadgeTone;
} {
  if (!item.hasDataDasar) {
    return { label: "Menunggu Kalibrasi BPS", tone: "netral" };
  }
  if (item.statusNeraca === "defisit") {
    return {
      label: `Defisit Pangan, Rasio ${item.rasioNeracaPersen}%`,
      tone: "penuh",
    };
  }
  if (item.statusNeraca === "surplus") {
    return {
      label: `Surplus Pangan, Rasio ${item.rasioNeracaPersen}%`,
      tone: "aman",
    };
  }
  return {
    label: `Neraca Seimbang, Rasio ${item.rasioNeracaPersen}%`,
    tone: "lime",
  };
}

export function getSidebarRowPresentation(
  item: KecamatanPanganData,
  activeTab: PetaTab,
  isSelected: boolean
) {
  if (activeTab === "zonasi") {
    const tintClass =
      item.statusZona === "penuh"
        ? isSelected
          ? "bg-[#FADAD3]"
          : "bg-penuh-bg/75"
        : item.statusZona === "waspada"
        ? isSelected
          ? "bg-[#FCEBA2]"
          : "bg-waspada-bg/75"
        : item.hasDataDasar
        ? isSelected
          ? "bg-[#D7EAC1]"
          : "bg-surface-sage/80"
        : isSelected
        ? "bg-[#E4E7DA]"
        : "bg-surface-soft/80";

    const activeStrokeClass =
      item.statusZona === "penuh"
        ? "ring-[1.5px] ring-inset ring-[#A82014]"
        : item.statusZona === "waspada"
        ? "ring-[1.5px] ring-inset ring-[#9A7000]"
        : item.hasDataDasar
        ? "ring-[1.5px] ring-inset ring-[#2E6B1E]"
        : "ring-[1.5px] ring-inset ring-[#4B5E46]";

    const metricTextColor =
      item.statusZona === "penuh"
        ? "text-penuh-text"
        : item.statusZona === "waspada"
        ? "text-waspada-text"
        : "text-forest";

    const statusShort =
      item.statusZona === "penuh"
        ? "Kuota Penuh"
        : item.statusZona === "waspada"
        ? "Waspada"
        : item.hasDataDasar
        ? "Aman"
        : "Belum Tersedia";

    return {
      tintClass,
      activeStrokeClass,
      metricTextColor,
      statusShort,
      metricValue: item.hasDataDasar ? `${item.rasioKuotaPersen}%` : "—",
    };
  }

  const tintClass =
    item.statusNeraca === "defisit"
      ? isSelected
        ? "bg-[#FADAD3]"
        : "bg-penuh-bg/75"
      : item.statusNeraca === "surplus"
      ? isSelected
        ? "bg-[#D7EAC1]"
        : "bg-aman-bg/80"
      : isSelected
      ? "bg-[#E4E7DA]"
      : "bg-surface-soft/80";

  const activeStrokeClass =
    item.statusNeraca === "defisit"
      ? "ring-[1.5px] ring-inset ring-[#A82014]"
      : item.statusNeraca === "surplus"
      ? "ring-[1.5px] ring-inset ring-[#2E6B1E]"
      : "ring-[1.5px] ring-inset ring-[#4B5E46]";

  const metricTextColor =
    item.statusNeraca === "defisit" ? "text-penuh-text" : "text-forest";

  const statusShort =
    item.statusNeraca === "defisit"
      ? "Defisit"
      : item.statusNeraca === "surplus"
      ? "Surplus"
      : item.hasDataDasar
      ? "Seimbang"
      : "Belum Tersedia";

  return {
    tintClass,
    activeStrokeClass,
    metricTextColor,
    statusShort,
    metricValue: item.hasDataDasar ? `${item.rasioNeracaPersen}%` : "—",
  };
}
