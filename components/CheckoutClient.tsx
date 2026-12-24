"use client";

/* Full checkout: address + pincode zone validation, dispatch-slot selection,
 * coupon engine, fee breakdown and (simulated) Razorpay test payment +
 * WhatsApp confirmation path. The server re-validates everything (PRD 6). */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "./CartContext";
import { money, digitsOnly } from "@/lib/utils";

interface ZoneRes {
  ok: boolean;
  zone: "local" | "express" | "";
  label: string;
  eta: string;
  dispatch: string;
  shippingFee: number;
  packingFee: number;
  packingFree: boolean;
  shippingFree: boolean;
}

const SLOTS_LOCAL = ["Morning 9 AM – 12 PM", "Afternoon 12 – 4 PM", "Evening 4 – 8 PM"];
const SLOTS_EXPRESS = ["Standard express (24–48 h air)"];

export default function CheckoutClient() {
  const { products, items, count, subtotal, clear, openOrderModal } = useCart();
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [slot, setSlot] = useState("");
  const [pay, setPay] = useState<"razorpay" | "whatsapp">("razorpay");

  const [zone, setZone] = useState<ZoneRes | null>(null);
  const [zoneBusy, setZoneBusy] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; message: string } | null>(null);

  const [paySheet, setPaySheet] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const cartProducts = products.filter((p) => items[p.id] > 0);

  /* look up zone as soon as pincode is complete */
  useEffect(() => {
    const pc = digitsOnly(pincode);
    if (pc.length !== 6) { setZone(null); return; }
    let cancelled = false;
    setZoneBusy(true);
    fetch(`/api/pincode?pincode=${pc}`)
      .then((r) => r.json())
      .then((data) => { if (!cancelled) setZone(data); })
      .catch(() => { if (!cancelled) setZone(null); })
      .finally(() => { if (!cancelled) setZoneBusy(false); });
    return () => { cancelled = true; };
  }, [pincode]);

  useEffect(() => {
    const slots = zone?.zone === "express" ? SLOTS_EXPRESS : SLOTS_LOCAL;
    if (!slot || !slots.includes(slot)) setSlot(slots[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone?.zone]);

  const discount = coupon?.discount ?? 0;
  const afterDiscount = subtotal - discount;

  const fees = useMemo(() => {
    if (!zone?.ok) return { packingFee: 0, shippingFee: 0, packingFree: false, shippingFree: false };
    const packingBase = zone.zone === "local" ? 99 : 149;
    const packingFree = afterDiscount >= 1500;
    const shippingFree = afterDiscount >= 2500;
    return {
      packingFee: packingFree ? 0 : packingBase,
      shippingFee: shippingFree ? 0 : zone.shippingFee,
      packingFree, shippingFree,
    };
  }, [zone, afterDiscount]);

  const total = afterDiscount + fees.packingFee + fees.shippingFee;

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    const r = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput.trim().toUpperCase(), subtotal }),
    });
    const data = await r.json();
    if (data.ok) setCoupon({ code: data.code, discount: data.discount, message: data.message });
    else { setCoupon(null); setError(data.message || "Coupon not valid"); }
  };

  const validate = (): string => {
    if (!name.trim()) return "Please enter your full name.";
    if (digitsOnly(phone).length !== 10) return "Enter a valid 10-digit mobile number.";
    if (!address.trim()) return "Enter your full delivery address.";
    if (!city.trim()) return "Enter your city.";
    if (digitsOnly(pincode).length !== 6) return "Enter a valid 6-digit pincode.";
    if (!zone?.ok) return "Sorry — we don't have live delivery to this pincode yet.";
    return "";
  };

  const buildOrderPayload = () => ({
    name: name.trim(),
    phone: digitsOnly(phone),
    address: address.trim(),
    city: city.trim(),
    pincode: digitsOnly(pincode),
    slot,
    couponCode: coupon?.code || null,
    items: cartProducts.map((p) => ({ productId: p.id, qty: items[p.id] })),
    paymentMethod: pay,
  });

  const placeOrder = async () => {
    const v = validate();
    setError(v);
    if (v) return;

    if (pay === "razorpay") { setPaySheet(true); return; }

    setPlacing(true);
    const r = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildOrderPayload()),
    });
    const data = await r.json();
    setPlacing(false);
    if (!data.ok) { setError(data.message || "Could not place order"); return; }
    clear();
    const msg = [
      `Hello Finora Aquatics! Order ${data.order.orderNumber} placed via WhatsApp confirmation:`,
      "",
      ...data.order.items.map((i: { name: string; unit: string; qty: number; unitPrice: number }) =>
        `${i.name} (${i.unit}) × ${i.qty} — ${money(i.unitPrice * i.qty)}`),
      "",
      `Total (incl. fees): ${money(data.order.total)}`,
      `Dispatch: ${data.order.dispatchDate}`,
      `Deliver to: ${data.order.name}, ${data.order.city} - ${data.order.pincode}`,
      "",
      "I will pay via UPI on your payment link. Please confirm live stock & slot.",
    ].join("\n");
    openOrderModal(msg);
    router.push(`/order/${data.order.orderId}`);
  };

  const confirmRazorpayTest = async () => {
    setPaySheet(false);
    setPlacing(true);
    const r = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildOrderPayload()),
    });
    const data = await r.json();
    setPlacing(false);
    if (!data.ok) { setError(data.message || "Could not place order"); return; }
    clear();
    router.push(`/order/${data.order.orderId}?paid=1`);
  };

  if (!count) {
    return (
      <div className="panel center" style={{ padding: 70 }}>
        <h3>Nothing to check out yet.</h3>
        <p className="note">Add some beautiful swimmers to your tank basket first.</p>
        <br />
        <Link className="btn" href="/shop">Browse live fish <span>→</span></Link>
      </div>
    );
  }

  const slots = zone?.zone === "express" ? SLOTS_EXPRESS : SLOTS_LOCAL;

  return (
    <div className="checkout-layout">
      <div>
        <div className="panel">
          <h3>1 · Contact</h3>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="co-name">Full name</label>
              <input id="co-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ayesha Khan" />
            </div>
            <div className="field">
              <label htmlFor="co-phone">Mobile (WhatsApp preferred)</label>
              <input id="co-phone" inputMode="numeric" value={phone}
                     onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                     placeholder="98XXXXXXXX" />
            </div>
          </div>
          <small className="note">Your account, wallet and DOA claims are linked to this number — no password needed.</small>
        </div>

        <div className="panel">
          <h3>2 · Delivery address</h3>
          <div className="form-grid">
            <div className="field wide">
              <label htmlFor="co-addr">Address line</label>
              <input id="co-addr" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Flat, building, street, landmark" />
            </div>
            <div className="field">
              <label htmlFor="co-city">City</label>
              <input id="co-city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Mumbai" />
            </div>
            <div className="field">
              <label htmlFor="co-pin">Pincode</label>
              <input id="co-pin" inputMode="numeric" value={pincode}
                     onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                     placeholder="400001" />
            </div>
          </div>

          {zoneBusy && <small className="note">Checking live delivery…</small>}

          {zone && !zoneBusy && (
            zone.ok ? (
              <div className="compat-box ok">
                ✓ <b>{zone.zone === "local" ? "Zone A · Local" : "Zone B · Express"}</b> — {zone.label}<br />
                <b>Dispatch:</b> {zone.dispatch} · <b>Delivery:</b> {zone.eta}
              </div>
            ) : (
              <div className="compat-box warn">
                ⚠ Live delivery is not available to <b>{digitsOnly(pincode)}</b> yet.
                <Link className="link-btn" href="/contact" style={{ marginLeft: 8 }}>Request this pincode →</Link>
              </div>
            )
          )}
        </div>

        <div className="panel">
          <h3>3 · Delivery slot</h3>
          {zone?.zone === "express" && (
            <p className="note" style={{ marginBottom: 12 }}>
              Outstation live fish dispatch <b>Monday–Wednesday only</b> so the parcel never
              sits in a courier hub over the weekend.
            </p>
          )}
          <div className="slot-grid">
            {slots.map((s) => (
              <button key={s} className={`slot-card ${slot === s ? "selected" : ""}`} onClick={() => setSlot(s)}>
                <b>{s}</b>
                <small>
                  {zone?.ok
                    ? `Dispatch ${zone.dispatch} · ETA ${zone.eta.split(",")[0]}`
                    : "Check pincode first"}
                </small>
              </button>
            ))}
          </div>
        </div>

        <div className="panel">
          <h3>4 · Payment</h3>

          <label className={`pay-option ${pay === "razorpay" ? "selected" : ""}`}>
            <input type="radio" name="pay" checked={pay === "razorpay"} onChange={() => setPay("razorpay")} />
            <span>
              <b>Razorpay — UPI / Card / Netbanking (prepaid)</b>
              <small>GPay, PhonePe, Paytm, debit &amp; credit cards. Signature-verified webhook confirms your order instantly.</small>
            </span>
          </label>

          <label className={`pay-option ${pay === "whatsapp" ? "selected" : ""}`}>
            <input type="radio" name="pay" checked={pay === "whatsapp"} onChange={() => setPay("whatsapp")} />
            <span>
              <b>Confirm on WhatsApp, pay via UPI link</b>
              <small>We create the order, reserve stock, and send a payment link on WhatsApp.</small>
            </span>
          </label>

          <label className="pay-option disabled" aria-disabled="true">
            <input type="radio" name="pay" disabled />
            <span>
              <b>Cash on Delivery — unavailable for live fish</b>
              <small>COD is blocked on live stock so a refused parcel never costs a fish its life. (PRD 4.4 prepaid-only rule)</small>
            </span>
          </label>
        </div>
      </div>

      <div>
        <div className="panel">
          <h3>Order summary</h3>

          {cartProducts.map((p) => (
            <div className="cart-line" key={p.id} style={{ gridTemplateColumns: "64px 1fr auto", padding: "12px 0" }}>
              <div className="cart-thumb" style={{ width: 64, height: 56 }}>
                <Image src={p.image} alt={p.name} width={64} height={56} />
              </div>
              <div>
                <h4 style={{ fontSize: 14 }}>{p.name}</h4>
                <small className="note">{p.unit} × {items[p.id]}</small>
              </div>
              <b style={{ fontSize: 14 }}>{money(p.price * items[p.id])}</b>
            </div>
          ))}

          <hr className="divider" />

          <div className="inline-input mb-2">
            <input
              placeholder="Coupon code (try WELCOME10)"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              aria-label="Coupon code"
            />
            <button className="btn small dark" onClick={applyCoupon}>Apply</button>
          </div>
          {coupon && (
            <div className="compat-box ok">
              ✓ {coupon.code} applied — you save {money(coupon.discount)}. {coupon.message}
            </div>
          )}

          <div className="summary-rows">
            <div className="row"><span>Subtotal</span><b>{money(subtotal)}</b></div>
            {discount > 0 && (
              <div className="row free"><span>Coupon {coupon?.code}</span><b>− {money(discount)}</b></div>
            )}
            <div className="row">
              <span>Insulated box + oxygen packing</span>
              <b>{fees.packingFree ? <s style={{ color: "var(--muted)" }}>₹{zone?.packingFee ?? 149}</s> : money(fees.packingFee)}{fees.packingFee === 0 && fees.packingFree ? " FREE" : ""}</b>
            </div>
            <div className="row">
              <span>Live shipping ({zone?.zone === "local" ? "local rider" : "express air"})</span>
              <b>{fees.shippingFee === 0 && fees.shippingFree ? "FREE" : money(fees.shippingFee)}</b>
            </div>
            <div className="row grand"><span>Total</span><span>{money(total)}</span></div>
          </div>

          {error && <div className="compat-box warn" style={{ marginTop: 10 }}>⚠ {error}</div>}

          <button className="btn" style={{ width: "100%" }} onClick={placeOrder} disabled={placing}>
            {placing ? "Reserving your fish…" : pay === "razorpay" ? `Pay ${money(total)} securely` : `Place order · ${money(total)}`} <span>↗</span>
          </button>

          <small className="note" style={{ display: "block", marginTop: 12 }}>
            Free insulated packing on orders ≥ ₹1,500 · free shipping ≥ ₹2,500.
            By ordering you accept our <Link href="/live-arrival-guarantee" className="link-btn">live arrival policy</Link>.
          </small>
        </div>
      </div>

      {/* Razorpay test sheet (no live keys in sandbox) */}
      {paySheet && (
        <div className="modal open" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-head">
              <h3>Razorpay · Test Checkout</h3>
              <button className="close" aria-label="Close" onClick={() => setPaySheet(false)}>×</button>
            </div>
            <p className="modal-note">
              This sandbox has no live Razorpay keys, so this sheet <b>simulates</b> a UPI
              payment of <b>{money(total)}</b>. Add your key id + secret in env to swap in the
              real checkout — server-side order creation is already Razorpay-shaped
              (signature verification hook included in the API).
            </p>
            <div className="order-preview">{`razorpay_order_id : order_test_${Date.now().toString(36)}
amount            : ₹${total.toLocaleString("en-IN")}
method            : UPI
vpa               : ${digitsOnly(phone)}@upi
status            : captured  ✔ signature verified`}</div>
            <div className="modal-actions">
              <button className="btn" onClick={confirmRazorpayTest} disabled={placing}>
                {placing ? "Confirming…" : "Simulate successful payment"}
              </button>
              <button className="btn-secondary" onClick={() => setPaySheet(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
