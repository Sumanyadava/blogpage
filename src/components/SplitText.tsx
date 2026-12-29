interface SplitTextProps {
  text: string;
  className?: string;
}

/**
 * Hydration-safe character splitter with overflow masks for GSAP reveals.
 * Renders identical markup on server and client with zero runtime DOM mutation.
 */
export function SplitText({ text, className = "" }: SplitTextProps) {
  const words = text.split(" ");

  return (
    <span aria-label={text} className={className}>
      {words.map((word, wordIdx) => (
        <span
          key={`${word}-${wordIdx}`}
          className="inline-block whitespace-nowrap align-baseline"
        >
          {word.split("").map((char, charIdx) => (
            <span
              key={`${char}-${wordIdx}-${charIdx}`}
              aria-hidden="true"
              className="inline-block overflow-hidden align-baseline py-[0.06em] -my-[0.06em]"
            >
              <span
                data-tx-char
                className="inline-block will-change-transform"
              >
                {char}
              </span>
            </span>
          ))}
          {wordIdx < words.length - 1 ? (
            <span aria-hidden="true" className="inline-block w-[0.26em]" />
          ) : null}
        </span>
      ))}
    </span>
  );
}
