"use client";

import { useEffect, useRef } from "react";

/**
 * A scroll-driven title sequence. Native scrolling is never hijacked: the
 * section is tall, its stage is sticky, and scroll progress (--p, 0..1) drives
 * the cards purely through CSS. Reduced motion shows a static frame.
 */
export function ColdOpen() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 1;
      el.style.setProperty("--p", p.toFixed(4));
      // Hero fragments drift a little as the page continues.
      document.documentElement.style.setProperty("--scroll", String(window.scrollY));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={ref} aria-label="Opening sequence" className="cold-open relative bg-night text-paper">
      <div className="cold-stage sticky top-0 flex h-svh items-center justify-center overflow-hidden">
        {/* Letterbox */}
        <div aria-hidden className="letterbox letterbox-top" />
        <div aria-hidden className="letterbox letterbox-bottom" />
        <div aria-hidden className="vignette" />

        <p className="meta cold-slate absolute left-5 top-[calc(var(--bar)+1.25rem)] text-night-muted sm:left-10">
          Wish You Knew · Collection 001
        </p>
        <a
          href="#publication"
          className="meta cold-slate absolute right-5 top-[calc(var(--bar)+1.25rem)] text-night-muted underline-offset-4 hover:text-paper hover:underline sm:right-10"
        >
          Skip the opening ↓
        </a>

        <div className="relative w-full max-w-5xl px-6 text-center">
          <p className="card card-1 font-display text-[2.6rem] leading-[1.05] sm:text-[4.5rem]">
            Everyone has a <em className="text-[#e07a5c]">first time.</em>
          </p>
          <p className="card card-2 font-display text-[2.6rem] leading-[1.05] sm:text-[4.5rem]">
            Someone has already been where you are.
          </p>
          <p className="card card-3 font-display text-[2.6rem] leading-[1.05] sm:text-[4.5rem]">
            This is what they <em className="text-[#e07a5c]">wish they&rsquo;d known.</em>
          </p>
        </div>

        <p aria-hidden className="meta cold-cue absolute bottom-[calc(var(--bar)+1.5rem)] left-1/2 -translate-x-1/2 text-night-muted">
          Scroll to begin
        </p>
        <div aria-hidden className="curtain" />
      </div>
    </section>
  );
}
