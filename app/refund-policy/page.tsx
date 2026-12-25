import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Finora Aquatics refunds and cancellations: DOA wallet credits, refunds to source, cancellation windows and live-fish return rules.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <LegalPage eyebrow="Policies" titleRest="Refunds &" titleEm="cancellations.">
      <h2>Cancellations by you</h2>
      <p>
        Orders can be cancelled free of charge until they are marked <b>Oxygen Packed</b>.
        After packing begins, the parcel is committed to travel — contact us on WhatsApp
        immediately and we will try to intercept it.
      </p>

      <h2>Cancellations by us</h2>
      <p>
        If your fish fail our pre-dispatch health check, or your zone is paused due to
        weather, we cancel and refund 100% to source. You will always get the WhatsApp
        message first with the reason and the choice to reschedule instead.
      </p>

      <h2>DOA refunds &amp; wallet credit</h2>
      <ul>
        <li>Approved DOA claims are credited instantly to your Finora wallet, or refunded to your original payment method on request (3–5 working days).</li>
        <li>Credit equals the value of the affected fish, excluding shipping and packing fees.</li>
        <li>The uncut unboxing video requirement applies (see the live arrival guarantee).</li>
      </ul>

      <h2>Returns of live fish</h2>
      <p>
        For obvious welfare reasons, live fish cannot be returned once accepted at your
        door. If a fish is sick after successful acclimation, message us — we will guide
        treatment and, where a clear fault of ours is proven, make it right with credit.
      </p>
    </LegalPage>
  );
}
