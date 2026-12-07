"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Weighted, eased scrolling. Off for reduced motion; touch devices keep native scrolling. */
export default function SmoothScroll() {
  useEffect(() => {
    // Phones and tablets keep native scrolling: Lenis there fights momentum scrolling and makes the sticky header jump
    if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, autoRaf: true, anchors: { offset: -72 } });
    return () => lenis.destroy();
  }, []);
  return null;
}
