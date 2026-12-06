"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; r: number; depth: number; twinkle: number };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number; max: number; len: number };

/**
 * Fixed night sky behind the whole page.
 * Three star layers drift at different speeds on scroll and pointer move (parallax).
 * Meteors are drawn additively with a blur so their heads bloom.
 * Stars near the cursor link to it with faint lines, and clicking empty space launches a meteor.
 * With prefers-reduced-motion the sky is drawn once and stays still.
 */
export default function MeteorSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let stars: Star[] = [];
    const meteors: Meteor[] = [];
    let raf = 0;
    let nextMeteor = 0;
    let pointerX = 0;
    let pointerY = 0;
    let px = 0;
    let py = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    const LINK = 140; // px: how close a star must be to the cursor to link to it

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 5200);
      stars = Array.from({ length: count }, () => {
        const depth = Math.random() < 0.6 ? 0.25 : Math.random() < 0.75 ? 0.55 : 1;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: depth === 1 ? 1.25 : depth > 0.5 ? 0.9 : 0.6,
          depth,
          twinkle: Math.random() * Math.PI * 2,
        };
      });
      if (reduce) draw(0);
    };

    const spawn = (atX?: number, atY?: number) => {
      const angle = (Math.PI / 180) * (24 + Math.random() * 14);
      const speed = 9 + Math.random() * 6;
      meteors.push({
        x: atX ?? w * (0.15 + Math.random() * 0.9),
        y: atY ?? -20 + Math.random() * h * 0.35,
        vx: -Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        max: 55 + Math.random() * 35,
        len: 140 + Math.random() * 120,
      });
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const light = document.documentElement.dataset.theme === "light";
      const scroll = window.scrollY;
      px += (pointerX - px) * 0.05;
      py += (pointerY - py) * 0.05;

      const links: [number, number, number][] = [];
      for (const s of stars) {
        const shiftY = reduce ? 0 : scroll * s.depth * 0.12 + py * s.depth * 8;
        const shiftX = reduce ? 0 : px * s.depth * 8;
        let y = (s.y - shiftY) % h;
        if (y < 0) y += h;
        let x = (s.x - shiftX) % w;
        if (x < 0) x += w;
        const a = reduce ? 0.7 : 0.45 + 0.4 * Math.sin(t * 0.0012 + s.twinkle);
        ctx.globalAlpha = a * (0.45 + s.depth * 0.55);
        ctx.fillStyle = light ? "#3a4066" : "#dfe4ff";
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (!reduce && s.depth > 0.5) {
          const d = Math.hypot(x - mouseX, y - mouseY);
          if (d < LINK) links.push([x, y, 1 - d / LINK]);
        }
      }
      ctx.globalAlpha = 1;

      if (links.length) {
        ctx.lineWidth = 0.8;
        const rgb = light ? "58, 64, 102" : "223, 228, 255";
        for (const [x, y, k] of links) {
          ctx.strokeStyle = `rgba(${rgb}, ${0.35 * k})`;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(mouseX, mouseY);
          ctx.stroke();
        }
      }

      if (reduce) return;

      // Additive bloom only works on a dark sky; on paper draw darker amber normally
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life++;
        const fade = Math.sin((m.life / m.max) * Math.PI);
        const speed = Math.hypot(m.vx, m.vy);
        const tx = m.x - (m.vx / speed) * m.len;
        const ty = m.y - (m.vy / speed) * m.len;

        const trail = ctx.createLinearGradient(m.x, m.y, tx, ty);
        const [head, tail] = light ? ["176, 90, 14", "214, 130, 50"] : ["255, 214, 160", "244, 162, 89"];
        trail.addColorStop(0, `rgba(${head}, ${0.9 * fade})`);
        trail.addColorStop(0.25, `rgba(${tail}, ${0.6 * fade})`);
        trail.addColorStop(1, `rgba(${tail}, 0)`);
        ctx.strokeStyle = trail;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Bloom: a soft halo plus a bright core
        const halo = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 18);
        const glow = light ? "214, 130, 50" : "255, 196, 130";
        halo.addColorStop(0, `rgba(${glow}, ${(light ? 0.3 : 0.55) * fade})`);
        halo.addColorStop(1, `rgba(${glow}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = light ? `rgba(140, 66, 6, ${fade})` : `rgba(255, 246, 230, ${fade})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        if (m.life >= m.max || m.x < -m.len || m.y > h + m.len) meteors.splice(i, 1);
      }
      ctx.globalCompositeOperation = "source-over";

      if (t > nextMeteor) {
        spawn();
        nextMeteor = t + 1800 + Math.random() * 3200;
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      pointerX = e.clientX / w - 0.5;
      pointerY = e.clientY / h - 0.5;
      if (e.pointerType === "mouse") {
        mouseX = e.clientX;
        mouseY = e.clientY;
      }
    };
    const onLeave = () => {
      mouseX = mouseY = -9999;
    };
    // Click on empty space (not a link, button or field) to launch a meteor from there
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest?.("a, button, input, textarea, select, label, summary")) return;
      spawn(e.clientX, e.clientY);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(loop);
    };

    // With reduced motion the sky is drawn once, so redraw it when the theme flips
    const onTheme = () => reduce && draw(0);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("themechange", onTheme);
    if (!reduce) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("themechange", onTheme);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}
