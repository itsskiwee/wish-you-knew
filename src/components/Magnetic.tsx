"use client";

import { useEffect } from "react";

const SELECTOR = ".btn, [data-magnetic]";
const STRENGTH = 0.3; // how far a button follows the cursor, as a fraction of the offset
const RADIUS = 36; // px of pull area around each button
const FOLLOW = "transform 150ms cubic-bezier(.2,.7,.2,1)";
const RELEASE = "transform 550ms cubic-bezier(.2,1.6,.3,1)";

/**
 * Makes every `.btn` (or `[data-magnetic]` element) lean toward the cursor
 * when it comes near, and spring back when it leaves. Mount once.
 * Off for touch-only devices and for visitors who prefer reduced motion.
 */
export function MagneticButtons() {
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reduced.matches) return;

    // Current offset of each pulled button, so we can measure its resting position.
    const pulled = new Map<HTMLElement, { x: number; y: number }>();
    let frame = 0;

    const move = (el: HTMLElement, x: number, y: number, transition: string) => {
      el.style.transition = transition;
      el.style.transform = x || y ? `translate3d(${x}px, ${y}px, 0)` : "";
      if (x || y) pulled.set(el, { x, y });
      else pulled.delete(el);
    };

    const releaseAll = (except?: Set<HTMLElement>) => {
      for (const el of [...pulled.keys()]) if (!except?.has(el)) move(el, 0, 0, RELEASE);
    };

    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const near = new Set<HTMLElement>();
        document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
          if ((el as HTMLButtonElement).disabled) return;
          const r = el.getBoundingClientRect();
          const off = pulled.get(el) ?? { x: 0, y: 0 };
          const dx = e.clientX - (r.left - off.x + r.width / 2);
          const dy = e.clientY - (r.top - off.y + r.height / 2);
          if (Math.abs(dx) <= r.width / 2 + RADIUS && Math.abs(dy) <= r.height / 2 + RADIUS) {
            near.add(el);
            move(el, dx * STRENGTH, dy * STRENGTH, FOLLOW);
          }
        });
        releaseAll(near);
      });
    };

    const onLeave = () => releaseAll();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onLeave, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      for (const el of pulled.keys()) el.style.transform = "";
    };
  }, []);

  return null;
}
