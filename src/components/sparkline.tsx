import { lcpSeries, type Trend } from "@/lib/series";
import { cx } from "./ui";

/** A small 28-day loading-time line. Dark when the site is failing, blue otherwise. */
export function Sparkline({
  trend,
  dark,
  className,
  label,
}: {
  trend: Trend;
  dark?: boolean;
  className?: string;
  label: string;
}) {
  const points = lcpSeries(28, trend);
  // A 5-day moving average keeps the small line calm.
  const raw = points.map((p) => p.value);
  const values = raw.map((_, i) => {
    const win = raw.slice(Math.max(0, i - 2), i + 3);
    return win.reduce((a, b) => a + b, 0) / win.length;
  });
  const lo = Math.min(...values) - 0.3;
  const hi = Math.max(...values) + 0.3;
  const w = 100;
  const h = 30;
  const xy = values.map((v, i) => [(i / (values.length - 1)) * w, h - ((v - lo) / (hi - lo)) * h] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const color = dark ? "#020618" : "#1447E6";
  const id = `spark-${trend.seed}-${dark ? "d" : "b"}`;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      className={cx("motion-wipe block h-10 w-full", className)}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={dark ? "#020618" : "#1447E6"} stopOpacity={dark ? 0.14 : 0.16} />
          <stop offset="1" stopColor={dark ? "#020618" : "#1447E6"} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
