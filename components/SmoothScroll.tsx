"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Weighted, eased scrolling. Off for reduced motion; touch devices keep native scrolling. */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, autoRaf: true, anchors: { offset: -72 } });
    return () => lenis.destroy();
  }, []);
  return null;
}
