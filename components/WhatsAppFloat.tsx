"use client";

import { SITE } from "@/lib/config";

export default function WhatsAppFloat() {
  const open = () => {
    if (/^\d{8,15}$/.test(SITE.whatsappNumber)) {
      window.open(
        `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent("Hello Finora Aquatics! I need help with live fish.")}`,
        "_blank", "noopener,noreferrer",
      );
    } else {
      window.location.href = "/contact";
    }
  };

  return (
    <button className="wa-float" onClick={open} aria-label="Chat on WhatsApp">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.83 14.12c-.25.7-1.45 1.33-2.02 1.42-.52.08-1.17.11-1.89-.12-.44-.14-1-.32-1.71-.63-3.01-1.3-4.97-4.32-5.12-4.52-.15-.2-1.22-1.63-1.22-3.11 0-1.48.78-2.21 1.05-2.51.27-.3.6-.38.8-.38.2 0 .4 0 .58.01.18.01.43-.07.67.52.25.6.85 2.07.93 2.22.07.15.12.33.02.53-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.31.31-.13.61.18.3.79 1.31 1.7 2.12 1.17 1.05 2.16 1.37 2.46 1.52.3.15.48.13.65-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.27.1 1.75.82 2.05.97.3.15.5.23.58.35.07.13.07.73-.18 1.43z" />
      </svg>
    </button>
  );
}
