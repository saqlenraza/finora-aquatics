import Link from "next/link";
import { FishLogo } from "./Header";
import { SITE } from "@/lib/config";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="logo" href="/" aria-label="Finora Aquatics home">
              <FishLogo />
            </Link>
            <p>
              7-day quarantined Red Mosaic Big Ear guppies, ethically bred in Mumbai and
              shipped pan-India in double-sealed pure oxygen packs with a live arrival
              guarantee.
            </p>
          </div>

          <nav className="footer-col" aria-label="Shop links">
            <h4>Shop</h4>
            <Link href="/shop">Live fish</Link>
            <Link href="/live-arrival-guarantee">Live arrival guarantee</Link>
            <Link href="/shipping-policy">Shipping policy</Link>
            <Link href="/refund-policy">Refund policy</Link>
          </nav>

          <nav className="footer-col" aria-label="Company links">
            <h4>Company</h4>
            <Link href="/about">Our promise</Link>
            <Link href="/guides">Care guides</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms of service</Link>
          </nav>

          <div className="footer-col">
            <h4>Support</h4>
            <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>
            <span>{SITE.city} · Pan-India express</span>
            <span>Outstation dispatch: Mon–Wed</span>
            <span>DOA claims: 4-hour window</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Finora Aquatics. All rights reserved.</span>
          <span>Made for aquarium lovers across India.</span>
        </div>
      </div>
    </footer>
  );
}
