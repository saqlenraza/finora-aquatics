import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { GUIDES } from "@/lib/data";
import { SITE } from "@/lib/config";

type Params = { slug: string };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) return { title: "Guide not found" };
  return {
    title: g.title,
    description: g.excerpt,
    alternates: { canonical: `/guides/${slug}` },
    openGraph: {
      title: g.title,
      description: g.excerpt,
      type: "article",
      images: [{ url: "/guppy.jpg", width: 400, height: 366, alt: g.title }],
    },
  };
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) notFound();

  /* Article structured data (SEO audit addition) */
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.excerpt,
    datePublished: g.date,
    dateModified: g.date,
    inLanguage: "en-IN",
    image: `${SITE.url}/guppy.jpg`,
    mainEntityOfPage: `${SITE.url}/guides/${g.slug}`,
    author: { "@type": "Organization", name: SITE.name, url: SITE.url },
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
  };

  return (
    <div className="page wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <div className="article">
        <div className="guide-meta mb-2">
          <span className="pill">{g.tag}</span>
          <span>{g.minutes} min read · updated {new Date(g.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
        </div>
        <h1>{g.title}</h1>
        <p className="lede" style={{ color: "var(--muted)", fontSize: 17, lineHeight: 1.7 }}>{g.excerpt}</p>

        <div className="pdp-photo mt-3" style={{ maxWidth: 560 }}>
          <Image src="/guppy.jpg" alt="Red Mosaic Big Ear guppy" width={560} height={400} style={{ width: "100%", height: "auto", objectFit: "cover" }} />
        </div>

        <div className="body mt-3">
          {g.body.map((block, i) => (
            <div key={i}>
              {block.h && <h2>{block.h}</h2>}
              {block.p && <p>{block.p}</p>}
              {block.list && (
                <ul>
                  {block.list.map((li) => <li key={li}>{li}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>

        <div className="panel mt-3">
          <h3>Ready for your first fish?</h3>
          <p className="note">Quarantined Red Mosaic Big Ear guppies, oxygen-packed and insured to your door.</p>
          <Link className="btn small" href="/shop">Shop live fish <span>↗</span></Link>
        </div>
      </div>
    </div>
  );
}
