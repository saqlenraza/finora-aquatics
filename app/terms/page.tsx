import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Finora Aquatics terms of service: orders, live stock availability, payments, guarantees and responsible fish keeping.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Policies" titleRest="Terms of" titleEm="service.">
      <h2>Orders &amp; availability</h2>
      <p>
        Live stock is finite and perishable. Listing availability is verified again on our
        server at checkout; in the rare case of a race at the last fish, the order cannot
        complete and you are notified instantly. Placing an order creates a reservation;
        payment completes the contract.
      </p>

      <h2>Payments</h2>
      <ul>
        <li>Live fish are prepaid-only. COD is unavailable by policy.</li>
        <li>Payments are processed by Razorpay/Cashfree; we never see or store your card or UPI credentials.</li>
      </ul>

      <h2>Live arrival guarantee</h2>
      <p>
        The guarantee applies to dead-on-arrival losses reported within 4 hours of delivery
        with an uncut unboxing video, as detailed on our live arrival page. It is the full
        remedy for transit losses.
      </p>

      <h2>Responsible keeping</h2>
      <p>
        Customers confirm at checkout that their tank meets the minimum size and care
        requirements of the species ordered. We may decline future orders where repeated
        neglect is evident — because the fish&apos;s welfare comes first.
      </p>

      <h2>Liability</h2>
      <p>
        Our maximum liability for any order is limited to the order value. Nothing in these
        terms limits statutory consumer rights under Indian law.
      </p>
    </LegalPage>
  );
}
