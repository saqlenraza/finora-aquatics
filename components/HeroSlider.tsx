"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Product } from "@/lib/data";
import { money } from "@/lib/utils";
import { useCart } from "./CartContext";
import Bubbles, { useHeroParallax } from "./Bubbles";

const SUNS = [
  "radial-gradient(circle at 32% 20%,#ff9d6d,#ff6038 64%,#d9432a)",
  "radial-gradient(circle at 32% 20%,#fae1a2,#eeb350 64%,#cf7a27)",
  "radial-gradient(circle at 32% 20%,#cbf3e5,#68bdb4 64%,#399d9f)",
];

export default function HeroSlider({ featured }: { featured: Product[] }) {
  const { add } = useCart();
  const [slide, setSlide] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const sunRef = useRef<HTMLDivElement>(null);
  const fishRef = useRef<HTMLDivElement>(null);
  useHeroParallax(sunRef, fishRef);

  const p = featured[slide];

  const go = (dir: 1 | -1) => {
    setSlide((s) => (s + dir + featured.length) % featured.length);
    setAnimKey((k) => k + 1);
  };

  return (
    <section className="hero" id="home">
      <Bubbles />

      <div className="hero-inner wrap">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="dot" />
            Live aquarium fish · Quarantined &amp; healthy
          </div>

          <h1>
            Bring life to
            <em>your tank<b>.</b></em>
          </h1>

          <p>
            Healthy, 7-day quarantined Red Mosaic Big Ear guppies — ethically bred in
            Mumbai and delivered to your door in double-sealed pure oxygen packs with a
            live arrival guarantee.
          </p>

          <div className="hero-buttons">
            <Link className="btn" href="/shop">
              Explore live fish <span>↗</span>
            </Link>
            <Link className="text-link" href="#how">
              How delivery works <span>↓</span>
            </Link>
          </div>
        </div>

        <div className="hero-art" id="heroArt">
          <div className="orbit" />
          <div className="orbit two" />
          <div className="sun" id="heroSun" ref={sunRef} style={{ background: SUNS[slide] }} />

          <div className="hero-fish" id="heroFish" ref={fishRef} key={animKey}>
            <Image
              src={p.image}
              alt={`${p.name} — live guppy`}
              width={400}
              height={366}
              sizes="(max-width: 760px) 70vw, 30vw"
              className="fish-photo"
              priority
            />
          </div>

          <div className="seal" aria-hidden="true">
            <svg viewBox="0 0 130 130">
              <defs>
                <path id="sealCircle" d="M65 65m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
              </defs>
              <circle cx="65" cy="65" r="63" fill="#f6f3e9" />
              <circle cx="65" cy="65" r="38" fill="none" stroke="#082f35" strokeWidth="1" />
              <text fontSize="9.5" fontWeight="700" fill="#082f35" letterSpacing="1.7">
                <textPath href="#sealCircle">LIVE ARRIVAL • QUARANTINED • FINORA •</textPath>
              </text>
              <path d="M39 65Q57 42 80 62L94 52L90 65L94 78L80 68Q57 88 39 65Z" fill="#ff6038" />
              <circle cx="50" cy="63" r="2.7" fill="#082f35" />
            </svg>
          </div>

          <div className="fish-label">
            <div>
              <small>Featured live fish</small>
              <strong id="heroName">{p.name.replace("Red Mosaic Big Ear Guppy — ", "")} · {money(p.price)}</strong>
            </div>
            <button
              id="heroAdd"
              aria-label={`Add ${p.name} to basket`}
              onClick={() => add(p.id)}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="hero-bottom">
        <Link className="scroll" href="#shop">
          <span className="scroll-icon" />
          Scroll to explore
        </Link>

        <div className="slider-controls">
          <span className="slide-number" id="slideNumber">
            {String(slide + 1).padStart(2, "0")} / {String(featured.length).padStart(2, "0")}
          </span>
          <button onClick={() => go(-1)} aria-label="Previous featured fish">←</button>
          <button onClick={() => go(1)} aria-label="Next featured fish">→</button>
        </div>
      </div>
    </section>
  );
}
