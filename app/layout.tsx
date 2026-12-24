import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import RevealProvider from "@/components/RevealProvider";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { getProducts } from "@/lib/db";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description:
    "Buy healthy, 7-day quarantined live aquarium fish online in India. Red Mosaic Big Ear guppies packed in pure oxygen with insulated boxes, Mumbai same-day delivery and express pan-India live arrival guarantee.",
  openGraph: {
    title: `${SITE.name} — ${SITE.tagline}`,
    description:
      "Quarantined live guppies, oxygen-packed shipping, live arrival guarantee and WhatsApp order support across India.",
    images: [{ url: "/guppy.jpg", width: 400, height: 366 }],
    type: "website",
  },
  icons: {
    icon: [
      {
        url:
          "data:image/svg+xml," +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 55 40"><rect width="55" height="40" rx="9" fill="#082f35"/><path d="M8 20Q23 1 40 18L49 9L46.5 20L49 31L40 22Q23 39 8 20Z" fill="#ff6038"/><circle cx="18" cy="18.5" r="2.6" fill="#082f35"/></svg>`,
          ),
      },
    ],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = getProducts();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <CartProvider products={products}>
          <Suspense fallback={null}>
            <Header />
          </Suspense>
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppFloat />
          <Suspense fallback={null}>
            <RevealProvider />
          </Suspense>
        </CartProvider>
      </body>
    </html>
  );
}
