import type { Metadata } from "next";
import ShopClient from "@/components/ShopClient";
import { getProducts } from "@/lib/db";

export const metadata: Metadata = {
  title: "Shop Live Guppy Fish — Quarantined & Oxygen-Packed Delivery",
  description:
    "Browse Finora Aquatics' live Red Mosaic Big Ear guppies. Filter by care level, temperament, water type and availability. 7-day quarantined stock with live arrival guarantee.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  const products = getProducts();
  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Live aquarium stock</div>
        <h1>Every fish,<br /><em>fresh from quarantine.</em></h1>
        <p className="lede">
          Our entire live collection is one species done perfectly: the Red Mosaic Big Ear
          guppy. Pick the unit that fits your tank — stock counts update in real time as
          fish leave and re-enter quarantine.
        </p>
      </div>

      <ShopClient products={products} />
    </div>
  );
}
