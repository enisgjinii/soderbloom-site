import type { MetadataRoute } from "next";
import { SERIES } from "@/data/catalog";
import { ICE_HOUSE_MODELS } from "@/data/icehouses";
import { CATALOG, kitSlug } from "@/lib/products";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = ["", "/docks", "/dock-configurator", "/accessories", "/ice-houses", "/prop-repair", "/tube-lights", "/dealers", "/gallery", "/about", "/contact", "/quote", "/faq", "/shipping", "/privacy", "/terms"];
  const paths = [
    ...base,
    ...SERIES.wood.lengths.map((l) => `/docks/${kitSlug(l)}`),
    ...CATALOG.map((c) => `/accessories/${c.slug}`),
    ...ICE_HOUSE_MODELS.map((m) => `/ice-houses/${m.slug}`),
  ];
  return paths.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 }));
}
