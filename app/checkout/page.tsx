import type { Metadata } from "next";
import CheckoutClient from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Secure Checkout — Prepaid Live Fish Delivery",
  description:
    "Validate your pincode, choose a dispatch slot and pay securely. Insulated oxygenated packing is free on orders above ₹1,500.",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Safe live checkout</div>
        <h1>Tank to <em>your tank.</em></h1>
        <p className="lede">
          We verify stock on our server, reserve your fish for 10 minutes and show you
          the exact dispatch + delivery dates before payment. Live fish are prepaid-only
          for their safety.
        </p>
      </div>

      <CheckoutClient />
    </div>
  );
}
