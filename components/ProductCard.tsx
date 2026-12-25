"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/data";
import { money, WISH_KEY } from "@/lib/utils";
import { useCart } from "./CartContext";

export function stockPill(p: Product) {
  if (p.status === "live" && p.stockQty > 0) {
    return <span className="stock-pill">{p.stockQty} in stock · Ready to ship</span>;
  }
  if (p.status === "quarantine") {
    return <span className="stock-pill quarantine">In quarantine · from {p.quarantineReleaseDate}</span>;
  }
  return <span className="stock-pill out">Out of stock</span>;
}

export function toggleWishlist(id: string): boolean {
  try {
    const list: string[] = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    localStorage.setItem(WISH_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("finora-wishlist-change"));
    return next.includes(id);
  } catch { return false; }
}

export default function ProductCard({ product, delay = 0 }: { product: Product; delay?: number }) {
  const { add } = useCart();
  const [hearted, setHearted] = useState(false);
  const live = product.status === "live" && product.stockQty > 0;

  /* Wishlist hearts now restore their saved state on mount (UX audit fix —
   * hearts used to reset on every page load). */
  useEffect(() => {
    try {
      const list: string[] = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
      setHearted(list.includes(product.id));
    } catch { /* ignore */ }
  }, [product.id]);

  return (
    <article className="product" style={{ animationDelay: `${delay * 0.07}s` }}>
      <Link href={`/fish/${product.slug}`} style={{ display: "contents" }}>
        <div className="product-art" style={{ background: "#dcefe9" }}>
          <span className="badge">{product.badge}</span>
          <span className="care-pill">{product.tank}</span>
          {stockPill(product)}
          <Image
            src={product.image}
            alt={`${product.name} — live aquarium guppy`}
            width={400}
            height={366}
            sizes="(max-width: 540px) 90vw, (max-width: 1000px) 45vw, 30vw"
          />
        </div>
      </Link>

      <button
        className="wish-heart"
        aria-label={hearted ? "Remove from wishlist" : "Save to wishlist"}
        aria-pressed={hearted}
        onClick={(e) => { e.preventDefault(); setHearted(toggleWishlist(product.id)); }}
      >
        {hearted ? "♥" : "♡"}
      </button>

      <div className="product-body">
        <div className="product-name">
          {/* Stretched link: the whole card is clickable while Add/wishlist stay above */}
          <h3><Link className="card-stretch" href={`/fish/${product.slug}`}>{product.name}</Link></h3>
          <small>{product.scientific}</small>
        </div>

        <p>{product.description}</p>

        <div className="product-bottom">
          <div className="price">
            {money(product.price)}
            <small> / {product.unit}</small>
          </div>

          {live ? (
            <button className="add" onClick={() => add(product.id)} aria-label={`Add ${product.name} to tank basket`}>
              Add <span>＋</span>
            </button>
          ) : (
            <Link className="add" href={`/fish/${product.slug}`}>
              View <span>→</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
