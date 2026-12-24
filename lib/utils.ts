/* Shared helpers — money formatting, delivery engine (PRD 4.3), cart types. */

import { ZonesConfig } from "./data";
import {
  PACKING_FEE_LOCAL, PACKING_FEE_EXPRESS, FREE_PACKING_OVER,
  EXPRESS_DISPATCH_DAYS, LOCAL_CUTOFF_HOUR,
} from "./config";

export const money = (v: number) => "₹" + v.toLocaleString("en-IN");

export function digitsOnly(s: string): string {
  return (s || "").replace(/\D/g, "");
}

export interface ZoneHit {
  zone: "local" | "express";
  label: string;
  shippingFee: number;
  packingFee: number;
  eta: string;
  isActive: boolean;
}

/** Look up a 6-digit pincode against the zone ranges table. */
export function findZone(zones: ZonesConfig, pincode: string): ZoneHit | null {
  const pc = digitsOnly(pincode);
  if (pc.length !== 6) return null;
  const n = parseInt(pc, 10);
  for (const [zone, cfg] of [["local", zones.local], ["express", zones.express]] as const) {
    if (!cfg.isActive) continue;
    if (cfg.ranges.some((r) => n >= r.from && n <= r.to)) {
      return {
        zone,
        label: cfg.label,
        shippingFee: cfg.shippingFee,
        packingFee: cfg.packingFee,
        eta: cfg.eta,
        isActive: cfg.isActive,
      };
    }
  }
  return null;
}

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function addDays(d: Date, days: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

function fmt(d: Date): string {
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

/** Next dispatch date: local = any day (same-day before cutoff), express = Mon–Wed only. */
export function nextDispatch(zone: "local" | "express", from: Date = new Date()): string {
  let d = new Date(from);
  if (zone === "local") {
    if (d.getHours() >= LOCAL_CUTOFF_HOUR) d = addDays(d, 1);
    // skip blocked dates
    return fmt(d);
  }
  d = addDays(d, 1); // express never dispatches same day
  let guard = 0;
  while (!EXPRESS_DISPATCH_DAYS.includes(d.getDay()) && guard++ < 7) d = addDays(d, 1);
  return fmt(d);
}

export function deliveryEta(zone: "local" | "express", dispatchDate?: string): string {
  const today = new Date();
  if (dispatchDate) {
    // parse "Mon, 5 Jan" style
    const parsed = new Date(today);
    const m = dispatchDate.match(/(\d{1,2})\s+(\w{3})/);
    if (m) {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      parsed.setMonth(months.indexOf(m[2]), parseInt(m[1], 10));
      if (parsed < today) parsed.setFullYear(parsed.getFullYear() + 1);
    }
    if (zone === "local") return fmt(addDays(parsed, 1));
    return `${fmt(addDays(parsed, 1))} – ${fmt(addDays(parsed, 2))}`;
  }
  if (zone === "local") return fmt(addDays(today, 1));
  const d1 = addDays(today, 2);
  return `${fmt(d1)} – ${fmt(addDays(today, 3))}`;
}

/* ---------- coupon + totals ---------- */

export interface CouponLike {
  code: string;
  discountType: "percent" | "flat";
  value: number;
  minOrderValue: number;
  isActive: boolean;
}

export function couponDiscount(c: CouponLike | null | undefined, subtotal: number): number {
  if (!c || !c.isActive || subtotal < c.minOrderValue) return 0;
  const raw = c.discountType === "percent" ? Math.round((subtotal * c.value) / 100) : c.value;
  return Math.min(raw, subtotal);
}

export function computeFees(zone: ZoneHit, subtotalAfterDiscount: number) {
  const packingFree = subtotalAfterDiscount >= FREE_PACKING_OVER;
  const shippingFree = subtotalAfterDiscount >= 2500;
  const packingFee = zone.zone === "local" ? PACKING_FEE_LOCAL : PACKING_FEE_EXPRESS;
  return {
    packingFee: packingFree ? 0 : packingFee,
    shippingFee: shippingFree ? 0 : zone.shippingFee,
    packingFree,
    shippingFree,
  };
}

/* ---------- cart (client) ---------- */

export interface CartItem {
  productId: string;
  qty: number;
}

export const CART_KEY = "finora-live-cart";
export const TANK_KEY = "finora-tank-profile";
export const WISH_KEY = "finora-wishlist";

/* Tank compatibility guardrail (PRD 4.2) — generic rules; with an
 * all-guppy store it shows the all-clear chip, but the engine is real. */
export interface CompatibilityInput {
  temperament: "Peaceful" | "Semi-Aggressive" | "Solo Only";
  waterType: "Tropical" | "Coldwater";
}

export function checkCompatibility(items: CompatibilityInput[]): {
  level: "ok" | "warn";
  messages: string[];
} {
  const messages: string[] = [];
  const solo = items.some((i) => i.temperament !== "Peaceful");
  const cold = items.some((i) => i.waterType === "Coldwater");
  const warm = items.some((i) => i.waterType === "Tropical");
  if (solo) messages.push("Your basket mixes peaceful community fish with a Semi-Aggressive / Solo species. Reconsider before checkout.");
  if (cold && warm) messages.push("Coldwater and warm Tropical fish are in one basket — they need separate tanks with different temperatures.");
  return { level: messages.length ? "warn" : "ok", messages };
}
