import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description:
    "Finora Aquatics shipping policy: zones, dispatch calendar, packing fees, delivery slots and monsoon handling for live fish.",
  alternates: { canonical: "/shipping-policy" },
};

export default function ShippingPolicyPage() {
  return (
    <LegalPage eyebrow="Policies" titleRest="Shipping" titleEm="policy.">
      <h2>Zones &amp; speeds</h2>
      <ul>
        <li><b>Zone A · Mumbai local:</b> same-day or next-day delivery by local rider in time slots. Dispatch possible any day of the week.</li>
        <li><b>Zone B · Express pan-India:</b> 24–48 h air/express to major cities. Dispatches <b>Monday–Wednesday only</b> so parcels never sit in a courier hub over the weekend.</li>
        <li>Non-serviceable pincodes are shown clearly at checkout, with a &quot;Request this pincode&quot; option.</li>
      </ul>

      <h2>Packing</h2>
      <p>
        Fish are fasted 12–24 h before travel, then double-bagged with pure oxygen and
        cushioned inside a temperature-insulated thermocol box. Insulated-box + oxygen
        packing is <b>₹99 local / ₹149 express, free on orders ≥ ₹1,500</b>. Shipping is
        free on orders ≥ ₹2,500.
      </p>

      <h2>Dispatch calendar &amp; delays</h2>
      <p>
        Your expected dispatch and delivery dates are shown before payment. Weather
        extremes, transport strikes or announced blackout dates may shift dispatch by a
        day or two — we always message you on WhatsApp first and re-confirm your slot.
      </p>

      <h2>Receiving your parcel</h2>
      <ul>
        <li>Someone must be available to receive live fish on the first attempt.</li>
        <li>Record your <b>uncut unboxing video before opening any sealed bag</b> — it is your proof for the live arrival guarantee.</li>
        <li>Start acclimation within 30 minutes of receipt (see our guides).</li>
      </ul>
    </LegalPage>
  );
}
