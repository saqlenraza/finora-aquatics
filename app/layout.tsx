import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Manrope } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import RevealProvider from "@/components/RevealProvider";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { getProducts } from "@/lib/db";
import { SITE } from "@/lib/config";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const DESCRIPTION =
  "Buy healthy, 7-day quarantined live aquarium fish online in India. Red Mosaic Big Ear guppies packed in pure oxygen with insulated boxes, Mumbai same-day delivery and express pan-India live arrival guarantee.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description: DESCRIPTION,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  keywords: [
    "buy guppy fish online",
    "live aquarium fish India",
    "Red Mosaic Big Ear guppy",
    "guppies for sale",
    "quarantined aquarium fish",
    "live fish delivery Mumbai",
    "ornamental fish shop",
    "guppy pair trio school",
  ],
  category: "shopping",
  formatDetection: { telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: `${SITE.name} — ${SITE.tagline}`,
    description:
      "Quarantined live guppies, oxygen-packed shipping, live arrival guarantee and WhatsApp order support across India.",
    url: SITE.url,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#05252b",
};

/* Sitewide structured data: Organization + WebSite (SEO audit fix — the site
 * previously only had Product JSON-LD on PDPs). */
const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#org`,
      name: SITE.name,
      url: SITE.url,
      email: SITE.supportEmail,
      logo: `${SITE.url}/icon.svg`,
      address: {
        "@type": "PostalAddress",
        addressLocality: SITE.city,
        addressCountry: "IN",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE.url}/#org` },
    },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = getProducts();

  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body className={manrope.variable}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
        <CartProvider products={products}>
          <Suspense fallback={null}>
            <Header />
          </Suspense>
          <main id="main">{children}</main>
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
