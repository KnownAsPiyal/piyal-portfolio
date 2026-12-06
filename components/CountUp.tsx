"use client";

import { useEffect, useRef } from "react";

/** Counts the leading number of `value` up from 0 ("12+" → 0…12+). The server renders the final value. */
export default function CountUp({ value, delay = 700 }: { value: string; delay?: number }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    const wait = delay + (document.documentElement.dataset.intro ? 1800 : 0);
    const m = value.match(/^(\d+)(.*)$/s);
    if (!el || !m || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = Number(m[1]);
    const rest = m[2];
    let raf = 0;
    let start = 0;
    el.textContent = `0${rest}`;
    const tick = (t: number) => {
      start ||= t;
      const k = Math.min(1, (t - start - wait) / 1200);
      if (k > 0) el.textContent = `${Math.round(target * (1 - (1 - k) ** 3))}${rest}`;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value, delay]);

  return <strong ref={ref}>{value}</strong>;
}
