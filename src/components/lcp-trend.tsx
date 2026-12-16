"use client";

import { ClipboardList, TriangleAlert } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Release } from "@/lib/data";
import { formatMetric, rate, type Rating } from "@/lib/metrics";
import { lcpSeries, shortDate, type Point, type Trend } from "@/lib/series";
import { cx } from "./ui";

const RANGES = [7, 30, 90] as const;
type Range = (typeof RANGES)[number];
const GOAL = 2.5;

/** Monotone cubic curve through the points (Fritsch–Carlson), so the line never overshoots a jump. */
function smoothPath(pts: [number, number][]) {
  const n = pts.length;
  if (n < 2) return "";
  const dx = pts.slice(1).map((p, i) => p[0] - pts[i][0]);
  const slope = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / dx[i]);
  const m = pts.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const a = slope[i - 1];
    const b = slope[i];
    return a * b <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / a + (dx[i] + 2 * dx[i - 1]) / b);
  });
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    d += ` C${(x0 + h).toFixed(1)},${(y0 + m[i] * h).toFixed(1)} ${(x1 - h).toFixed(1)},${(y1 - m[i + 1] * h).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  return d;
}

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setSize({ width: Math.round(entry.contentRect.width), height: Math.round(entry.contentRect.height) }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

function label(r: Rating) {
  return r === "good" ? "Good" : r === "poor" ? "Poor" : "Needs work";
}

function average(points: Point[]) {
  return points.reduce((s, p) => s + p.value, 0) / Math.max(1, points.length);
}

export function LcpTrend({
  pageName,
  siteName,
  releases,
  focusRelease,
  trend,
  title = "Loading time (LCP) over time",
  subtitle,
  todayRating,
}: {
  pageName: string;
  siteName: string;
  releases: Release[];
  focusRelease?: string;
  trend: Trend;
  title?: string;
  /** Desktop subtitle; mobile always names the site and page. */
  subtitle?: string;
  /** The label the design gives today's value. */
  todayRating?: Rating;
}) {
  const [range, setRange] = useState<Range>(30);
  const [selected, setSelected] = useState(focusRelease);
  const [active, setActive] = useState<number | null>(null);
  const [wrapRef, { width, height: boxHeight }] = useSize<HTMLDivElement>();
  const tableId = useId();

  const points = useMemo(() => lcpSeries(range, trend), [range, trend]);
  const inRange = releases.filter((r) => !r.hideOnChart && r.date >= points[0].date);
  const release = inRange.find((r) => r.name === selected) ?? inRange.at(-1);
  const releaseIndex = release ? points.findIndex((p) => p.date >= release.date) : -1;

  const today = points.at(-1)!;
  const before = releaseIndex > 0 ? average(points.slice(Math.max(0, releaseIndex - 14), releaseIndex)) : null;
  const delta = before !== null ? today.value - before : null;
  const competitorToday = today.competitor;

  const compact = width > 0 && width < 640;
  const height = compact ? 220 : Math.max(270, boxHeight);
  const padL = compact ? 8 : 42;
  const padR = compact ? 40 : 18;
  const padT = compact ? 30 : 34;
  const padB = 34;
  const yMax = Math.max(4, Math.ceil(Math.max(...points.map((p) => p.value)) + 0.2));
  const innerW = Math.max(1, width - padL - padR);
  const innerH = height - padT - padB;
  const x = (i: number) => padL + (points.length === 1 ? 0 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => padT + innerH - (v / yMax) * innerH;

  const line = smoothPath(points.map((p, i) => [x(i), y(p.value)]));
  const competitorLine = smoothPath(points.map((p, i) => [x(i), y(p.competitor)]));
  const area = `${line} L${x(points.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;

  const shownReleases = compact ? (release ? [release] : []) : inRange;
  const xLabels = (() => {
    const n = points.length;
    if (compact) {
      const labels = [{ i: 0, text: shortDate(points[0].date), bold: false }];
      if (releaseIndex > 0) labels.push({ i: releaseIndex, text: shortDate(points[releaseIndex].date), bold: true });
      labels.push({ i: n - 1, text: "Today", bold: false });
      return labels;
    }
    const step = range === 7 ? 1 : range === 30 ? 7 : 21;
    const labels: { i: number; text: string; bold: boolean }[] = [];
    for (let i = n - 1; i >= 0; i -= step) labels.unshift({ i, text: shortDate(points[i].date), bold: false });
    if (releaseIndex >= 0) {
      const near = labels.findIndex((l) => Math.abs(l.i - releaseIndex) < step / 2);
      const label = { i: releaseIndex, text: shortDate(points[releaseIndex].date), bold: true };
      if (near >= 0) labels[near] = label;
      else labels.push(label);
    }
    return labels;
  })();

  // With nothing hovered, the tooltip rests on the selected release.
  const tipIndex = active ?? (releaseIndex >= 0 ? releaseIndex : points.length - 1);
  const tip = points[tipIndex];
  const tipRelease = releases.find((r) => r.date === tip.date);

  function onMove(e: PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - box.left) / box.width;
    setActive(Math.max(0, Math.min(points.length - 1, Math.round(rel * (points.length - 1)))));
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const current = active ?? tipIndex;
    if (e.key === "ArrowLeft") setActive(Math.max(0, current - 1));
    else if (e.key === "ArrowRight") setActive(Math.min(points.length - 1, current + 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(points.length - 1);
    else return;
    e.preventDefault();
  }

  const rangeControl = (
    <div
      role="radiogroup"
      aria-label="Time range"
      className={cx("flex gap-1 rounded-full bg-white/16 p-1", compact && "w-full")}
    >
      {RANGES.map((r) => (
        <button
          key={r}
          type="button"
          role="radio"
          aria-checked={range === r}
          onClick={() => {
            setRange(r);
            setActive(null);
          }}
          className={cx(
            "min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors",
            compact && "flex-1 text-base",
            range === r ? "bg-white text-blue" : "text-white hover:bg-white/15",
          )}
        >
          {r} days
        </button>
      ))}
    </div>
  );

  return (
    <section className="motion-card blue-card on-blue flex h-full flex-col rounded-3xl p-5 sm:p-6" aria-labelledby={`${tableId}-h`}>
      <div className="flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <h2 id={`${tableId}-h`} className="text-base font-semibold sm:text-[17px]">
            {title}
          </h2>
          <p className="mt-1 text-sm text-white/88">
            {compact
              ? `${siteName}, ${pageName.toLowerCase()} page.`
              : (subtitle ?? "Dashed lines are releases. Select one to compare before and after.")}
          </p>
        </div>
        {!compact && rangeControl}
      </div>

      {compact ? (
        <div className="mt-3 flex flex-col gap-3">
          {rangeControl}
          {release && before !== null && delta !== null && (
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/16 p-4">
                <p className="text-sm text-white/88">Before {release.name}</p>
                <p className="mt-1 text-3xl font-bold tracking-tight">{formatMetric("lcp", before)}</p>
                <span className="mt-2 inline-block rounded-full bg-white px-2.5 py-1 text-[13px] leading-none font-semibold text-blue">
                  {label(rate("lcp", before))}
                </span>
              </div>
              <div className="rounded-2xl bg-white p-4 text-ink">
                <p className="text-sm text-muted">Since {release.name}</p>
                <p className="mt-1 text-3xl font-bold tracking-tight">{formatMetric("lcp", today.value)}</p>
                <span className="mt-2 inline-block rounded-full bg-ink px-2.5 whitespace-nowrap py-1 text-[13px] leading-none font-semibold text-white">
                  {label(todayRating ?? rate("lcp", today.value))},{" "}
                  {delta >= 0 ? "+" : "−"}
                  {Math.abs(delta).toFixed(1)} s
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight">{formatMetric("lcp", today.value)}</span>
              <span className="text-sm text-white/88">today</span>
            </p>
            {release && delta !== null && (
              <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[13px] font-bold text-ink">
                <TriangleAlert aria-hidden className="size-4" strokeWidth={1.75} />
                {delta >= 0 ? "+" : "−"}
                {Math.abs(delta).toFixed(1)} s since {release.name}
              </span>
            )}
          </div>
          <ul className="ml-auto flex flex-wrap gap-5 text-sm">
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 rounded-full bg-white" />
              {pageName}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 rounded-full bg-blue-tint" />
              Competitor average, dotted
            </li>
          </ul>
        </div>
      )}

      <div
        ref={wrapRef}
        tabIndex={0}
        role="img"
        aria-label={`Line chart of loading time for the ${pageName.toLowerCase()} page over the last ${range} days. Today it is ${formatMetric("lcp", today.value)}. Use the left and right arrow keys to read each day.`}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className={cx("relative mt-4 rounded-xl", compact ? "h-[220px]" : "min-h-[270px] flex-1")}
      >
        {width > 0 && (
          <svg width={width} height={height} className="block overflow-visible" aria-hidden>
            <defs>
              <linearGradient id={`${tableId}-fill`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {Array.from({ length: yMax + 1 }, (_, v) => (
              <g key={v}>
                <line x1={padL} x2={width - padR} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.16)" />
                <text
                  x={compact ? width - 2 : padL - 12}
                  y={y(v) + 4}
                  textAnchor="end"
                  fontSize={compact ? 13 : 12}
                  fill="rgba(255,255,255,.88)"
                  className={compact && v === 0 ? "hidden" : undefined}
                >
                  {v} s
                </text>
              </g>
            ))}
            {/* Keyed by range, so switching 7, 30 or 90 days draws the line again. */}
            <g key={range}>
            <path d={area} fill={`url(#${tableId}-fill)`} className="motion-fade" />
            <line
              x1={padL}
              x2={width - padR}
              y1={y(GOAL)}
              y2={y(GOAL)}
              stroke="rgba(255,255,255,.75)"
              strokeDasharray="6 5"
              strokeWidth={1.5}
            />
            <path
              d={competitorLine}
              fill="none"
              stroke="#AFC3FF"
              strokeWidth={2.5}
              strokeDasharray="0.5 5"
              strokeLinecap="round"
              className="motion-fade"
              style={{ "--i": 2 } as CSSProperties}
            />
            <path
              d={line}
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="motion-draw"
            />
            {shownReleases.map((r, n) => {
              const i = points.findIndex((p) => p.date >= r.date);
              if (i < 0) return null;
              return (
                <g key={r.name} className="motion-fade" style={{ "--i": 4 + n } as CSSProperties}>
                  <line
                    x1={x(i)}
                    x2={x(i)}
                    y1={compact ? padT - 6 : padT - 18}
                    y2={y(0)}
                    stroke={compact ? "rgba(2,6,24,.7)" : "rgba(255,255,255,.75)"}
                    strokeDasharray="3 4"
                    strokeWidth={1.25}
                  />
                  {!compact && (
                    <text x={x(i) + 6} y={padT - 6} fontSize={11} fill="rgba(255,255,255,.9)">
                      {r.name}
                    </text>
                  )}
                </g>
              );
            })}
            {active !== null && (
              <line x1={x(active)} x2={x(active)} y1={padT} y2={y(0)} stroke="rgba(255,255,255,.5)" strokeWidth={1} />
            )}
            <circle cx={x(tipIndex)} cy={y(tip.value)} r={6.5} fill="#1447E6" stroke="#fff" strokeWidth={3} className="motion-pop" />
            </g>
            {xLabels.map((l) => (
              <text
                key={`${l.i}-${l.text}`}
                x={x(l.i)}
                y={height - 8}
                textAnchor={l.i === 0 ? "start" : l.i === points.length - 1 ? "end" : "middle"}
                fontSize={13}
                fontWeight={l.bold ? 700 : 400}
                fill={l.bold ? "#fff" : "rgba(255,255,255,.88)"}
              >
                {l.text}
              </text>
            ))}
            <rect
              x={padL}
              y={0}
              width={innerW}
              height={height}
              fill="transparent"
              onPointerMove={onMove}
              onPointerDown={onMove}
              onPointerLeave={() => setActive(null)}
            />
          </svg>
        )}
        {width > 0 && (
          <>
            {/* Goal label */}
            <span
              className="pointer-events-none absolute -translate-y-1/2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue"
              style={{ left: padL + 10, top: y(GOAL) + (compact ? -20 : 14) }}
            >
              {compact ? "Goal 2.5 s" : "Good under 2.5 s"}
            </span>
            {/* Selectable release markers */}
            {inRange.map((r) => {
              const i = points.findIndex((p) => p.date >= r.date);
              if (i < 0 || (compact && r.name !== release?.name)) return null;
              const isSel = r.name === release?.name;
              return (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => setSelected(r.name)}
                  aria-pressed={isSel}
                  aria-label={`Compare before and after ${r.name}`}
                  className={cx(
                    "absolute -translate-x-1/2 cursor-pointer rounded-full font-bold",
                    compact
                      ? "bg-ink px-3 py-1 text-sm text-white"
                      : "size-8 opacity-0 focus-visible:opacity-100",
                  )}
                  style={{ left: x(i), top: compact ? -4 : padT - 26 }}
                >
                  {compact ? r.name : <span className="sr-only">{r.name}</span>}
                </button>
              );
            })}
            {/* Tooltip */}
            {!(compact && active === null) && (
              <span
                className="motion-fade pointer-events-none absolute -translate-x-1/2 rounded-full bg-white px-4 py-1.5 text-[13px] font-semibold whitespace-nowrap text-ink shadow-sm"
                style={
                  {
                    left: Math.min(Math.max(x(tipIndex), 90), width - 90),
                    top: Math.max(0, y(tip.value) - 48),
                    "--i": 8,
                  } as CSSProperties
                }
              >
                {shortDate(tip.date)}
                {tipRelease ? `, ${tipRelease.name}` : ""} · {formatMetric("lcp", tip.value)}
              </span>
            )}
          </>
        )}
      </div>

      {compact && (
        <ul className="mt-5 flex flex-wrap gap-2 text-[15px]">
          <li className="flex items-center gap-2 rounded-full bg-white/16 px-3 py-2">
            <span aria-hidden className="h-1 w-5 rounded-full bg-white" />
            {pageName}
          </li>
          <li className="flex items-center gap-2 rounded-full px-3 py-2 ring-1 ring-white/50 ring-inset">
            <span aria-hidden className="h-1 w-5 rounded-full border-t-2 border-dotted border-blue-tint" />
            Competitor average, {formatMetric("lcp", competitorToday)}
          </li>
        </ul>
      )}

      <details className="group mt-4 border-t border-white/22 pt-3">
        <summary className="mt-3 inline-flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-lg text-sm font-semibold">
          <ClipboardList aria-hidden className="size-4" strokeWidth={1.75} />
          <span className="group-open:hidden">Show the numbers as a table</span>
          <span className="hidden group-open:inline">Hide the table</span>
        </summary>
        <div className="mt-3 max-h-64 overflow-y-auto rounded-xl bg-white/10">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Daily loading time, last {range} days</caption>
            <thead className="sticky top-0 bg-[#3a62dc]">
              <tr>
                <th className="px-4 py-2 font-semibold">Date</th>
                <th className="px-4 py-2 font-semibold">{pageName}</th>
                <th className="px-4 py-2 font-semibold">Competitor average</th>
                <th className="px-4 py-2 font-semibold">Release</th>
              </tr>
            </thead>
            <tbody>
              {[...points].reverse().map((p) => (
                <tr key={p.date} className="border-t border-white/15">
                  <td className="px-4 py-1.5">{shortDate(p.date)}</td>
                  <td className="px-4 py-1.5 tabular-nums">{formatMetric("lcp", p.value)}</td>
                  <td className="px-4 py-1.5 tabular-nums">{formatMetric("lcp", p.competitor)}</td>
                  <td className="px-4 py-1.5">{releases.find((r) => r.date === p.date)?.name ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
