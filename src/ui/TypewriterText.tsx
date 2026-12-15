import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";

const textSegmenter =
  typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : undefined;

export function useTypewriterCount(length: number, maxDuration = 1000, characterMs = 32) {
  const reducedMotion = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reducedMotion || !length) return;

    const start = performance.now();
    const duration = Math.min(length * characterMs, maxDuration);
    let frame = requestAnimationFrame(function type(now) {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      setCount(Math.floor(progress * length));
      if (progress < 1) frame = requestAnimationFrame(type);
    });
    return () => cancelAnimationFrame(frame);
  }, [characterMs, length, maxDuration, reducedMotion]);

  return reducedMotion ? length : count;
}

export function TypewriterText({
  text,
  echo = false,
}: {
  text: string;
  echo?: boolean;
}) {
  const characters = useMemo(
    () =>
      textSegmenter
        ? Array.from(textSegmenter.segment(text), ({ segment }) => segment)
        : Array.from(text),
    [text],
  );
  const count = useTypewriterCount(characters.length);
  const typed = characters.slice(0, count).join("");
  const remaining = text.slice(typed.length);

  return (
    <>
      <span className='sr-only'>{text}</span>
      <span aria-hidden='true'>
        <span
          className='typewriter-current'
          data-cursor={remaining ? true : undefined}
        >
          {typed}
        </span>
        <span className='typewriter-pending'>{remaining}</span>
      </span>
      {echo && (
        <span className='type-echo' aria-hidden='true'>
          {typed}
          <span className='typewriter-pending'>{remaining}</span>
        </span>
      )}
    </>
  );
}
