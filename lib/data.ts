/* Seed catalog — currently Finora Aquatics stocks ONE species: the
 * Red Mosaic Big Ear Guppy. Different purchase units (single / pair /
 * trio / school) are exposed as separate purchasable products, all
 * sharing the same real stock photo (PRD 4.1 unit variants). */

export type ProductStatus = "live" | "quarantine" | "out_of_stock";

export interface CareSpecs {
  ph: string;
  temp: string;
  tankSize: string;
  diet: string;
  lifespan: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  scientific: string;
  category: string;
  careLevel: "Beginner" | "Intermediate" | "Expert";
  temperament: "Peaceful" | "Semi-Aggressive" | "Solo Only";
  waterType: "Tropical" | "Coldwater";
  minTankL: number;
  price: number;
  unit: string;
  unitCount: number;
  tank: string;
  description: string;
  badge: string;
  image: string;
  stockQty: number;
  status: ProductStatus;
  quarantineReleaseDate: string | null;
  careSpecs: CareSpecs;
  compatibilityTags: string[];
  featured: boolean;
}

const GUPPY_IMAGE = "/guppy.jpg";

const baseCare: CareSpecs = {
  ph: "6.8 – 7.8",
  temp: "22 – 28 °C",
  tankSize: "Min 25 L planted community",
  diet: "Micro pellets, flake, frozen bloodworms",
  lifespan: "2 – 3 years",
};

const baseTags = [
  "Peaceful community",
  "Tropical water",
  "Planted tank ready",
  "Beginner friendly",
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: "guppy-single",
    slug: "red-mosaic-big-ear-guppy-single",
    name: "Red Mosaic Big Ear Guppy — Single Male",
    scientific: "Poecilia reticulata",
    category: "guppy",
    careLevel: "Beginner",
    temperament: "Peaceful",
    waterType: "Tropical",
    minTankL: 25,
    price: 249,
    unit: "1 fish",
    unitCount: 1,
    tank: "Min 25L · Peaceful",
    description:
      "Show-quality male with huge Dumbo-style blue fan pectoral fins, an iridescent blue-silver body and a blazing mosaic red tail. Hand-raised in clean, mineral-balanced water.",
    badge: "Showpiece",
    image: GUPPY_IMAGE,
    stockQty: 14,
    status: "live",
    quarantineReleaseDate: null,
    careSpecs: baseCare,
    compatibilityTags: baseTags,
    featured: true,
  },
  {
    id: "guppy-pair",
    slug: "red-mosaic-big-ear-guppy-pair",
    name: "Red Mosaic Big Ear Guppy — Pair (1M + 1F)",
    scientific: "Poecilia reticulata",
    category: "guppy",
    careLevel: "Beginner",
    temperament: "Peaceful",
    waterType: "Tropical",
    minTankL: 25,
    price: 399,
    unit: "1 pair",
    unitCount: 2,
    tank: "Min 25L · Peaceful",
    description:
      "A proven male–female pair so you can enjoy the famous red-mosaic colours and even raise the next generation. Females arrive healthy, round-tailed and stress-free.",
    badge: "Breeder pair",
    image: GUPPY_IMAGE,
    stockQty: 10,
    status: "live",
    quarantineReleaseDate: null,
    careSpecs: baseCare,
    compatibilityTags: baseTags,
    featured: true,
  },
  {
    id: "guppy-trio",
    slug: "red-mosaic-big-ear-guppy-trio",
    name: "Red Mosaic Big Ear Guppy — Breeding Trio (1M + 2F)",
    scientific: "Poecilia reticulata",
    category: "guppy",
    careLevel: "Beginner",
    temperament: "Peaceful",
    waterType: "Tropical",
    minTankL: 40,
    price: 549,
    unit: "1 trio",
    unitCount: 3,
    tank: "Min 40L · Planted",
    description:
      "The ideal starter colony: one prime male with two females in a planted tank. Expect fry within weeks when kept at 26 °C with regular micro-feedings.",
    badge: "Colony starter",
    image: GUPPY_IMAGE,
    stockQty: 4,
    status: "quarantine",
    quarantineReleaseDate: "2026-12-26", // seed date (edit via admin panel)
    careSpecs: baseCare,
    compatibilityTags: baseTags,
    featured: true,
  },
  {
    id: "guppy-school",
    slug: "red-mosaic-big-ear-guppy-school-6",
    name: "Red Mosaic Big Ear Guppy — School of 6",
    scientific: "Poecilia reticulata",
    category: "guppy",
    careLevel: "Beginner",
    temperament: "Peaceful",
    waterType: "Tropical",
    minTankL: 60,
    price: 1099,
    unit: "School of 6",
    unitCount: 6,
    tank: "Min 60L · Community",
    description:
      "Six mixed males and females (2M + 4F) that fill a 2-foot tank with constant colour and activity. Best value pack and the easiest way to start a thriving guppy aquarium.",
    badge: "Best value",
    image: GUPPY_IMAGE,
    stockQty: 6,
    status: "live",
    quarantineReleaseDate: null,
    careSpecs: baseCare,
    compatibilityTags: baseTags,
    featured: true,
  },
];

export interface Coupon {
  code: string;
  discountType: "percent" | "flat";
  value: number;
  minOrderValue: number;
  expiresAt: string;
  isActive: boolean;
}

export const SEED_COUPONS: Coupon[] = [
  { code: "WELCOME10", discountType: "percent", value: 10, minOrderValue: 500, expiresAt: "2027-12-31", isActive: true },
  { code: "GUPPY100", discountType: "flat", value: 100, minOrderValue: 700, expiresAt: "2027-12-31", isActive: true },
  { code: "FINORA15", discountType: "percent", value: 15, minOrderValue: 1500, expiresAt: "2027-12-31", isActive: true },
];

export interface ZoneRule {
  from: number;
  to: number;
}

export interface ZonesConfig {
  local: { label: string; ranges: ZoneRule[]; shippingFee: number; packingFee: number; estHours: number; eta: string; isActive: boolean };
  express: { label: string; ranges: ZoneRule[]; shippingFee: number; packingFee: number; estHours: number; eta: string; isActive: boolean };
  blockedDates: string[];
}

export const SEED_ZONES: ZonesConfig = {
  local: {
    label: "Zone A — Mumbai local (same-day / next-day)",
    ranges: [
      { from: 400001, to: 400999 },
      { from: 401101, to: 401109 },
      { from: 421501, to: 421599 },
    ],
    shippingFee: 79,
    packingFee: 99,
    estHours: 6,
    eta: "Same-day / next-day, time-slot delivery by local rider",
    isActive: true,
  },
  express: {
    label: "Zone B — Express pan-India (24–48 h air)",
    ranges: [
      { from: 110001, to: 110999 },
      { from: 160001, to: 160999 },
      { from: 226001, to: 226999 },
      { from: 302001, to: 302999 },
      { from: 380001, to: 380999 },
      { from: 395001, to: 395999 },
      { from: 411001, to: 411999 },
      { from: 422001, to: 422999 },
      { from: 440001, to: 440999 },
      { from: 452001, to: 452999 },
      { from: 500001, to: 500999 },
      { from: 560001, to: 560999 },
      { from: 600001, to: 600999 },
      { from: 682001, to: 682999 },
      { from: 700001, to: 700999 },
    ],
    shippingFee: 199,
    packingFee: 149,
    estHours: 36,
    eta: "24–48 h express air delivery (dispatch Mon–Wed only)",
    isActive: true,
  },
  blockedDates: [],
};

/* ---------- Care guides (PRD: Guides & Blog) ---------- */

export interface Guide {
  slug: string;
  title: string;
  excerpt: string;
  minutes: number;
  tag: string;
  date: string;
  body: { h?: string; p?: string; list?: string[] }[];
}

export const GUIDES: Guide[] = [
  {
    slug: "acclimate-new-guppy",
    title: "The 15-minute float-and-release acclimation guide",
    excerpt: "The single most important skill after your live fish arrive. Follow this simple routine and your guppies will settle in without shock.",
    minutes: 4,
    tag: "Acclimation",
    date: "2026-12-01",
    body: [
      { p: "Your fish have just travelled in a sealed bag of pure oxygen. The water inside that bag is very different from your tank — in temperature, pH and hardness. Rushing them inside is the number one cause of early losses, so give them a patient, quiet landing." },
      { h: "Step 1 — Float the sealed bag (10 minutes)" },
      { p: "Turn the aquarium light off, place the still-sealed bag on the tank surface and let it float for 10 minutes. This equalises temperature gently without mixing water yet." },
      { h: "Step 2 — Add tank water in small doses (10 minutes)" },
      { p: "Open the bag, roll the edge into a floating collar, and add half a cup of your tank water every 3–4 minutes. This lets the fish adjust to your water chemistry at their own pace." },
      { h: "Step 3 — Net, never pour" },
      { p: "Use a soft net to lift the fish out and release them into the tank. Never pour shipping water into your aquarium — it carries waste and stress hormones from transit." },
      { list: ["Keep lights off for the rest of the day", "Do not feed for the first 12 hours", "Skip water changes for 48 hours", "Expect glass-surfing or hiding on day one — it is normal"] },
    ],
  },
  {
    slug: "tank-cycling-101",
    title: "Tank cycling 101: why 7 patient days beat 7 dead fish",
    excerpt: "New tank syndrome is avoidable. Learn how the nitrogen cycle works and how to have your filter mature before the first fish ever arrives.",
    minutes: 6,
    tag: "Basics",
    date: "2026-11-18",
    body: [
      { p: "Every aquarium runs on invisible biology. Fish waste becomes ammonia, which is toxic. Beneficial bacteria living in your filter convert ammonia into nitrite and then into far safer nitrate. A brand-new filter has none of these bacteria — that is why a tank must be cycled before stocking." },
      { h: "Fishless cycling, the easy way" },
      { p: "Set up the tank, run the filter, and dose a tiny pinch of fish food every day as an ammonia source — or use pure ammonia from a fish store. Test water every other day with a liquid test kit. First you will see ammonia spike, then nitrite, and finally nitrate appearing while both toxins fall to zero. That signature takes 1–3 weeks at 25–28 °C." },
      { h: "Speed it up" },
      { list: ["Seed the filter with media from an established tank", "Keep the heater at 26–28 °C", "Run strong aeration — bacteria need oxygen", "Use a bottled bacteria starter to shorten the wait"] },
      { p: "When ammonia and nitrite both read 0 and nitrate is present, do a 50% water change and your tank is ready. Order your guppies only then — and they will greet a mature, safe home instead of a chemical trap." },
    ],
  },
  {
    slug: "big-ear-guppy-care",
    title: "Big Ear (Dumbo) guppy care: keeping fins huge and colours electric",
    excerpt: "Big Ear guppies are hardy, but their giant fins deserve special care. Water quality, diet and tank mates decide how spectacular they look.",
    minutes: 5,
    tag: "Guppy care",
    date: "2026-12-10",
    body: [
      { p: "The Red Mosaic Big Ear guppy is famous for two things: enormous fan-shaped pectoral fins that flutter like wings, and a metallic body that shifts between blue, silver and green under good light. Those fins are living tissue — they grow their best in clean, warm, slightly alkaline water." },
      { h: "Water is everything" },
      { p: "Target 22–28 °C, pH 6.8–7.8, and change 25–30% of the water weekly. Nitrates above 40 ppm will dull colours and shorten fin growth, so never skip maintenance. A gentle sponge or baffle-protected filter is ideal — huge pectoral fins make strong currents exhausting." },
      { h: "Feeding for colour" },
      { list: ["Staple: crushed micro pellets or flake, twice a day", "Colour boost: frozen or live bloodworms, daphnia 2–3 times a week", "Blanched spinach or peas once a week aids digestion", "Feed only what they finish in 60 seconds"] },
      { h: "Tank mates that respect big fins" },
      { p: "Guppies are peaceful community fish. Avoid fin-nippers like tiger barbs and large aggressive species. Neon tetras, corydoras, harlequin rasboras and shrimp are excellent company in a planted 40 L+ tank." },
    ],
  },
  {
    slug: "beginner-combo-setup",
    title: "The ₹3,000 beginner combo: a complete guppy tank shopping list",
    excerpt: "Everything you actually need (and the marketing you can ignore) to start a thriving first aquarium for your new guppies.",
    minutes: 5,
    tag: "Setup",
    date: "2026-11-30",
    body: [
      { p: "You do not need an ocean of equipment to keep guppies successfully. This is the exact starter kit we recommend to every first-time buyer at Finora Aquatics." },
      { h: "The essentials" },
      { list: ["Tank: 2-foot (60 × 30 × 30 cm), about 40–60 L", "Filter: sponge filter or small hang-on-back with gentle flow", "Heater: 50–100 W adjustable (guppies are tropical)", "Substrate: 2 kg fine gravel or sand", "Live plants: hornwort, java moss, amazon sword — they process waste and look beautiful", "LED light on a 8-hour timer", "Liquid test kit: pH, ammonia, nitrite, nitrate", "Water conditioner to dechlorinate tap water"] },
      { h: "What you can skip" },
      { p: "Undergravel plates, powerful canisters, CO₂ kits and 'instant bacteria' miracle bottles are unnecessary for a planted guppy tank. Put that budget into a second female guppy group and quality food instead." },
      { h: "Stocking plan" },
      { p: "Start with one tri or pair, wait two weeks, then add more. Slow stocking keeps water stable and gives you time to enjoy watching behaviour settle. Fish keeping is a marathon of small joys, not a sprint to a full tank." },
    ],
  },
];

/* ---------- Reviews (home page) ---------- */

export const REVIEWS = [
  {
    name: "Aditya K.",
    city: "Andheri, Mumbai",
    text: "Ordered the Big Ear guppy pair on WhatsApp and got a same-evening slot. Fish arrived fat, active and exactly like the photo. The acclimation guide on the box was a nice touch.",
    stars: 5,
  },
  {
    name: "Sneha R.",
    city: "Pune (express)",
    text: "First time buying fish online and I was terrified. The oxygen-packed box, the dispatch Monday confirmation and the WhatsApp updates made it feel so safe. Both pairs are thriving.",
    stars: 5,
  },
  {
    name: "Mahesh T.",
    city: "Kalyan, Mumbai",
    text: "My trio had one shy female hiding all evening, so I reported it with an unboxing clip. Wallet credit came through the same afternoon. That DOA guarantee is not just marketing.",
    stars: 5,
  },
];
