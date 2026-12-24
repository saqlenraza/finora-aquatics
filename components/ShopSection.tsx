"use client";

import { useState } from "react";
import type { Product } from "@/lib/data";
import ProductCard from "./ProductCard";

const FILTERS = [
  { key: "all", label: "All fish" },
  { key: "beginner", label: "Beginner friendly" },
  { key: "planted", label: "Planted tank" },
  { key: "showpiece", label: "Showpiece" },
];

/** Client-side quick filter over the product list (PRD 4.1).
 *  `filterFor` maps products to home-page filter buckets. */
function bucket(p: Product): string {
  if (p.badge === "Showpiece") return "showpiece";
  if (p.tank.includes("Planted") || p.minTankL >= 40) return "planted";
  return "beginner";
}

export default function ShopSection({ products }: { products: Product[] }) {
  const [active, setActive] = useState("all");
  const list = products.filter((p) => active === "all" || bucket(p) === active);

  return (
    <section className="shop wrap" id="shop">
      <div className="section-heading reveal">
        <div>
          <div className="eyebrow">
            <span className="dot" />
            Live aquarium stock
          </div>
          <h2>Meet your<br /><em>new tankmates.</em></h2>
        </div>
        <p>
          Active, colour-rich guppies raised in clean, mineral-balanced water and released
          from 7-day quarantine only when they are ready to thrive in your tank.
        </p>
      </div>

      <div className="filters reveal" aria-label="Filter live fish">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`filter ${active === f.key ? "active" : ""}`}
            data-filter={f.key}
            aria-pressed={active === f.key}
            onClick={() => setActive(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="products" id="products">
        {list.map((p, i) => (
          <ProductCard key={p.id} product={p} delay={i} />
        ))}
      </div>
    </section>
  );
}
