"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/* Ambient rising bubbles for the hero, matching the original implementation. */
export default function Bubbles() {
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);

  useEffect(() => {
    if (done.current || !ref.current) return;
    done.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (let i = 0; i < 24; i++) {
      const bubble = document.createElement("span");
      const size = 5 + Math.random() * 32;
      bubble.className = "bubble";
      bubble.style.width = `${size}px`;
      bubble.style.height = `${size}px`;
      bubble.style.left = `${Math.random() * 100}%`;
      bubble.style.animationDuration = `${8 + Math.random() * 16}s`;
      bubble.style.animationDelay = `${-Math.random() * 22}s`;
      ref.current.appendChild(bubble);
    }
  }, []);

  return <div ref={ref} aria-hidden="true" data-bubbles />;
}

/* Parallax on the hero fish photo (pointer tilt + scroll drift). */
export function useHeroParallax(sunRef: React.RefObject<HTMLDivElement | null>, fishRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const art = fishRef.current?.parentElement;
    if (!art || !fishRef.current || !sunRef.current) return;

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = art.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      fishRef.current!.style.transform = `translate(${x * 38}px, ${y * 34}px) rotate(${x * 4}deg)`;
    };
    const leave = () => { fishRef.current!.style.transform = ""; };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 950);
        sunRef.current!.style.transform = `translateY(${y * 0.12}px)`;
        ticking = false;
      });
    };

    art.addEventListener("pointermove", move);
    art.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      art.removeEventListener("pointermove", move);
      art.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [sunRef, fishRef]);
}

export function HeroFishPhoto() {
  return (
    <Image
      src="/guppy.jpg"
      alt="Red Mosaic Big Ear guppy resting in an open palm"
      width={400}
      height={366}
      className="fish-photo"
      priority
    />
  );
}
