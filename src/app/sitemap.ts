import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const locales = ["bn", "en"];
  const routes = ["", "/check", "/import", "/result", "/method", "/privacy"];

  return locales.flatMap((locale) => routes.map((route) => ({
    url: `${base}/${locale}${route}`,
    lastModified: new Date("2026-12-15"),
  })));
}
