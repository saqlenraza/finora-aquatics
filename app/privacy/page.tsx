import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Finora Aquatics stores and protects your data: phone numbers, addresses, order history, WhatsApp updates.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Policies" titleRest="Privacy" titleEm="policy.">
      <h2>What we collect</h2>
      <ul>
        <li>Name, mobile number and delivery address — to pack, dispatch and deliver your order.</li>
        <li>Optional email — for invoices and stock alerts.</li>
        <li>Order history and DOA claims — for guarantees and support.</li>
      </ul>

      <h2>What we never do</h2>
      <ul>
        <li>Sell or rent your data to anyone. Ever.</li>
        <li>Send marketing spam; WhatsApp messages are strictly order-related updates.</li>
        <li>Store card details — payments are handled entirely by our PCI-compliant gateway (Razorpay/Cashfree).</li>
      </ul>

      <h2>Your controls</h2>
      <p>
        Write to <b>care@finoraaquatics.in</b> to export or delete your account data. We
        action deletion requests within 7 days, retaining only what law requires for tax
        invoices.
      </p>
    </LegalPage>
  );
}
