"use client";

import { useEffect, useState } from "react";

const NUMBER = /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/;

/**
 * Counts the first number in a label up from zero, such as "3.1 s" or "2 of 6",
 * keeping the rest of the text. Screen readers get the final text straight away.
 */
export function CountUp({ value, delay = 250, duration = 900 }: { value: string | number; delay?: number; duration?: number }) {
  const text = String(value);
  const match = text.match(NUMBER);
  // On the client the count starts at zero, so a screen opened by navigation never flashes the final value.
  // The server renders the final value; suppressHydrationWarning keeps it until the first frame.
  const [shown, setShown] = useState(() =>
    typeof window === "undefined" || !match ? text : text.replace(NUMBER, (n) => (0).toFixed(n.split(".")[1]?.length ?? 0)),
  );

  useEffect(() => {
    if (!match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => setShown(text));
      return () => cancelAnimationFrame(frame);
    }
    const grouped = match[0].includes(",");
    const target = Number(match[0].replace(/,/g, ""));
    const decimals = match[0].split(".")[1]?.length ?? 0;
    const before = text.slice(0, match.index);
    const after = text.slice((match.index ?? 0) + match[0].length);
    const format = (n: number) =>
      `${before}${grouped ? n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : n.toFixed(decimals)}${after}`;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(format(target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    let frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // Runs once per value: the text is the whole input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <>
      <span aria-hidden className="tabular-nums" suppressHydrationWarning>
        {shown}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
