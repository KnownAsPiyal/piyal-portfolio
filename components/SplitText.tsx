import { Fragment, type CSSProperties } from "react";

/**
 * Splits text into words, each inside a clipping mask, so CSS can slide them up into view.
 * Screen readers read the hidden plain copy instead of the split words.
 */
export default function SplitText({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="split" aria-hidden="true">
        {text.split(/\s+/).map((word, i) => (
          <Fragment key={i}>
            <span className="mask">
              <span className="w" style={{ "--i": i } as CSSProperties}>
                {word}
              </span>
            </span>{" "}
          </Fragment>
        ))}
      </span>
    </>
  );
}
