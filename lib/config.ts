/* Finora Aquatics — store configuration */

export const SITE = {
  name: "Finora Aquatics",
  shortName: "finora",
  tagline: "Live Aquarium Fish Delivered",
  city: "Mumbai",
  /** Canonical production origin. Override with NEXT_PUBLIC_SITE_URL env var
   *  (used by metadataBase, sitemap, robots, canonical links and JSON-LD). */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://finora-aquatics-saqlain-8fda.vercel.app",
  /** Business WhatsApp number with country code, e.g. 919XXXXXXXXX.
   *  Empty string => order preview modal (copy message) instead of wa.me link. */
  whatsappNumber: "",
  supportEmail: "care@finoraaquatics.in",
  adminPasscode: process.env.ADMIN_PASSCODE || "finora2026",
};

/* Pricing rules (PRD 4.3) */
export const PACKING_FEE_LOCAL = 99;    // insulated thermocol box + pure oxygen packing
export const PACKING_FEE_EXPRESS = 149;
export const FREE_PACKING_OVER = 1500;  // subtotal threshold for free packing
export const FREE_SHIPPING_OVER = 2500; // subtotal threshold for free shipping

/* Dispatch calendar (PRD 4.3): outstation live orders dispatch Mon–Wed only */
export const EXPRESS_DISPATCH_DAYS = [1, 2, 3]; // 0=Sun … 6=Sat
export const LOCAL_CUTOFF_HOUR = 13;            // orders before 1 PM => same-day dispatch (local)
