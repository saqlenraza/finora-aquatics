import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} — ${SITE.tagline}`,
    short_name: SITE.shortName,
    description:
      "Buy 7-day quarantined live guppy fish online in India. Oxygen-packed shipping with a live arrival guarantee.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f3e9",
    theme_color: "#05252b",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
