import type { Metadata } from "next";
import Link from "next/link";
import HeroSlider from "@/components/HeroSlider";
import ShopSection from "@/components/ShopSection";
import { getProducts } from "@/lib/db";
import { REVIEWS } from "@/lib/data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const MARQUEE = [
  "Quarantined stock", "Oxygenated packing", "Live arrival care",
  "Beginner friendly", "Planted tank ready",
];

function MarqueeRow() {
  return (
    <div>
      {MARQUEE.map((t) => (
        <span key={t} style={{ display: "contents" }}>
          <span>{t}</span><b>✳</b>
        </span>
      ))}
    </div>
  );
}

export default function Home() {
  const products = getProducts();
  const featured = products.filter((p) => p.featured).slice(0, 3);

  return (
    <>
      <HeroSlider featured={featured} />

      <div className="marquee" aria-hidden="true">
        <div className="track">
          <MarqueeRow />
          <MarqueeRow />
        </div>
      </div>

      {/* Quick category cards (PRD sitemap: quick category cards on home) */}
      <section className="shop wrap" id="categories" style={{ paddingBottom: 0 }}>
        <div className="section-heading reveal">
          <div>
            <div className="eyebrow"><span className="dot" />Shop by tank style</div>
            <h2>Pick your<br /><em>aquascape.</em></h2>
          </div>
          <p>
            Every Finora fish is graded for the tank it will live in — from a first
            25-litre desk tank to a lush planted showpiece.
          </p>
        </div>

        <div className="cats reveal">
          <Link className="cat-card teal" href="/shop">
            <div>
              <h3>First tank starters</h3>
              <small>Hardy, forgiving fish for your very first aquarium.</small>
            </div>
            <span className="go">↗</span>
          </Link>
          <Link className="cat-card leaf" href="/shop">
            <div>
              <h3>Planted showpieces</h3>
              <small>Colours that pop against green aquascapes.</small>
            </div>
            <span className="go">↗</span>
          </Link>
          <Link className="cat-card sand" href="/guides">
            <div>
              <h3>Learn before you leap</h3>
              <small>Free acclimation, cycling and guppy care guides.</small>
            </div>
            <span className="go">↗</span>
          </Link>
        </div>
      </section>

      <ShopSection products={products} />

      <section className="story" id="story">
        <div className="story-inner wrap">
          <div className="story-art reveal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/guppy.jpg" alt="Red Mosaic Big Ear guppy gliding over an open palm" />
          </div>

          <div className="story-copy reveal">
            <div className="eyebrow">
              <span className="dot" />
              The Finora promise
            </div>

            <h2>Healthy fish,<br /><em>happy tanks.</em></h2>

            <p>
              There is nothing quite like the quiet calm of a thriving aquarium —
              shimmering fins gliding past green plants, curious eyes greeting you
              at feeding time.
            </p>

            <p>
              Every fish at Finora Aquatics goes through a 7-day quarantine in
              mineral-balanced tanks before dispatch. We fast them safely before
              transit and pack each order in double-sealed oxygenated bags so your
              new companions arrive bright and stress-free.
            </p>

            <Link className="btn" href="/shop">
              Browse live stock <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="steps wrap" id="how">
        <div className="section-heading reveal">
          <div>
            <div className="eyebrow"><span className="dot" />Safe live transit</div>
            <h2>Tank to <em>tank.</em></h2>
          </div>
          <p>Thoughtful live-fish packing from our quarantine tanks to yours.</p>
        </div>

        <div className="step-grid">
          <article className="step reveal">
            <div className="step-index">
              STEP 01
              <div className="step-icon">
                <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 20Q15 5 29 17L37 10L35 20L37 30L29 23Q15 35 3 20Z" />
                  <circle cx="11" cy="18" r="2" fill="currentColor" />
                  <path d="M19 12Q26 20 19 28" />
                </svg>
              </div>
            </div>
            <h3>Pick your fish.</h3>
            <p>
              Browse our quarantined Red Mosaic Big Ear guppies by unit — single male,
              breeder pair, trio or a full school of six for bigger tanks.
            </p>
          </article>

          <article className="step reveal">
            <div className="step-index">
              STEP 02
              <div className="step-icon">
                <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 14L20 6L34 14V30L20 37L6 30Z" />
                  <path d="M6 14L20 22L34 14M20 22V37M13 10L27 18" />
                </svg>
              </div>
            </div>
            <h3>Oxygen-packed with care.</h3>
            <p>
              Each live fish is safely fasted, double-bagged with pure oxygen, and
              cushioned inside a temperature-insulated thermocol box.
            </p>
          </article>

          <article className="step reveal">
            <div className="step-index">
              STEP 03
              <div className="step-icon">
                <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="4" y="10" width="32" height="22" rx="4" />
                  <path d="M4 17Q12 14 20 17T36 17" />
                  <circle cx="14" cy="24" r="2" fill="currentColor" />
                  <path d="M22 25Q26 21 30 25" />
                </svg>
              </div>
            </div>
            <h3>Acclimate &amp; enjoy.</h3>
            <p>
              Receive your express live delivery and follow our simple 15-minute
              float-and-release guide to welcome them home.
            </p>
          </article>
        </div>
      </section>

      {/* Customer reviews */}
      <section className="reviews">
        <div className="wrap">
          <div className="section-heading reveal">
            <div>
              <div className="eyebrow"><span className="dot" />Loved by hobbyists</div>
              <h2>Real tanks,<br /><em>real reviews.</em></h2>
            </div>
            <p>Over 1,200 live orders shipped across India with a 98% live arrival rate.</p>
          </div>

          <div className="rev-grid">
            {REVIEWS.map((r) => (
              <div className="rev-card reveal" key={r.name}>
                <div className="rev-stars" aria-label={`${r.stars} star review`}>{"★".repeat(r.stars)}</div>
                <p>“{r.text}”</p>
                <div className="rev-who">
                  <b>{r.name}</b>
                  <small>{r.city}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="cta-rings" />

        <div className="wrap reveal">
          <h2>Ready to stock<br /><em>your tank?</em></h2>
          <p>
            Quarantined, vibrant, and ready to swim into their new aquascape.
            Pick your favourites today.
          </p>
          <Link className="btn" href="/shop">
            Shop live fish <span>↗</span>
          </Link>
        </div>
      </section>
    </>
  );
}
