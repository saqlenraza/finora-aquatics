import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Reach Finora Aquatics on WhatsApp for live fish support, bulk orders and pincode requests. Quarantine facility visits by appointment.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />We reply fast</div>
        <h1>Contact <em>us.</em></h1>
      </div>

      <div className="checkout-layout">
        <ContactForm />

        <div>
          <div className="panel">
            <h3>WhatsApp support (fastest)</h3>
            <p className="note">
              Order updates, acclimation help and DOA claims all run on WhatsApp.
              Drop us a message with your order number and we&apos;ll jump in.
            </p>
            <p className="note mt-1">
              Business WhatsApp: <b>{SITE.whatsappNumber ? `+${SITE.whatsappNumber}` : "set your number in lib/config.ts → SITE.whatsappNumber"}</b><br />
              Email: <b>{SITE.supportEmail}</b>
            </p>
          </div>

          <div className="panel">
            <h3>Quarantine facility visits</h3>
            <p className="note">
              Unit 7, Fish Lane, Off SV Road,<br />
              Andheri West, Mumbai 400058<br />
              Mon–Sat · 11 AM – 7 PM · by appointment
            </p>
          </div>

          <div className="panel">
            <h3>Pincode not served?</h3>
            <p className="note">
              We expand Zone B every month. Check your pincode on any product page and tap
              <b> Request this pincode</b> — it lands directly in our expansion queue.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
