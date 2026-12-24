/* Tiny JSON-file datastore (MVP stand-in for PostgreSQL/Prisma from the PRD).
 * All server-side state persists in ../data/db.json so admin edits, orders,
 * wallet credits and claims survive restarts inside this sandbox. */

import fs from "fs";
import path from "path";
import { randomBytes } from "crypto";
import {
  SEED_PRODUCTS, SEED_COUPONS, SEED_ZONES,
  type Product, type Coupon, type ZonesConfig,
} from "./data";

/* Vercel's serverless filesystem is read-only outside /tmp — keep runtime
 * state there when running on Vercel, and in ../data/db.json in the sandbox. */
const DB_DIR = process.env.VERCEL
  ? "/tmp/finora-aquatics-db"
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "db.json");

export interface OrderItem {
  productId: string;
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
}

export interface StatusLogEntry {
  status: string;
  at: string;
  note: string;
}

export interface Order {
  orderId: string;
  orderNumber: string;
  phone: string;
  name: string;
  address: string;
  city: string;
  pincode: string;
  zone: "local" | "express";
  slot: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  packingFee: number;
  shippingFee: number;
  total: number;
  paymentMethod: "razorpay" | "whatsapp";
  paymentStatus: "paid (test)" | "pending (pay on WhatsApp)";
  orderStatus: "Placed" | "Fasting" | "Oxygen Packed" | "Dispatched" | "Out for Delivery" | "Delivered" | "Cancelled";
  dispatchDate: string;
  deliveryEta: string;
  awb: string | null;
  trackingUrl: string | null;
  createdAt: string;
  deliveredAt: string | null;
  statusLog: StatusLogEntry[];
  whatsappUpdates: StatusLogEntry[];
}

export interface DoaClaim {
  id: string;
  orderId: string;
  phone: string;
  affectedItems: string;
  proofName: string;
  proofSize: number;
  status: "pending" | "approved" | "rejected";
  resolution: "wallet" | "refund" | null;
  creditAmount: number;
  adminNotes: string;
  createdAt: string;
}

export interface StockAlert {
  id: string;
  productId: string;
  contact: string;
  channel: "WhatsApp/Email";
  notified: boolean;
  createdAt: string;
  notifiedAt: string | null;
}

export interface PincodeRequest {
  id: string;
  pincode: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface UserRecord {
  phone: string;
  name: string;
  email?: string;
  walletBalance: number;
  addresses: { full_name: string; address_line: string; city: string; pincode: string; is_default: boolean }[];
  createdAt: string;
}

export interface DbShape {
  products: Product[];
  coupons: Coupon[];
  zones: ZonesConfig;
  orders: Order[];
  users: Record<string, UserRecord>;
  doaClaims: DoaClaim[];
  stockAlerts: StockAlert[];
  pincodeRequests: PincodeRequest[];
  contactMessages: ContactMessage[];
}

let queue: Promise<unknown> = Promise.resolve();

/* Deep-copy helper for seed structures (no Date calls — prerender-safe). */
function copy<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

function freshDb(): DbShape {
  return {
    products: copy(SEED_PRODUCTS),
    coupons: copy(SEED_COUPONS),
    zones: copy(SEED_ZONES),
    orders: [],
    users: {},
    doaClaims: [],
    stockAlerts: [],
    pincodeRequests: [],
    contactMessages: [],
  };
}

const EMPTY_COLLECTIONS = {
  orders: [] as Order[],
  users: {} as Record<string, UserRecord>,
  doaClaims: [] as DoaClaim[],
  stockAlerts: [] as StockAlert[],
  pincodeRequests: [] as PincodeRequest[],
  contactMessages: [] as ContactMessage[],
};

export function readDb(): DbShape {
  try {
    const parsed = {
      ...EMPTY_COLLECTIONS,
      ...JSON.parse(fs.readFileSync(DB_PATH, "utf8")),
    } as DbShape;
    /* fill catalog defaults only if a hand-edited db dropped them */
    if (!Array.isArray(parsed.products) || parsed.products.length === 0) {
      parsed.products = copy(SEED_PRODUCTS);
    }
    if (!Array.isArray(parsed.coupons) || parsed.coupons.length === 0) {
      parsed.coupons = copy(SEED_COUPONS);
    }
    if (!parsed.zones || !parsed.zones.local || !parsed.zones.express) {
      parsed.zones = copy(SEED_ZONES);
    }
    return parsed;
  } catch {
    /* first boot — serve the seed; it persists on the first write */
    return freshDb();
  }
}

export function writeDb(db: DbShape): void {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const tmp = DB_PATH + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_PATH);
}

/** Serialise read-modify-write cycles so concurrent requests never clobber data. */
export function updateDb<T>(fn: (db: DbShape) => T): Promise<T> {
  const run = queue.then(() => {
    const db = readDb();
    const result = fn(db);
    writeDb(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export function newId(prefix: string): string {
  return `${prefix}_${randomBytes(4).toString("hex")}`;
}

export function getProducts(): Product[] {
  return readDb().products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return readDb().products.find((p) => p.slug === slug);
}

export function getOrderBy(orderId: string, phone?: string): Order | undefined {
  return readDb().orders.find(
    (o) => o.orderId === orderId && (!phone || o.phone === phone),
  );
}
