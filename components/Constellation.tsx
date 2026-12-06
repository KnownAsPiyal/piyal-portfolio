import type { CSSProperties } from "react";

const ROW = 64; // px between rows

/**
 * Skills drawn as a star map: a zig-zag of stars in two columns, joined by lines that draw in on reveal.
 * Positions are deterministic (seeded by index) so server and client render the same thing.
 */
export default function Constellation({ skills }: { skills: string[] }) {
  const rows = Math.ceil(skills.length / 2);
  const height = rows * ROW + 24;
  // Small fixed jitter per index keeps it organic without randomness
  const jitter = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) * 6;
  const pts = skills.map((name, i) => ({
    name,
    x: (i % 2 === 0 ? 6 : 54) + jitter(i, 1),
    y: ((Math.floor(i / 2) * ROW + 28 + (i % 2) * (ROW / 2) + jitter(i, 2) * 2) / height) * 100,
  }));
  // Each star links to the next one and the one two ahead: a lattice, not a chain
  const links = pts.flatMap((p, i) => [pts[i + 1], pts[i + 2]].filter(Boolean).map((q) => [p, q] as const));

  return (
    <div className="constellation" style={{ height }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {links.map(([a, b], i) => (
          <line
            key={i}
            x1={a.x + 1}
            y1={a.y}
            x2={b.x + 1}
            y2={b.y}
            pathLength={1}
            style={{ "--i": i } as CSSProperties}
          />
        ))}
      </svg>
      <ul>
        {pts.map((p, i) => (
          <li key={p.name} style={{ left: `${p.x}%`, top: `${p.y}%`, "--i": i } as CSSProperties}>
            <span className="star" aria-hidden="true" />
            {p.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
