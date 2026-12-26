import type { MetadataRoute } from "next";
import { PANDUAN_PUSTAKA_TANI } from "@/lib/public-data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tanaruva.id";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/peta-pangan`,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/peta-pangan/tabel`,
      changeFrequency: "hourly",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/pustaka-tani`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/masuk`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteUrl}/daftar`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const guideRoutes: MetadataRoute.Sitemap = PANDUAN_PUSTAKA_TANI.map(
    (guide) => ({
      url: `${siteUrl}/pustaka-tani/${guide.slug}`,
      changeFrequency: "monthly",
      priority: 0.75,
    })
  );

  return [...staticRoutes, ...guideRoutes];
}
