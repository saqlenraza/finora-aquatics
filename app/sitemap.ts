import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/db";
import { GUIDES } from "@/lib/data";
import { SITE } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    "", "/shop", "/guides", "/live-arrival-guarantee", "/about", "/contact",
    "/shipping-policy", "/refund-policy", "/privacy", "/terms", "/cart",
  ].map((p) => ({
    url: `${SITE.url}${p}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));

  const fish = getProducts().map((p) => ({
    url: `${SITE.url}/fish/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  const guides = GUIDES.map((g) => ({
    url: `${SITE.url}/guides/${g.slug}`,
    lastModified: new Date(g.date),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...fish, ...guides];
}
