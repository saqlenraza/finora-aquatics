import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Live Arrival Guarantee & DOA Policy",
  description:
    "100% live arrival guarantee: unboxing video rules, 4-hour claim window, instant wallet credit or refund. Finora Aquatics DOA policy explained.",
  alternates: { canonical: "/live-arrival-guarantee" },
};

export default function LiveArrivalPage() {
  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Trust &amp; safety</div>
        <h1>Live arrival <em>guarantee.</em></h1>
        <p className="lede">
          Every Finora order is insured. If a fish does not arrive alive, we make it right —
          fast, transparently, and without arguing with you.
        </p>
      </div>

      <div className="content-page">
        <h2>The promise</h2>
        <p>
          We guarantee that every fish leaves our facility healthy, well-fasted, and packed
          in double-sealed bags of pure oxygen inside an insulated thermocol box. If any
          fish arrives dead or dies within transit, we credit its full value to your Finora
          wallet instantly on claim approval — or refund to your original payment method,
          your choice.
        </p>

        <h2>How to claim (2 minutes)</h2>
        <ul>
          <li><b>Window:</b> report from your order page within <b>4 hours</b> of the marked delivery time.</li>
          <li><b>Proof:</b> an <b>uncut unboxing video</b> is mandatory — show the sealed bag, the fish, and the shipping label in one continuous shot before opening the bag.</li>
          <li>Photos are accepted only when the fish is clearly visible inside the intact sealed bag.</li>
          <li>Submit from <b>My Orders → Report DOA issue</b> or directly on the order tracking page.</li>
        </ul>

        <h2>What happens next</h2>
        <p>
          Our team reviews the proof, usually within a few working hours. Approved claims
          credit the affected item&apos;s value to your wallet immediately (visible in My
          Account), or we refund to source — UPI/card refunds settle in 3–5 working days.
        </p>

        <h2>What the guarantee does not cover</h2>
        <ul>
          <li>Deaths after successful acclimation caused by water quality, aggression, or tankmates.</li>
          <li>Deliveries where nobody was available to receive the parcel on the first attempt.</li>
          <li>Wrong Environment (e.g., adding tropical fish to an unheated tank) after 4 hours have passed.</li>
          <li>Claims without the uncut unboxing proof.</li>
        </ul>

        <h2>Why prepaid only?</h2>
        <p>
          Live fish are prepaid-only (no COD). A refused parcel spends an extra day in a
          courier hub — and for us, that isn&apos;t a return, it&apos;s a life. Prepayment also
          lets us reserve stock the moment you order so the last fish can never be double-sold.
        </p>

        <div className="panel mt-3">
          <h3>Have a problem right now?</h3>
          <p className="note">Open your order page and tap <b>Report DOA issue</b> — or message us on WhatsApp and we&apos;ll walk you through it.</p>
          <Link className="btn small dark" href="/account/orders">Open my orders <span>→</span></Link>
        </div>
      </div>
    </div>
  );
}
