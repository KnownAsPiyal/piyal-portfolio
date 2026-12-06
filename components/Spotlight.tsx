"use client";

import { useEffect } from "react";

// No 3D tilt on these: rotating a card blurs its text
const CARDS = ".feature, .quotes figure, a.row";
const MAGNET = 0.3; // how far a button follows the cursor, as a share of the offset

/**
 * Feeds the cursor position into cards (--mx/--my glow) and buttons (--tx/--ty magnetic pull).
 * CSS does the drawing.
 */
export default function Spotlight() {
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pulled: HTMLElement | null = null;

    const release = () => {
      pulled?.style.removeProperty("--tx");
      pulled?.style.removeProperty("--ty");
      pulled = null;
    };

    const onMove = (e: PointerEvent) => {
      const btn = reduce ? null : (e.target as Element).closest?.<HTMLElement>(".btn");
      if (btn !== pulled) release();
      if (btn) {
        const b = btn.getBoundingClientRect();
        pulled = btn;
        btn.style.setProperty("--tx", `${(e.clientX - b.left - b.width / 2) * MAGNET}px`);
        btn.style.setProperty("--ty", `${(e.clientY - b.top - b.height / 2) * MAGNET}px`);
      }
      const card = (e.target as Element).closest?.<HTMLElement>(CARDS);
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      document.documentElement.removeEventListener("pointerleave", release);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return null;
}
