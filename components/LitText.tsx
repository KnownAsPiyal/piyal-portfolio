const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A paragraph whose words brighten as they scroll through the viewport (CSS does the timing),
 * with any of your skills that appear in it marked with a highlighter swipe.
 */
export default function LitText({ text, highlight }: { text: string; highlight: string[] }) {
  const terms = highlight.filter(Boolean).sort((a, b) => b.length - a.length).map(escape);
  // Capturing split keeps the matched skills as their own parts
  const parts = terms.length ? text.split(new RegExp(`(?<![\\w-])(${terms.join("|")})(?![\\w-])`, "i")) : [text];

  return (
    <p className="lit">
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="hl">
            {part}
          </mark>
        ) : (
          part
            .split(/(\s+)/)
            .map((w, j) => (w.trim() ? <span key={`${i}-${j}`} className="lw">{w}</span> : w))
        ),
      )}
    </p>
  );
}
