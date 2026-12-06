/** Hover text roll: the label slides up and an identical copy rolls in from below (CSS in globals.css). */
export default function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
    </span>
  );
}
