"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; r: number; depth: number; twinkle: number; tint: string; hero: boolean };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number; max: number; len: number; width: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number };

// Star tints for the dark sky: mostly cool white, some warm, some blue
const TINTS = ["223, 228, 255", "223, 228, 255", "223, 228, 255", "255, 222, 186", "176, 200, 255"];

/**
 * Fixed night sky behind the whole page, drawn on one canvas:
 * - a Milky Way band (pre-rendered once per resize, so it costs one drawImage per frame)
 * - three parallax star layers with tinted stars and a few bright "hero" stars with flare spikes
 * - warp: on a fast scroll, nearer stars streak outward from the centre (hyperspace), in proportion to speed
 * - meteors that shed sparks, plus an occasional shower, and one wherever you click empty space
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
    const sparks: Spark[] = [];
    let band: HTMLCanvasElement | null = null;
    let bandLight = false;
    let raf = 0;
    let nextMeteor = 0;
    let nextShower = 0;
    let pointerX = 0;
    let pointerY = 0;
    let px = 0;
    let py = 0;
    let lastScroll = window.scrollY;
    let warp = 0; // smoothed scroll speed, px per frame
    const MAX_STREAK = 70; // px

    const isLight = () => document.documentElement.dataset.theme === "light";

    // Milky Way: dust scattered around a diagonal line, plus soft nebula clouds along it
    const paintBand = () => {
      bandLight = isLight();
      band = document.createElement("canvas");
      band.width = Math.floor(w * dpr);
      band.height = Math.floor(h * dpr);
      const b = band.getContext("2d");
      if (!b) return;
      b.scale(dpr, dpr);
      const ax = -0.1 * w;
      const ay = 0.95 * h;
      const bx = 1.1 * w;
      const by = 0.05 * h;
      const len = Math.hypot(bx - ax, by - ay);
      const nx = -(by - ay) / len; // unit normal to the band
      const ny = (bx - ax) / len;
      const spread = Math.min(w, h) * 0.13;

      const clouds = bandLight
        ? ["120, 100, 200", "70, 150, 190", "200, 130, 60"]
        : ["118, 92, 220", "64, 160, 200", "244, 162, 89"];
      for (let i = 0; i < 7; i++) {
        const k = (i + 0.5) / 7 + (Math.random() - 0.5) * 0.08;
        const off = (Math.random() - 0.5) * spread;
        const cx = ax + (bx - ax) * k + nx * off;
        const cy = ay + (by - ay) * k + ny * off;
        const r = spread * (1.4 + Math.random() * 1.4);
        const g = b.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(${clouds[i % clouds.length]}, ${bandLight ? 0.05 : 0.09})`);
        g.addColorStop(1, `rgba(${clouds[i % clouds.length]}, 0)`);
        b.fillStyle = g;
        b.fillRect(cx - r, cy - r, r * 2, r * 2);
      }

      const dust = Math.round((w * h) / 380);
      b.fillStyle = bandLight ? "rgba(58, 64, 102, 1)" : "rgba(230, 232, 255, 1)";
      for (let i = 0; i < dust; i++) {
        const k = Math.random();
        // Sum of randoms ≈ gaussian: dense in the middle of the band, thinning at the edges
        const off = (Math.random() + Math.random() + Math.random() - 1.5) * spread * 1.3;
        b.globalAlpha = (bandLight ? 0.12 : 0.22) * Math.random() * (1 - Math.abs(off) / (spread * 2));
        b.fillRect(ax + (bx - ax) * k + nx * off, ay + (by - ay) * k + ny * off, 1, 1);
      }
      b.globalAlpha = 1;
    };

    const resize = () => {
      // Mobile address bars change the height on every scroll; redrawing then makes the sky jump
      if (canvas.width && window.innerWidth === w && Math.abs(window.innerHeight - h) < 200) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 5200);
      const heroes = Math.max(3, Math.round((w * h) / 220000));
      stars = Array.from({ length: count }, (_, i) => {
        const hero = i < heroes;
        const depth = hero ? 1 : Math.random() < 0.6 ? 0.25 : Math.random() < 0.75 ? 0.55 : 1;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: hero ? 1.6 : depth === 1 ? 1.25 : depth > 0.5 ? 0.9 : 0.6,
          depth,
          twinkle: Math.random() * Math.PI * 2,
          tint: TINTS[Math.floor(Math.random() * TINTS.length)],
          hero,
        };
      });
      paintBand();
      if (reduce) draw(0);
    };

    const spawn = (atX?: number, atY?: number, big = false) => {
      const angle = (Math.PI / 180) * (24 + Math.random() * 14);
      const speed = (big ? 7 : 9) + Math.random() * 6;
      meteors.push({
        x: atX ?? w * (0.15 + Math.random() * 0.9),
        y: atY ?? -20 + Math.random() * h * 0.35,
        vx: -Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        max: (big ? 80 : 55) + Math.random() * 35,
        len: (big ? 260 : 140) + Math.random() * 120,
        width: big ? 3.2 : 2.2,
      });
    };

    // A shower: several meteors from roughly the same radiant, a beat apart
    const shower = () => {
      const rx = w * (0.4 + Math.random() * 0.6);
      const n = 4 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) {
        setTimeout(() => spawn(rx + (Math.random() - 0.5) * w * 0.3, -20 + Math.random() * h * 0.2, i === 0), i * 140);
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const light = isLight();
      if (light !== bandLight) paintBand();
      const scroll = window.scrollY;
      px += (pointerX - px) * 0.05;
      py += (pointerY - py) * 0.05;
      warp += (scroll - lastScroll - warp) * 0.25;
      lastScroll = scroll;

      if (band) {
        ctx.globalAlpha = 1;
        ctx.drawImage(band, reduce ? 0 : -px * 14, reduce ? 0 : -py * 14, w, h);
      }

      for (const s of stars) {
        const shiftY = reduce ? 0 : scroll * s.depth * 0.12 + py * s.depth * 8;
        const shiftX = reduce ? 0 : px * s.depth * 8;
        let y = (s.y - shiftY) % h;
        if (y < 0) y += h;
        let x = (s.x - shiftX) % w;
        if (x < 0) x += w;
        const tw = reduce ? 0.7 : 0.45 + 0.4 * Math.sin(t * 0.0012 + s.twinkle);
        const alpha = tw * (0.45 + s.depth * 0.55);
        const rgb = light ? "58, 64, 102" : s.tint;

        // Warp: streak away from the screen centre, longer for nearer stars and those further out
        const dx = x - w / 2;
        const dy = y - h / 2;
        const dist = Math.hypot(dx, dy) || 1;
        const streak =
          reduce || s.depth < 0.5 ? 0 : Math.min(MAX_STREAK, Math.abs(warp) * s.depth * 0.9 * (dist / (h / 2)));
        if (streak > 3) {
          const g = ctx.createLinearGradient(x, y, x + (dx / dist) * streak, y + (dy / dist) * streak);
          g.addColorStop(0, `rgba(${rgb}, 0)`);
          g.addColorStop(1, `rgba(${rgb}, ${Math.min(1, alpha + 0.25)})`);
          ctx.strokeStyle = g;
          ctx.lineWidth = s.r * 1.3;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (dx / dist) * streak, y + (dy / dist) * streak);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(x, y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Hero stars: a soft glow and four flare spikes that breathe with the twinkle
        if (s.hero && !light) {
          const spike = 5 + tw * 9;
          const g = ctx.createRadialGradient(x, y, 0, x, y, spike);
          g.addColorStop(0, `rgba(${s.tint}, ${0.35 * tw})`);
          g.addColorStop(1, `rgba(${s.tint}, 0)`);
          ctx.fillStyle = g;
          ctx.fillRect(x - spike, y - spike, spike * 2, spike * 2);
          ctx.strokeStyle = `rgba(${s.tint}, ${0.55 * tw})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(x - spike, y);
          ctx.lineTo(x + spike, y);
          ctx.moveTo(x, y - spike);
          ctx.lineTo(x, y + spike);
          ctx.stroke();
        }
      }

      if (reduce) return;

      // Additive bloom only works on a dark sky; on paper draw darker amber normally
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";
      const [head, tail] = light ? ["176, 90, 14", "214, 130, 50"] : ["255, 214, 160", "244, 162, 89"];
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
        trail.addColorStop(0, `rgba(${head}, ${0.9 * fade})`);
        trail.addColorStop(0.25, `rgba(${tail}, ${0.6 * fade})`);
        trail.addColorStop(1, `rgba(${tail}, 0)`);
        ctx.strokeStyle = trail;
        ctx.lineWidth = m.width;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Bloom: a soft halo plus a bright core
        const haloR = m.width * 8;
        const halo = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, haloR);
        const glow = light ? "214, 130, 50" : "255, 196, 130";
        halo.addColorStop(0, `rgba(${glow}, ${(light ? 0.3 : 0.55) * fade})`);
        halo.addColorStop(1, `rgba(${glow}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(m.x, m.y, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = light ? `rgba(140, 66, 6, ${fade})` : `rgba(255, 246, 230, ${fade})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.width * 0.8, 0, Math.PI * 2);
        ctx.fill();

        // Sparks break off the head and drift behind it
        if (fade > 0.3 && Math.random() < 0.35) {
          sparks.push({
            x: m.x,
            y: m.y,
            vx: m.vx * 0.15 + (Math.random() - 0.5) * 1.2,
            vy: m.vy * 0.15 + (Math.random() - 0.5) * 1.2,
            life: 0,
            max: 20 + Math.random() * 25,
          });
        }

        if (m.life >= m.max || m.x < -m.len || m.y > h + m.len) meteors.splice(i, 1);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03; // a little gravity
        p.life++;
        const a = 1 - p.life / p.max;
        ctx.fillStyle = `rgba(${head}, ${a * 0.9})`;
        ctx.fillRect(p.x, p.y, 1.4, 1.4);
        if (p.life >= p.max) sparks.splice(i, 1);
      }
      ctx.globalCompositeOperation = "source-over";

      if (t > nextMeteor) {
        spawn();
        nextMeteor = t + 1800 + Math.random() * 3200;
      }
      if (t > nextShower) {
        if (nextShower) shower();
        nextShower = t + 30000 + Math.random() * 15000;
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      pointerX = e.clientX / w - 0.5;
      pointerY = e.clientY / h - 0.5;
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
    const onTheme = () => {
      if (reduce) {
        paintBand();
        draw(0);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("themechange", onTheme);
    if (!reduce) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("themechange", onTheme);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}
