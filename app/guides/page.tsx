import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Care Guides — Acclimation, Cycling & Guppy Care",
  description:
    "Free, no-fluff aquarium guides from Finora Aquatics: float-and-release acclimation, nitrogen cycling, Big Ear guppy care and beginner tank shopping lists.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Learn &amp; grow</div>
        <h1>Care <em>guides.</em></h1>
        <p className="lede">
          Everything we wish every first-time fish parent knew — written by the team that
          quarantines, packs and ships your fish every week.
        </p>
      </div>

      <div className="guide-grid">
        {GUIDES.map((g) => (
          <Link className="guide-card" href={`/guides/${g.slug}`} key={g.slug}>
            <div className="guide-meta">
              <span className="pill">{g.tag}</span>
              <span>{g.minutes} min read</span>
            </div>
            <h3>{g.title}</h3>
            <p className="note">{g.excerpt}</p>
            <span className="link-btn">Read guide →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
