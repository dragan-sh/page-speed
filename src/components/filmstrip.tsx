"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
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
