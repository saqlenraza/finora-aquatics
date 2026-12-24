import Link from "next/link";
import { FishLogo } from "./Header";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-top">
          <Link className="logo" href="/">
            <FishLogo />
          </Link>

          <nav>
            <Link href="/shop">Live fish</Link>
            <Link href="/about">Our promise</Link>
            <Link href="/guides">Care guides</Link>
            <Link href="/live-arrival-guarantee">Live arrival guarantee</Link>
            <Link href="/shipping-policy">Shipping policy</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/admin">Admin</Link>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Finora Aquatics. All rights reserved.</span>
          <span>Made for aquarium lovers across India.</span>
        </div>
      </div>
    </footer>
  );
}
