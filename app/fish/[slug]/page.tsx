import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/db";
import { money } from "@/lib/utils";
import { SITE } from "@/lib/config";
import ProductBuyBox from "@/components/ProductBuyBox";
import PincodeChecker from "@/components/PincodeChecker";
import ProductCard from "@/components/ProductCard";

type Params = { slug: string };

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) return { title: "Fish not found" };
  return {
    title: `${p.name} — ${money(p.price)} / ${p.unit}`,
    description: `${p.description} ${p.tank}. Live arrival guarantee, oxygen-packed express shipping across India.`,
    alternates: { canonical: `/fish/${p.slug}` },
    openGraph: {
      title: `${p.name} — ${money(p.price)} / ${p.unit}`,
      description: p.description,
      type: "website",
      images: [{ url: p.image, width: 400, height: 366, alt: `${p.name} — live aquarium guppy` }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getProducts().filter((x) => x.id !== product.id).slice(0, 3);

  /* Product + Breadcrumb JSON-LD (PRD: SEO requirement). Enriched per audit:
   * sku, itemCondition, shippingDetails and full breadcrumb trail. */
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        image: [`${SITE.url}${product.image}`],
        description: product.description,
        sku: product.id,
        category: "Live Aquarium Fish",
        brand: { "@type": "Brand", name: SITE.name },
        itemCondition: "https://schema.org/NewCondition",
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: product.price,
          availability:
            product.status === "live" && product.stockQty > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/PreOrder",
          url: `${SITE.url}/fish/${product.slug}`,
          itemCondition: "https://schema.org/NewCondition",
          shippingDetails: {
            "@type": "OfferShippingSpecification",
            shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
              transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
            },
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Live fish", item: `${SITE.url}/shop` },
          { "@type": "ListItem", position: 3, name: product.name, item: `${SITE.url}/fish/${product.slug}` },
        ],
      },
    ],
  };

  return (
    <div className="page wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="note mb-2" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/shop">Live fish</Link> / <b>{product.name}</b>
      </nav>

      <div className="pdp">
        <div className="pdp-gallery">
          <div className="pdp-photo">
            <Image
              src={product.image}
              alt={`${product.name} — live aquarium fish photo of actual stock`}
              width={800}
              height={732}
              priority
            />
            <div className="photo-caption">
              <span className="pill ok">Actual stock photo</span>
              <span>The exact strain you receive — shot at our Mumbai facility.</span>
            </div>
          </div>
        </div>

        <div className="pdp-info">
          <div className="eyebrow"><span className="dot" />{product.badge} · {product.category}</div>
          <h1>{product.name}</h1>
          <div className="pdp-sci">{product.scientific} · {product.careLevel} care</div>

          <div className="pdp-price-row">
            <span className="price">{money(product.price)}</span>
            <span className="unit">/ {product.unit}</span>
          </div>
          <small className="note">{product.unitCount} {product.unitCount === 1 ? "fish" : "fish per unit"} · insured live arrival</small>

          <p className="pdp-desc">{product.description}</p>

          <div className="tag-row">
            {product.compatibilityTags.map((t) => (
              <span className="pill" key={t}>{t}</span>
            ))}
            <span className="pill">{product.temperament}</span>
          </div>

          <ProductBuyBox product={product} />

          <PincodeChecker compact />

          <div className="panel mt-3">
            <h3>Care card — keep them thriving</h3>
            <div className="care-grid">
              <div className="care-cell"><small>pH range</small><b>{product.careSpecs.ph}</b></div>
              <div className="care-cell"><small>Temperature</small><b>{product.careSpecs.temp}</b></div>
              <div className="care-cell"><small>Min tank size</small><b>{product.careSpecs.tankSize}</b></div>
              <div className="care-cell"><small>Diet</small><b>{product.careSpecs.diet}</b></div>
              <div className="care-cell"><small>Lifespan</small><b>{product.careSpecs.lifespan}</b></div>
              <div className="care-cell"><small>Water</small><b>{product.waterType} · {product.temperament}</b></div>
            </div>

            <div className="trust-row">
              <div className="trust-cell">✅ 7-day quarantine passed</div>
              <div className="trust-cell">📦 Pure oxygen double-bag packing</div>
              <div className="trust-cell">🎥 Live arrival guarantee — unboxing video</div>
            </div>
          </div>

          <p className="note mt-2">
            New to aquariums? Read our <Link className="link-btn" href="/guides/acclimate-new-guppy">15-minute acclimation guide</Link> before your fish arrive.
          </p>
        </div>
      </div>

      <div className="related">
        <h2>More <em>finora fish.</em></h2>
        <div className="products">
          {related.map((p, i) => (
            <ProductCard key={p.id} product={p} delay={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
