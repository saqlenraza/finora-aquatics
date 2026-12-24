"use client";

/* Shop catalog with multi-filter sidebar, search and sort (PRD 4.1).
 * Filter state lives in the URL-free client for snappy UX. */

import { useMemo, useState } from "react";
import type { Product } from "@/lib/data";
import ProductCard from "./ProductCard";

const CARE_LEVELS = ["Beginner", "Intermediate", "Expert"];
const TEMPERAMENTS = ["Peaceful", "Semi-Aggressive", "Solo Only"];
const WATER = ["Tropical", "Coldwater"];
const AVAILABILITY = ["Ready to ship", "In quarantine"];
const SORTS = [
  { key: "popular", label: "Popularity" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "stock", label: "Newest stock" },
];

function toggle(list: string[], v: string): string[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export default function ShopClient({ products }: { products: Product[] }) {
  const [q, setQ] = useState("");
  const [care, setCare] = useState<string[]>([]);
  const [temp, setTemp] = useState<string[]>([]);
  const [water, setWater] = useState<string[]>([]);
  const [avail, setAvail] = useState<string[]>([]);
  const [sort, setSort] = useState("popular");

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const hay = `${p.name} ${p.scientific} ${p.description} ${p.unit}`.toLowerCase();
      if (q && !hay.includes(q.toLowerCase())) return false;
      if (care.length && !care.includes(p.careLevel)) return false;
      if (temp.length && !temp.includes(p.temperament)) return false;
      if (water.length && !water.includes(p.waterType)) return false;
      const statusLabel = p.status === "live" ? "Ready to ship" : "In quarantine";
      if (avail.length && !avail.includes(statusLabel)) return false;
      return true;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === "stock") list = [...list].sort((a, b) => b.stockQty - a.stockQty);
    else list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    return list;
  }, [products, q, care, temp, water, avail, sort]);

  return (
    <>
      <div className="shop-layout">
        <aside className="filter-side" aria-label="Filters">
          <div className="panel" style={{ padding: 22 }}>
            <div className="filter-group">
              <h4>Care level</h4>
              {CARE_LEVELS.map((c) => (
                <label className="check-row" key={c}>
                  <input type="checkbox" checked={care.includes(c)} onChange={() => setCare((l) => toggle(l, c))} />
                  {c}
                  <span className="count">{products.filter((p) => p.careLevel === c).length}</span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <h4>Temperament</h4>
              {TEMPERAMENTS.map((t) => (
                <label className="check-row" key={t}>
                  <input type="checkbox" checked={temp.includes(t)} onChange={() => setTemp((l) => toggle(l, t))} />
                  {t}
                  <span className="count">{products.filter((p) => p.temperament === t).length}</span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <h4>Water type</h4>
              {WATER.map((w) => (
                <label className="check-row" key={w}>
                  <input type="checkbox" checked={water.includes(w)} onChange={() => setWater((l) => toggle(l, w))} />
                  {w}
                  <span className="count">{products.filter((p) => p.waterType === w).length}</span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <h4>Availability</h4>
              {AVAILABILITY.map((a) => {
                const n = products.filter((p) =>
                  a === "Ready to ship" ? p.status === "live" && p.stockQty > 0 : p.status === "quarantine",
                ).length;
                return (
                  <label className="check-row" key={a}>
                    <input type="checkbox" checked={avail.includes(a)} onChange={() => setAvail((l) => toggle(l, a))} />
                    {a}
                    <span className="count">{n}</span>
                  </label>
                );
              })}
            </div>

            <button
              className="mini-btn"
              onClick={() => { setCare([]); setTemp([]); setWater([]); setAvail([]); setQ(""); }}
            >
              Reset filters
            </button>
          </div>
        </aside>

        <div>
          <div className="search-row">
            <input
              type="search"
              placeholder="Search fish, e.g. “big ear”, “pair”, “school”…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search live fish"
            />
          </div>

          <div className="shop-toolbar">
            <span className="count-line">
              Showing <b>{filtered.length}</b> of {products.length} listings
            </span>
            <div className="sort-row">
              <span>Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="products">
            {filtered.length ? (
              filtered.map((p, i) => <ProductCard key={p.id} product={p} delay={i} />)
            ) : (
              <div className="no-results">
                <h3>No fish match those filters right now.</h3>
                <p>Try resetting filters — new quarantined batches are graded and listed every week.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
