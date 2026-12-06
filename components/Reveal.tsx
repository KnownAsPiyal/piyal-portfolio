"use client";

import { useEffect } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+/<>";

/** Terminal-style decode: letters flicker through random glyphs and settle left to right. */
function scramble(el: HTMLElement) {
  const final = el.textContent ?? "";
  let frame = 0;
  const id = setInterval(() => {
    frame++;
    el.textContent = [...final]
      .map((c, i) => (c === " " || i < frame / 2 ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
      .join("");
    if (frame / 2 >= final.length) {
      clearInterval(id);
      el.textContent = final;
    }
  }, 28);
}

/** Adds .is-in to [data-reveal] elements as they scroll into view, and decodes their section labels. */
export default function Reveal() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    document.documentElement.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            if (!reduce) e.target.querySelectorAll<HTMLElement>(".section-head > .label").forEach(scramble);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
