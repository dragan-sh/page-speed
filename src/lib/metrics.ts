export type Rating = "good" | "needs-work" | "poor";
export type PageStatus = "passing" | "needs-work" | "failing";
export type MetricKey = "lcp" | "inp" | "cls";

/** Google's Core Web Vitals thresholds. */
export const THRESHOLDS: Record<MetricKey, { good: number; poor: number; max: number }> = {
  lcp: { good: 2.5, poor: 4, max: 6 },
  inp: { good: 200, poor: 500, max: 900 },
  cls: { good: 0.1, poor: 0.25, max: 0.4 },
};

export const METRIC_LABELS: Record<MetricKey, { name: string; short: string }> = {
  lcp: { name: "Loading", short: "LCP" },
  inp: { name: "Responsiveness", short: "INP" },
  cls: { name: "Stability", short: "CLS" },
};

export function rate(metric: MetricKey, value: number): Rating {
  const t = THRESHOLDS[metric];
  if (value <= t.good) return "good";
  if (value <= t.poor) return "needs-work";
  return "poor";
}

export function rateScore(score: number): Rating {
  if (score >= 90) return "good";
  if (score >= 50) return "needs-work";
  return "poor";
}

export function formatMetric(metric: MetricKey, value: number): string {
  if (metric === "lcp") return `${value.toFixed(1)} s`;
  if (metric === "inp") return `${Math.round(value)} ms`;
  return value.toFixed(2);
}

export function thresholdText(metric: MetricKey): string {
  if (metric === "lcp") return "Good under 2.5 s, poor over 4 s";
  if (metric === "inp") return "Good under 200 ms, poor over 500 ms";
  return "Good under 0.1, poor over 0.25";
}
