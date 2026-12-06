"use client";

import { useEffect } from "react";

const CARDS = ".feature, .quotes figure, a.row";
const TILT = ".feature, .quotes figure";
const MAX_TILT = 6; // degrees

/**
 * Feeds the cursor position into cards: --mx/--my for the glow, --rx/--ry for a 3D tilt on the big cards.
 * CSS does the drawing.
 */
export default function Spotlight() {
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tilted: HTMLElement | null = null;

    const reset = () => {
      tilted?.classList.remove("tilting");
      tilted = null;
    };
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>(CARDS);
      if (!card) return reset();
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      if (reduce || !card.matches(TILT)) return reset();
      if (tilted !== card) {
        reset();
        tilted = card;
        card.classList.add("tilting");
      }
      card.style.setProperty("--ry", `${(x / r.width - 0.5) * 2 * MAX_TILT}deg`);
      card.style.setProperty("--rx", `${(0.5 - y / r.height) * 2 * MAX_TILT}deg`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, []);
  return null;
}
