import { Info } from "lucide-react";
import type { CSSProperties } from "react";
import Link from "next/link";
import type { CheckResult, Issue } from "@/lib/data";
import { formatMetric, rate, rateScore, thresholdText, THRESHOLDS, type MetricKey, type Rating } from "@/lib/metrics";
import { SendToDeveloperButton } from "./actions";
import { Card, cx, RatingChip } from "./ui";
import { CountUp } from "./count-up";

export function InShort({ text }: { text: string }) {
  return (
    <Card className="flex items-start gap-5 px-5 py-6 sm:items-center sm:px-6 sm:py-5">
      <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-soft text-blue">
        <Info className="size-5" strokeWidth={1.75} />
      </span>
      <p className="text-[17px] leading-relaxed sm:text-base">
        <strong className="font-bold">In short:</strong> {text}
      </p>
    </Card>
  );
}

const GAUGE_TITLES: Record<MetricKey, string> = {
  lcp: "Loading (LCP)",
  inp: "Responsiveness (INP)",
  cls: "Stability (CLS)",
};

export function MetricGauge({ metric, value, rating: override }: { metric: MetricKey; value: number; rating?: Rating }) {
  const t = THRESHOLDS[metric];
  const rating = override ?? rate(metric, value);
  const pct = (v: number) => (Math.min(v, t.max) / t.max) * 100;
  const zones = [
    { w: pct(t.good), color: "bg-[#BECCF8]" },
    { w: pct(t.poor) - pct(t.good), color: "bg-[#CBD0D6]" },
    { w: 100 - pct(t.poor), color: "bg-[#B9BABF]" },
  ];
  return (
    <Card className="px-5 pt-5 pb-6 sm:px-6">
      <h2 className="text-base font-semibold">{GAUGE_TITLES[metric]}</h2>
      <p className="mt-4 text-[36px] leading-none font-bold tracking-[-0.03em] lg:mt-3 lg:text-[38px]">
        <CountUp value={formatMetric(metric, value)} />
      </p>
      <div className="mt-5 lg:mt-3">
        <RatingChip rating={rating} />
      </div>
      <div className="relative mt-5 flex h-3 gap-1 lg:mt-4" aria-hidden>
        {zones.map((z, i) => (
          <span key={i} className={cx("motion-grow-w h-3 rounded-full", z.color)} style={{ width: `${z.w}%`, "--i": i } as CSSProperties} />
        ))}
        <span
          className="motion-slide absolute top-1/2 h-6 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-ink bg-white"
          style={{ left: `${pct(value)}%` }}
        />
      </div>
      <p className="mt-4 text-[13px] text-muted">{thresholdText(metric)}</p>
    </Card>
  );
}

export function LighthouseScores({ scores }: { scores: CheckResult["scores"] }) {
  const items = [
    { label: "Performance", value: scores.performance },
    { label: "Accessibility", value: scores.accessibility },
    { label: "Best practices", value: scores.bestPractices },
    { label: "SEO", value: scores.seo },
  ];
  return (
    <Card className="flex flex-col gap-3 py-5 lg:flex-row lg:items-center lg:gap-4 lg:py-4">
      <h2 className="text-[17px] font-semibold lg:text-base">Lighthouse scores</h2>
      <ul className="grid grid-cols-2 gap-3 lg:flex lg:gap-3">
        {items.map((item) => {
          const good = rateScore(item.value) === "good";
          return (
            <li key={item.label} className="flex items-center gap-2.5 rounded-full bg-fill p-1.5 pr-4 lg:pr-4">
              <span
                className={cx(
                  "grid size-10 shrink-0 place-items-center rounded-full border-[3px] bg-white text-[15px] font-bold",
                  good ? "border-blue" : "border-slate",
                )}
              >
                {item.value}
              </span>
              <span className="text-sm whitespace-nowrap lg:text-sm">{item.label}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-[13px] text-muted-2 lg:ml-auto">Measured in a lab test, not from real visitors</p>
    </Card>
  );
}

export function FixList({
  issues,
  alsoWorthDoing,
  issueBase,
}: {
  issues: Issue[];
  alsoWorthDoing: string;
  /** When set, each title links to its issue screen at issueBase + number. */
  issueBase?: string;
}) {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h2 className="text-[17px] font-semibold lg:text-base">Fix these first</h2>
          <p className="mt-1 text-sm text-muted-2">Ranked by how much faster the page gets</p>
        </div>
        <SendToDeveloperButton className="max-lg:hidden" />
      </div>
      <ol className="mt-4">
        {issues.map((issue, i) => (
          <li key={issue.title} className="flex gap-6 border-t border-line py-6 first:border-t-0 first:pt-2 lg:gap-4 lg:py-5">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[15px] font-bold text-white">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1 lg:flex lg:gap-6">
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-[15px] font-semibold text-blue lg:hidden">{issue.gain}</p>
                <h3 className="text-[18px] leading-snug font-semibold lg:text-base">
                  {issueBase ? (
                    <Link href={`${issueBase}${i + 1}/`} className="hover:text-blue hover:underline">
                      {issue.title}
                    </Link>
                  ) : (
                    issue.title
                  )}
                </h3>
                <p className="mt-1 text-[15px] text-body lg:text-sm">{issue.detail}</p>
                <ul className="mt-3 flex flex-wrap gap-2" aria-label="Details">
                  {issue.tags.map((tag) => (
                    <li key={tag} className="rounded-full bg-fill px-2.5 py-1 text-[13px] text-body">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="hidden shrink-0 font-semibold text-blue lg:block">{issue.gain}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="border-t border-line pt-5 text-sm text-muted">Also worth doing: {alsoWorthDoing}</p>
      <SendToDeveloperButton className="mt-6 min-h-12 w-full text-[15px] lg:hidden" />
    </Card>
  );
}

export function WhatLoadsFirst({ files }: { files: CheckResult["files"] }) {
  const end = Math.max(...files.map((f) => f.end));
  return (
    <Card className="flex h-full flex-col">
      <h2 className="text-[17px] font-semibold lg:text-base">What loads first</h2>
      <p className="mt-4 text-sm text-muted-2">
        The slowest files on this page.{files.some((f) => f.blocking) ? " The dark one blocks loading." : ""}
      </p>
      <ul className="mt-2 flex flex-col">
        {files.map((f, i) => (
          <li key={f.name} className="grid grid-cols-[150px_1fr] items-center gap-3 py-1.5 sm:grid-cols-[180px_1fr]">
            <span className="truncate font-mono text-[13px]">{f.name}</span>
            <span className="relative h-3">
              <span
                className={cx("motion-grow-w absolute h-3 rounded-full", f.blocking ? "bg-ink" : "bg-blue")}
                style={
                  { left: `${(f.start / end) * 100}%`, width: `${((f.end - f.start) / end) * 100}%`, "--i": i } as CSSProperties
                }
              />
              <span className="sr-only">
                {f.start.toFixed(1)} s to {f.end.toFixed(1)} s{f.blocking ? ", blocks loading" : ""}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <details className="group mt-4 border-t border-line pt-4">
        <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-lg text-[15px] font-semibold text-blue lg:text-sm">
          <Info aria-hidden className="size-4" strokeWidth={1.75} />
          Technical details for developers
        </summary>
        <table className="mt-3 w-full text-left text-[13px]">
          <thead className="text-muted">
            <tr>
              <th className="py-1 font-semibold">File</th>
              <th className="py-1 font-semibold">Starts</th>
              <th className="py-1 font-semibold">Takes</th>
            </tr>
          </thead>
          <tbody>
            {files.map((f) => (
              <tr key={f.name} className="border-t border-line">
                <td className="py-1.5 font-mono">{f.name}</td>
                <td className="py-1.5 tabular-nums">{f.start.toFixed(2)} s</td>
                <td className="py-1.5 tabular-nums">
                  {(f.end - f.start).toFixed(2)} s{f.blocking ? ", render-blocking" : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </Card>
  );
}
