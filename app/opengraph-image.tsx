import { ImageResponse } from "next/og";
import { SITE } from "@/lib/config";

/* Dynamic 1200x630 Open Graph card generated at build time (replaces the old
 * 400x366 guppy.jpg OG image — scrapers now get a properly sized brand card). */

export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #05252b 0%, #093c40 55%, #0b4a50 100%)",
          color: "#f6f3e9",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 16,
              background: "#0b4a50",
              border: "1px solid #bde8dc55",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              color: "#ff6038",
            }}
          >
            f.
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 30, fontWeight: 800, letterSpacing: -1 }}>
              Finora Aquatics
            </div>
            <div style={{ display: "flex", fontSize: 15, color: "#bde8dc", letterSpacing: 4 }}>
              AQUATICS
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 82,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: -4,
            }}
          >
            Live aquarium fish,
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 82,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: -4,
              color: "#ff6038",
            }}
          >
            delivered with care.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#bde8dc" }}>
            7-day quarantined · Oxygen-packed · Live arrival guarantee
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#9cb5b2" }}>
            {SITE.url.replace("https://", "")}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
