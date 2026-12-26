import type { UserRole } from "@/lib/mock-data";

export type NavIconKey =
  | "dasbor"
  | "rencana"
  | "panen"
  | "klinik"
  | "peta"
  | "lahan"
  | "kebutuhan"
  | "kesepakatan"
  | "profil"
  | "verifikasi"
  | "kuota"
  | "penyaluran"
  | "pustaka";

export interface DasborNavItem {
  id: string;
  label: string;
  shortLabel: string;
  href: string;
  icon: NavIconKey;
  badgeCount?: number;
}

export interface ProfileShortcutItem {
  label: string;
  href: string;
  badge?: string;
  badgeTone?: "aman" | "waspada" | "penuh";
  opensNotifications?: boolean;
}

export interface NotificationItem {
  id: string;
  kategori: "kuota_panen" | "verifikasi" | "lainnya";
  badge: string;
  badgeTone: "aman" | "waspada" | "penuh" | "netral";
  waktu: string;
  judul: string;
  deskripsi: string;
  unread: boolean;
  primaryAction?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
}

export interface RoleNavigationConfig {
  homeHref: string;
  sidebarItems: DasborNavItem[];
  topbarItems: DasborNavItem[];
  mobileTabs: DasborNavItem[];
  profileMeta: (profile: {
    wilayah: string;
    organisasi: string;
    whatsapp: string;
    ringkasanMetrik: string;
    kodeInstansi?: string;
  }) => { label: string; value: string; highlight?: boolean }[];
  profileShortcuts: ProfileShortcutItem[];
  defaultNotifications: NotificationItem[];
}

export const ROLE_NAV_CONFIG: Record<UserRole, RoleNavigationConfig> = {
  petani: {
    homeHref: "/dasbor/petani",
    sidebarItems: [
      {
        id: "dasbor",
        label: "Dasbor Petani",
        shortLabel: "Dasbor",
        href: "/dasbor/petani",
        icon: "dasbor",
      },
      {
        id: "rencana",
        label: "Perencana Tanam",
        shortLabel: "Rencana",
        href: "/dasbor/petani/perencana-tanam",
        icon: "rencana",
      },
      {
        id: "panen",
        label: "Kelola Panen",
        shortLabel: "Panen",
        href: "/dasbor/petani/kelola-panen",
        icon: "panen",
        badgeCount: 2,
      },
      {
        id: "klinik",
        label: "Klinik Tanaman",
        shortLabel: "Klinik",
        href: "/dasbor/petani/klinik",
        icon: "klinik",
      },
      {
        id: "lahan",
        label: "Manajemen Lahan",
        shortLabel: "Lahan",
        href: "/dasbor/petani/lahan",
        icon: "lahan",
      },
      {
        id: "peta",
        label: "Peta Zonasi",
        shortLabel: "Peta",
        href: "/dasbor/petani/peta",
        icon: "peta",
      },
    ],
    topbarItems: [
      {
        id: "dasbor",
        label: "Dasbor",
        shortLabel: "Dasbor",
        href: "/dasbor/petani",
        icon: "dasbor",
      },
      {
        id: "rencana",
        label: "Perencana Tanam",
        shortLabel: "Rencana",
        href: "/dasbor/petani/perencana-tanam",
        icon: "rencana",
      },
      {
        id: "panen",
        label: "Kelola Panen",
        shortLabel: "Panen",
        href: "/dasbor/petani/kelola-panen",
        icon: "panen",
        badgeCount: 2,
      },
      {
        id: "klinik",
        label: "Klinik Tanaman",
        shortLabel: "Klinik",
        href: "/dasbor/petani/klinik",
        icon: "klinik",
      },
      {
        id: "peta",
        label: "Peta Pangan",
        shortLabel: "Peta",
        href: "/dasbor/petani/peta",
        icon: "peta",
      },
    ],
    mobileTabs: [
      {
        id: "dasbor",
        label: "Dasbor Petani",
        shortLabel: "Dasbor",
        href: "/dasbor/petani",
        icon: "dasbor",
      },
      {
        id: "rencana",
        label: "Perencana Tanam",
        shortLabel: "Rencana",
        href: "/dasbor/petani/perencana-tanam",
        icon: "rencana",
      },
      {
        id: "panen",
        label: "Kelola Panen",
        shortLabel: "Panen",
        href: "/dasbor/petani/kelola-panen",
        icon: "panen",
      },
      {
        id: "klinik",
        label: "Klinik Tanaman",
        shortLabel: "Klinik",
        href: "/dasbor/petani/klinik",
        icon: "klinik",
      },
    ],
    profileMeta: (p) => [
      { label: "Wilayah", value: p.wilayah },
      { label: "Gapoktan", value: p.ringkasanMetrik },
      { label: "WhatsApp", value: p.whatsapp },
    ],
    profileShortcuts: [
      { label: "Profil & Privasi Akun", href: "/dasbor/petani/profil" },
      {
        label: "Kelola Lahan & Gapoktan",
        href: "/dasbor/petani/lahan",
        badge: "2 lahan",
        badgeTone: "aman",
      },
      {
        label: "Notifikasi & Pengingat",
        href: "#notifikasi",
        badge: "3 baru",
        badgeTone: "waspada",
        opensNotifications: true,
      },
      { label: "Bantuan & Asisten Jemi", href: "/dasbor/petani/klinik" },
    ],
    defaultNotifications: [
      {
        id: "n-p1",
        kategori: "verifikasi",
        badge: "Verifikasi",
        badgeTone: "aman",
        waktu: "10 menit lalu",
        judul: "Rencana Tanam Disetujui",
        deskripsi:
          "Pemantau Pujon menyetujui rencana tanam Kentang 0,50 ha Anda.",
        unread: true,
      },
      {
        id: "n-p2",
        kategori: "kuota_panen",
        badge: "Tawaran Mitra",
        badgeTone: "waspada",
        waktu: "1 jam lalu",
        judul: "Tawaran Pembelian Masuk",
        deskripsi:
          "CV Pangan Sejahtera mengajukan pembelian Kentang Grade A 2,5 ton seharga Rp16.500/kg.",
        unread: true,
        primaryAction: {
          label: "Lihat Tawaran",
          href: "/dasbor/petani/kelola-panen",
        },
        secondaryAction: {
          label: "Hubungi WhatsApp",
          href: "/dasbor/petani/kelola-panen",
        },
      },
      {
        id: "n-p3",
        kategori: "kuota_panen",
        badge: "Peringatan Kuota",
        badgeTone: "penuh",
        waktu: "3 jam lalu",
        judul: "Kuota Cabai Rawit Penuh 104%",
        deskripsi:
          "Poncokusumo melewati batas aman. Tinjau alternatif komoditas sebelum tanam.",
        unread: true,
      },
      {
        id: "n-p4",
        kategori: "lainnya",
        badge: "Selesai",
        badgeTone: "netral",
        waktu: "Kemarin",
        judul: "Penyerapan Panen Selesai",
        deskripsi:
          "Penyerapan Kentang Grade B 1,3 ton bersama UMKM Keripik Kres Malang telah selesai.",
        unread: false,
      },
    ],
  },

  mitra_serap: {
    homeHref: "/dasbor/mitra",
    sidebarItems: [
      {
        id: "dasbor",
        label: "Dasbor Mitra",
        shortLabel: "Dasbor",
        href: "/dasbor/mitra",
        icon: "dasbor",
      },
      {
        id: "kebutuhan",
        label: "Kebutuhan Pratanam",
        shortLabel: "Kebutuhan",
        href: "/dasbor/mitra/kebutuhan",
        icon: "kebutuhan",
      },
      {
        id: "kesepakatan",
        label: "Kesepakatan",
        shortLabel: "Sepakat",
        href: "/dasbor/mitra/kesepakatan",
        icon: "kesepakatan",
        badgeCount: 1,
      },
      {
        id: "profil",
        label: "Profil Usaha",
        shortLabel: "Profil",
        href: "/dasbor/mitra/profil",
        icon: "profil",
      },
      {
        id: "peta",
        label: "Peta Zonasi",
        shortLabel: "Peta",
        href: "/dasbor/mitra/peta",
        icon: "peta",
      },
    ],
    topbarItems: [
      {
        id: "dasbor",
        label: "Dasbor Mitra",
        shortLabel: "Dasbor",
        href: "/dasbor/mitra",
        icon: "dasbor",
      },
      {
        id: "kebutuhan",
        label: "Kebutuhan Pratanam",
        shortLabel: "Kebutuhan",
        href: "/dasbor/mitra/kebutuhan",
        icon: "kebutuhan",
      },
      {
        id: "kesepakatan",
        label: "Kesepakatan",
        shortLabel: "Sepakat",
        href: "/dasbor/mitra/kesepakatan",
        icon: "kesepakatan",
        badgeCount: 1,
      },
      {
        id: "peta",
        label: "Peta Pangan",
        shortLabel: "Peta",
        href: "/dasbor/mitra/peta",
        icon: "peta",
      },
    ],
    mobileTabs: [
      {
        id: "dasbor",
        label: "Dasbor Mitra",
        shortLabel: "Dasbor",
        href: "/dasbor/mitra",
        icon: "dasbor",
      },
      {
        id: "kebutuhan",
        label: "Kebutuhan Pratanam",
        shortLabel: "Kebutuhan",
        href: "/dasbor/mitra/kebutuhan",
        icon: "kebutuhan",
      },
      {
        id: "kesepakatan",
        label: "Kesepakatan",
        shortLabel: "Sepakat",
        href: "/dasbor/mitra/kesepakatan",
        icon: "kesepakatan",
      },
      {
        id: "peta",
        label: "Peta Zonasi",
        shortLabel: "Peta",
        href: "/dasbor/mitra/peta",
        icon: "peta",
      },
    ],
    profileMeta: (p) => [
      { label: "Wilayah Serapan", value: p.wilayah },
      { label: "Kategori Usaha", value: p.organisasi },
      { label: "WhatsApp", value: p.whatsapp },
    ],
    profileShortcuts: [
      { label: "Profil Usaha & Keamanan Akun", href: "/dasbor/mitra/profil" },
      {
        label: "Kebutuhan Pratanam Aktif",
        href: "/dasbor/mitra/kebutuhan",
        badge: "3 aktif",
        badgeTone: "aman",
      },
      {
        label: "Riwayat & Status Kesepakatan",
        href: "/dasbor/mitra/kesepakatan",
        badge: "12 total",
        badgeTone: "waspada",
      },
      {
        label: "Notifikasi & Pengingat",
        href: "#notifikasi",
        opensNotifications: true,
      },
    ],
    defaultNotifications: [
      {
        id: "n-m1",
        kategori: "kuota_panen",
        badge: "Kesepakatan",
        badgeTone: "aman",
        waktu: "25 menit lalu",
        judul: "Tawaran Kentang Grade A Diterima",
        deskripsi:
          "Pak Slamet (Pujon) menyetujui serah terima 2,5 ton Kentang Grade A pada 2 Jan 2027.",
        unread: true,
        primaryAction: {
          label: "Cek Kesepakatan",
          href: "/dasbor/mitra/kesepakatan",
        },
      },
      {
        id: "n-m2",
        kategori: "kuota_panen",
        badge: "Jadwal Panen",
        badgeTone: "waspada",
        waktu: "2 jam lalu",
        judul: "Stok Kubis Pujon 14 Ton Segera Panen",
        deskripsi:
          "Gapoktan Tani Maju memperbarui jadwal panen kubis dataran tinggi sesuai kebutuhan pratanam Anda.",
        unread: true,
      },
      {
        id: "n-m3",
        kategori: "lainnya",
        badge: "Selesai",
        badgeTone: "netral",
        waktu: "Kemarin",
        judul: "Serah Terima Bawang Merah Selesai",
        deskripsi:
          "Realisasi 1,8 ton bawang merah dari Kec. Dau tercatat selesai tanpa kendala.",
        unread: false,
      },
    ],
  },

  pemantau: {
    homeHref: "/dasbor/pemantau",
    sidebarItems: [
      {
        id: "dasbor",
        label: "Dasbor Pemantau",
        shortLabel: "Pangan",
        href: "/dasbor/pemantau",
        icon: "dasbor",
      },
      {
        id: "verifikasi",
        label: "Verifikasi Lapangan",
        shortLabel: "Verifikasi",
        href: "/dasbor/pemantau/verifikasi",
        icon: "verifikasi",
        badgeCount: 14,
      },
      {
        id: "kuota",
        label: "Pengaturan Kuota Aman",
        shortLabel: "Kuota",
        href: "/dasbor/pemantau/kuota-aman",
        icon: "kuota",
      },
      {
        id: "pustaka",
        label: "Kelola Pustaka Tani",
        shortLabel: "Pustaka",
        href: "/dasbor/pemantau/pustaka-tani",
        icon: "pustaka",
      },
      {
        id: "peta",
        label: "Peta Zonasi",
        shortLabel: "Peta",
        href: "/dasbor/pemantau/peta",
        icon: "peta",
      },
    ],
    topbarItems: [
      {
        id: "dasbor",
        label: "Ketahanan Pangan",
        shortLabel: "Pangan",
        href: "/dasbor/pemantau",
        icon: "dasbor",
      },
      {
        id: "verifikasi",
        label: "Verifikasi Lapangan",
        shortLabel: "Verifikasi",
        href: "/dasbor/pemantau/verifikasi",
        icon: "verifikasi",
        badgeCount: 14,
      },
      {
        id: "kuota",
        label: "Kuota Aman",
        shortLabel: "Kuota",
        href: "/dasbor/pemantau/kuota-aman",
        icon: "kuota",
      },
      {
        id: "pustaka",
        label: "Kelola Pustaka Tani",
        shortLabel: "Pustaka",
        href: "/dasbor/pemantau/pustaka-tani",
        icon: "pustaka",
      },
      {
        id: "peta",
        label: "Peta Pangan",
        shortLabel: "Peta",
        href: "/dasbor/pemantau/peta",
        icon: "peta",
      },
    ],
    mobileTabs: [
      {
        id: "dasbor",
        label: "Ketahanan Pangan",
        shortLabel: "Pangan",
        href: "/dasbor/pemantau",
        icon: "dasbor",
      },
      {
        id: "verifikasi",
        label: "Verifikasi Lapangan",
        shortLabel: "Verifikasi",
        href: "/dasbor/pemantau/verifikasi",
        icon: "verifikasi",
      },
      {
        id: "kuota",
        label: "Pengaturan Kuota",
        shortLabel: "Kuota",
        href: "/dasbor/pemantau/kuota-aman",
        icon: "kuota",
      },
      {
        id: "peta",
        label: "Peta Pangan",
        shortLabel: "Peta",
        href: "/dasbor/pemantau/peta",
        icon: "peta",
      },
    ],
    profileMeta: (p) => [
      { label: "Instansi", value: p.organisasi },
      {
        label: "Kode Akses",
        value: p.kodeInstansi ?? "MLG-DTPHP-2026-8841",
        highlight: true,
      },
      { label: "Cakupan Wilayah", value: p.wilayah },
    ],
    profileShortcuts: [
      {
        label: "Antrean Verifikasi Lapangan",
        href: "/dasbor/pemantau/verifikasi",
        badge: "14 antrean",
        badgeTone: "penuh",
      },
      { label: "Pengaturan Kuota Aman", href: "/dasbor/pemantau/kuota-aman" },
      {
        label: "Kelola Konten Pustaka Tani",
        href: "/dasbor/pemantau/pustaka-tani",
      },
      {
        label: "Notifikasi & Laporan Hama",
        href: "#notifikasi",
        opensNotifications: true,
      },
    ],
    defaultNotifications: [
      {
        id: "n-pm1",
        kategori: "verifikasi",
        badge: "Antrean PPL",
        badgeTone: "penuh",
        waktu: "15 menit lalu",
        judul: "14 Laporan Lahan Menunggu Verifikasi",
        deskripsi:
          "Terdapat laporan baru dari Pujon, Poncokusumo, dan Dau yang perlu pengecekan lapangan.",
        unread: true,
        primaryAction: {
          label: "Buka Verifikasi",
          href: "/dasbor/pemantau/verifikasi",
        },
      },
      {
        id: "n-pm2",
        kategori: "kuota_panen",
        badge: "Kuota Penuh",
        badgeTone: "penuh",
        waktu: "1 jam lalu",
        judul: "Cabai Rawit Poncokusumo 364 / 350 ha (104%)",
        deskripsi:
          "Batas aman terlampaui. Tinjau penyesuaian kuota atau arahkan rotasi kubis.",
        unread: true,
      },
      {
        id: "n-pm3",
        kategori: "kuota_panen",
        badge: "Saran Surplus",
        badgeTone: "aman",
        waktu: "3 jam lalu",
        judul: "Saran Alokasi Bawang Merah ke Kepanjen",
        deskripsi:
          "Surplus Pujon +380 ton dapat menutupi defisit Kepanjen -95 ton (jarak 34 km).",
        unread: true,
      },
    ],
  },
};
