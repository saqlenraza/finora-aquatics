import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "About Us — Quarantine-First Fish Keeping",
  description:
    "Finora Aquatics is a Mumbai-based live aquarium fish studio. Meet our quarantine facility, our promise and the team behind every oxygen-packed order.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Our story</div>
        <h1>Quarantine first,<br /><em>always.</em></h1>
      </div>

      <div className="checkout-layout">
        <div>
          <p style={{ fontSize: 17, lineHeight: 1.85, color: "#3c4f4c" }}>
            Finora Aquatics started in a Mumbai balcony with three tanks, one pair of
            guppies and a stubborn belief: buying live fish online should feel as safe as
            buying a book. Too many hobbyists had been burned by mystery bags, week-old
            stock and &quot;sorry, transit loss&quot; replies.
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.85, color: "#3c4f4c", marginTop: 16 }}>
            So we built the store we wanted to buy from. One species, done perfectly — the
            Red Mosaic Big Ear guppy. Every batch rests for <b>7 days in mineral-balanced
            quarantine tanks</b> before it is ever listed. Fish are safely fasted before
            travel, double-bagged with pure oxygen, and shipped in insulated boxes with a
            dispatch calendar that never leaves a parcel in a weekend courier hub.
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.85, color: "#3c4f4c", marginTop: 16 }}>
            We answer every order on WhatsApp, share packing photos on dispatch day, and
            back it all with a 100% live arrival guarantee. That&apos;s not marketing —
            that&apos;s just what it takes to ship a living thing responsibly.
          </p>

          <div className="trust-row mt-3">
            <div className="trust-cell">🐟 1,200+ live orders shipped</div>
            <div className="trust-cell">✅ 98% live arrival rate</div>
            <div className="trust-cell">🧪 7-day quarantine, every batch</div>
          </div>

          <div className="panel mt-3">
            <h3>Visit / pick up</h3>
            <p className="note">
              Finora Aquatics Fish Studio<br />
              Unit 7, Fish Lane, Off SV Road, Andheri West, Mumbai 400058<br />
              Mon–Sat, 11 AM – 7 PM (local pickup by slot)
            </p>
            <Link className="btn small" href="/contact">Contact us <span>↗</span></Link>
          </div>
        </div>

        <div className="pdp-gallery">
          <div className="pdp-photo">
            <Image src="/guppy.jpg" alt="Red Mosaic Big Ear guppy — the Finora flagship" width={640} height={560} style={{ width: "100%", objectFit: "cover" }} />
            <div className="photo-caption">
              <span className="pill ok">Our flagship</span>
              <span>The Red Mosaic Big Ear guppy — bred, quarantined and shipped by us.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
