"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCart } from "./CartContext";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Live fish" },
  { href: "/guides", label: "Care guides" },
  { href: "/about", label: "Our promise" },
  { href: "/contact", label: "Contact" },
];

export function FishLogo() {
  return (
    <>
      <svg viewBox="0 0 55 40" fill="none" aria-hidden="true">
        <path d="M4 20Q22 -3 42 17L53 7L50 20L53 33L42 23Q22 43 4 20Z" fill="#ff6038" />
        <circle cx="15" cy="18" r="3" fill="#082f35" />
        <path d="M25 13Q33 20 25 27" stroke="#f6f3e9" strokeWidth="2.5" />
      </svg>
      <span className="sub">
        <span>finora<i>.</i></span>
        <small>aquatics</small>
      </span>
    </>
  );
}

export default function Header() {
  const { count, openDrawer, bump } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const solid = pathname !== "/";

  return (
    <header className={solid ? "solid" : undefined}>
      <nav className="nav wrap">
        <Link className="logo" href="/" aria-label="Finora Aquatics home" onClick={() => setMenuOpen(false)}>
          <FishLogo />
        </Link>

        <div className={`navlinks ${menuOpen ? "open" : ""}`} id="navlinks">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)}>{l.label}</Link>
          ))}
        </div>

        <div className="nav-actions">
          <div className="location">
            <svg width="16" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Mumbai · Pan-India
          </div>

          <button className="cart-button" onClick={openDrawer} aria-label="Open tank basket">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M5 7H19L21 22H3Z" />
              <path d="M8 9V6a4 4 0 0 1 8 0V9" />
            </svg>
            Basket
            <span className="cart-count" id="cartCount" key={bump}>{count}</span>
          </button>

          <button
            className="menu"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? "×" : "☰"}
          </button>
        </div>
      </nav>
    </header>
  );
}
