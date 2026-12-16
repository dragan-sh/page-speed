import { TODAY, type Release } from "./data";

export type Point = { date: string; value: number; competitor: number };

const DAY = 86_400_000;

function isoDay(ms: number) {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Small deterministic wobble so the line looks measured, not drawn. */
function wobble(i: number, seed: number) {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

function smooth(i: number) {
  return 0.09 * Math.sin(i / 2.3) + 0.06 * Math.sin(i / 5.1 + 1) + 0.05 * wobble(i, 1);
}

/**
 * Daily loading time (LCP) for the checkout page, in seconds.
 * It sits around 1.8 s, then jumps to about 3.1 s when v2.14 ships.
 */
export function lcpSeries(days: number, releases: Release[]): Point[] {
  const end = Date.parse(`${TODAY}T00:00:00Z`);
  const jump = Date.parse(`${releases.at(-1)!.date}T00:00:00Z`);
  const points: Point[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const t = end - d * DAY;
    const i = Math.round(t / DAY);
    let value = 1.62 + smooth(i);
    // Before v2.11 the site was a little slower.
    if (t < Date.parse("2026-10-21T00:00:00Z")) value += 0.22;
    const since = (t - jump) / DAY;
    if (since >= -1) {
      const ramp = Math.min(1, since + 1);
      value = value * (1 - ramp) + (3.05 + 0.04 * Math.sin(i / 1.7)) * ramp;
    }
    const competitor = 2.36 + 0.05 * Math.sin(i / 3.1) + 0.04 * wobble(i, 7);
    points.push({ date: isoDay(t), value: round(value), competitor: round(competitor) });
  }
  return points;
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

export function shortDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-GB", { month: "short", day: "numeric", timeZone: "UTC" })
    .split(" ")
    .reverse()
    .join(" ");
}
