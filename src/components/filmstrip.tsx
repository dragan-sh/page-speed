"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { CheckResult } from "@/lib/data";
import { Button, Card, cx } from "./ui";

export function Frame({ drawn, compact }: { drawn: number; compact?: boolean }) {
  // A wireframe of the page at this moment: text lines, then the main image.
  // Compact frames (small squares on phones) keep only a few centred lines.
  const line = cx("h-2 rounded-full bg-[#D5D9E5] lg:h-1.5", compact && "max-lg:h-1.5");
  const image = cx("my-1 h-8 rounded-md bg-[#C9D6FF] lg:h-[42%]", compact && "max-lg:hidden");
  return (
    <div aria-hidden className={cx("flex h-full flex-col gap-1.5 p-3 lg:gap-1.5", compact && "max-lg:justify-center max-lg:gap-1 max-lg:p-2")}>
      {drawn >= 1 && <span className={line} />}
      {drawn >= 2 && <span className={line} />}
      {drawn >= 3 && <span className={line} />}
      {drawn >= 5 && <span className={image} />}
      {drawn >= 5 && <span className={line} />}
      {drawn >= 6 && <span className={line} />}
    </div>
  );
}

export function Filmstrip({ frames }: { frames: CheckResult["frames"] }) {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (!playing) return;
    const last = step >= frames.length - 1;
    const timer = setTimeout(
      () => {
        if (last) {
          setPlaying(false);
          setStep(-1);
        } else {
          setStep(step + 1);
        }
      },
      last ? 1400 : 700,
    );
    return () => clearTimeout(timer);
  }, [playing, step, frames.length]);

  const toggle = () => {
    if (playing) {
      setPlaying(false);
      setStep(-1);
    } else {
      setStep(0);
      setPlaying(true);
    }
  };

  const button = (cls: string) => (
    <Button variant="dark" size="sm" onClick={toggle} className={cls} aria-pressed={playing}>
      {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
      {playing ? "Stop" : "Play in slow motion"}
    </Button>
  );

  return (
    <Card>
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h2 className="text-[17px] font-semibold lg:text-base">How the page loads</h2>
          <p className="mt-1 text-sm text-muted-2">Recording of this check on a mid-range phone</p>
        </div>
        {button("max-lg:hidden")}
      </div>
      <p aria-live="polite" className="sr-only">
        {playing && step >= 0 ? `${frames[step].time.toFixed(1)} seconds` : ""}
      </p>
      <ol className="mt-5 grid grid-cols-4 gap-x-2 gap-y-4 lg:mt-4 lg:grid-cols-7 lg:gap-x-3">
        {frames.map((f, i) => {
          const highlighted = playing ? i === step : Boolean(f.label);
          const dim = playing && i > step;
          return (
            <li key={f.time} className={cx("transition-opacity duration-300", dim && "opacity-35")}>
              <div
                className={cx(
                  "aspect-[3/4] rounded-xl bg-[#F6F7FA] ring-inset transition-shadow lg:aspect-[3/4.2]",
                  highlighted ? "ring-[3px] ring-blue" : "ring-1 ring-line",
                )}
              >
                <Frame drawn={f.drawn} />
              </div>
              <p className="mt-2 text-sm leading-tight">
                <strong className="font-bold">{f.time.toFixed(1)} s</strong>
                {f.label && <span className="text-muted">, {f.label}</span>}
              </p>
            </li>
          );
        })}
      </ol>
      {button("mt-6 min-h-12 w-full text-[15px] lg:hidden")}
    </Card>
  );
}

/** How much of the page has drawn at time t, for a page whose main content shows at lcp. */
function drawnAt(t: number, lcp: number) {
  if (t >= lcp) return 5;
  const share = t / lcp;
  return share < 0.3 ? 1 : share < 0.5 ? 2 : 3;
}

/**
 * Filmstrips of several loads, one row each, that play together.
 * outline "all" highlights every frame from the main content on; "first" only the first.
 */
export function LoadingRace({
  title,
  sub,
  playLabel,
  times,
  rows,
  outline = "all",
  extraAction,
}: {
  title: string;
  sub: string;
  playLabel: string;
  times: number[];
  rows: { label: string; lcp: number; you?: boolean }[];
  outline?: "all" | "first";
  extraAction?: ReactNode;
}) {
  const [step, setStep] = useState(-1);
  const playing = step >= 0;

  useEffect(() => {
    if (step < 0) return;
    const last = step >= times.length - 1;
    const timer = setTimeout(() => setStep(last ? -1 : step + 1), last ? 1400 : 700);
    return () => clearTimeout(timer);
  }, [step, times.length]);

  const button = (cls: string) => (
    <Button variant="dark" size="sm" className={cls} aria-pressed={playing} onClick={() => setStep(playing ? -1 : 0)}>
      {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
      {playing ? "Stop" : playLabel}
    </Button>
  );

  const cols = times.length;
  return (
    <Card className="lg:px-6">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h2 className="text-[17px] font-semibold lg:text-base">{title}</h2>
          <p className="mt-1 text-sm text-muted-2">{sub}</p>
        </div>
        <div className="flex gap-2.5 max-lg:hidden">
          {extraAction}
          {button("")}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {playing ? `${times[step].toFixed(1)} seconds` : ""}
      </p>
      <div
        className="mt-5 grid gap-x-2 gap-y-4 lg:mt-3 lg:gap-x-3 lg:gap-y-3"
        style={{ gridTemplateColumns: `minmax(64px, auto) repeat(${cols}, minmax(0, 1fr))` }}
      >
        {rows.map((row) => {
          const first = times.findIndex((t) => t >= row.lcp);
          return (
            <div key={row.label} className="contents">
              <p className={cx("self-center text-[15px] font-semibold [overflow-wrap:anywhere] lg:text-base", row.you && "text-blue")}>
                {row.label}
              </p>
              {times.map((t, i) => {
                const drawn = drawnAt(t, row.lcp);
                const outlined = outline === "all" ? drawn >= 5 : i === first;
                return (
                  <div
                    key={t}
                    className={cx(
                      "aspect-square rounded-xl bg-[#F6F7FA] transition-opacity duration-300 lg:rounded-2xl",
                      rows.length > 2 ? "lg:aspect-[5/2]" : "lg:aspect-[16/9]",
                      outlined ? "ring-[3px] ring-blue ring-inset" : "ring-1 ring-line ring-inset",
                      playing && i > step && "opacity-35",
                    )}
                  >
                    <Frame drawn={drawn} compact />
                  </div>
                );
              })}
            </div>
          );
        })}
        <span />
        {times.map((t) => (
          <p key={t} className="text-center text-[13px] text-muted lg:text-left">
            {Number.isInteger(t) ? t : t.toFixed(1)} s
          </p>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-2.5 lg:hidden">
        {button("min-h-12 w-full text-[15px]")}
        {extraAction}
      </div>
    </Card>
  );
}
