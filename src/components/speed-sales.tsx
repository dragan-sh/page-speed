"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Project } from "@/lib/data";
import { insightsFor } from "@/lib/insights";
import { CountUp } from "./count-up";
import { useToast } from "./toast";
import { Button, buttonClass, Card, Chip, cx } from "./ui";

const BAND = { good: "bg-blue", "needs-work": "bg-[#9db3f5]", poor: "bg-ink" } as const;

export function SpeedSales({ project }: { project: Project }) {
  const toast = useToast();
  const sales = insightsFor(project).sales;
  const [measure, setMeasure] = useState<"conversion" | "bounce">("conversion");
  const [table, setTable] = useState(false);

  if (!sales) {
    return (
      <Card className="mt-6 flex flex-col items-start gap-3 py-10 sm:px-10">
        <Chip tone="grey">Not connected</Chip>
        <h2 className="text-2xl font-bold tracking-tight">Connect your sales data</h2>
        <p className="max-w-[60ch] text-body">
          Link Google Analytics 4 or add our real-user snippet, and this tab shows how loading speed lines up with sign-ups or sales on{" "}
          {project.name}.
        </p>
        <Link href="/integrations/" className={buttonClass("dark", "md", "mt-3 max-sm:w-full")}>
          Connect Google Analytics
        </Link>
      </Card>
    );
  }

  const b = sales.buckets;
  const group = (band: "good" | "needs-work" | "poor") => {
    const items = b.filter((x) => x.band === band);
    const share = items.reduce((a, x) => a + x.share, 0);
    const conv = items.reduce((a, x) => a + x.conversion * x.share, 0) / share;
    return { share, conv: Math.round(conv * 10) / 10 };
  };
  const fast = group("good");
  const mid = group("needs-work");
  const slow = group("poor");
  const ratio = Math.round((fast.conv / slow.conv) * 10) / 10;
  const value = (x: (typeof b)[number]) => (measure === "conversion" ? x.conversion : x.bounce);
  const max = Math.max(...b.map(value)) * 1.08;

  return (
    <>
      <section className="motion-card blue-card on-blue mt-6 rounded-3xl p-5 sm:p-6">
        <h2 className="text-[26px] leading-tight font-semibold sm:text-[30px]">Fast visits buy {ratio} times as often as slow ones</h2>
        <p className="mt-2 max-w-[75ch] text-[15px] text-white/85">
          Visits that load in under 2.5 s convert at {fast.conv}%. Visits slower than 4 s convert at {slow.conv}%. Based on{" "}
          {sales.visits.toLocaleString("en-US")} real visits in the last 30 days.
        </p>
      </section>

      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <Card className="lg:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <h2 className="text-base font-semibold">Visits by loading time, with {measure === "conversion" ? "conversion" : "bounce"} rate</h2>
            <div role="tablist" aria-label="Measure" className="inline-flex self-start rounded-full bg-fill p-1">
              {(["conversion", "bounce"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={measure === m}
                  onClick={() => setMeasure(m)}
                  className={cx(
                    "min-h-9 cursor-pointer rounded-full px-4 text-sm font-medium transition-colors",
                    measure === m ? "bg-ink text-white" : "text-ink-2 hover:bg-fill-2",
                  )}
                >
                  {m === "conversion" ? "Conversion rate" : "Bounce rate"}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm" aria-label="Legend">
            <li className="inline-flex items-center gap-1.5 rounded-full bg-blue-soft px-3 py-1 font-medium text-blue">
              <span aria-hidden className="size-2 rounded-full bg-blue" />
              Good, under 2.5 s
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-fill px-3 py-1 font-medium">
              <span aria-hidden className="size-2 rounded-full bg-[#9db3f5]" />
              Needs work
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 font-medium text-white">
              <span aria-hidden className="size-2 rounded-full bg-white" />
              Poor, over 4 s
            </li>
          </ul>

          {table ? (
            <table className="mt-5 w-full text-left text-[15px]">
              <thead className="text-[13px] text-muted">
                <tr className="border-b border-line">
                  <th className="px-3 pb-2 font-medium">Loading time</th>
                  <th className="px-3 pb-2 font-medium">Share of visits</th>
                  <th className="px-3 pb-2 font-medium">Conversion rate</th>
                  <th className="px-3 pb-2 font-medium">Bounce rate</th>
                </tr>
              </thead>
              <tbody>
                {b.map((x) => (
                  <tr key={x.label} className="border-b border-line last:border-0">
                    <th scope="row" className="px-3 py-2.5 font-semibold">
                      {x.label}
                    </th>
                    <td className="px-3 py-2.5">{x.share}%</td>
                    <td className="px-3 py-2.5">{x.conversion.toFixed(1)}%</td>
                    <td className="px-3 py-2.5">{x.bounce}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div role="img" aria-label={`Bar chart of ${measure} rate by loading time. Use "Show the numbers as a table" to read each value.`} className="mt-6">
              <ol key={measure} className="grid grid-cols-8 items-end gap-2 sm:gap-4">
                {b.map((x, i) => (
                  <li key={x.label} className="flex flex-col items-center">
                    <span className="mb-2 text-[13px] font-semibold sm:text-[15px]">
                      {measure === "conversion" ? `${x.conversion.toFixed(1)}%` : `${x.bounce}%`}
                    </span>
                    <span className="relative flex h-40 w-full max-w-14 items-end overflow-hidden rounded-full bg-fill sm:h-60">
                      <span
                        className={cx("motion-grow-h block w-full rounded-full", BAND[x.band])}
                        style={{ height: `${(value(x) / max) * 100}%`, "--i": i } as CSSProperties}
                      />
                    </span>
                    <span className="mt-3 text-[13px] font-semibold whitespace-nowrap sm:text-[15px]">{x.label}</span>
                    <span className="mt-0.5 text-center text-[11px] text-muted sm:text-[12px]">
                      {x.share}%<span className="max-sm:hidden"> of visits</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-[13px] text-muted">Bar height is the {measure} rate. Loading time is LCP.</p>
            </div>
          )}

          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              ["Under 2.5 s", fast],
              ["2.5 to 4 s", mid],
              ["Over 4 s", slow],
            ].map(([label, g]) => {
              const x = g as typeof fast;
              return (
                <li key={label as string} className="rounded-2xl bg-fill px-4 py-3.5">
                  <p className="text-[13px] text-muted">{label as string}</p>
                  <p className="text-[26px] font-bold tracking-[-0.02em]">
                    <CountUp value={`${x.conv.toFixed(1)}%`} />
                  </p>
                  <p className="text-[13px] text-muted">converted, {x.share}% of visits</p>
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={() => setTable(!table)} className="mt-4 cursor-pointer text-[15px] font-medium text-blue hover:underline">
            {table ? "Show the chart" : "Show the numbers as a table"}
          </button>
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="lg:px-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold">Visits that load in under 2.5 s</h2>
              <span className="text-sm text-muted">goal 75%</span>
            </div>
            <p className="mt-2 text-[38px] leading-none font-bold tracking-[-0.03em]">
              <CountUp value={`${fast.share}%`} />
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
              <Chip tone="grey">Needs work</Chip>
              {75 - fast.share} points short of the goal
            </p>
            <div aria-hidden className="mt-4 flex h-3 gap-1">
              <span className="motion-grow-w h-3 rounded-full bg-slate" style={{ width: `${fast.share}%` }} />
              <span className="h-3 flex-1 rounded-full bg-fill-2" />
            </div>
          </Card>

          <Card className="lg:px-6">
            <h2 className="text-base font-semibold">Monthly revenue at stake</h2>
            <p className="mt-4 text-[44px] leading-none font-bold tracking-[-0.03em]">
              ≈ <CountUp value={sales.atStake} />
            </p>
            <p className="mt-3 text-[15px] text-body">{sales.atStakeNote}</p>
            <Button
              variant="dark"
              size="sm"
              className="mt-4 max-sm:min-h-12 max-sm:w-full"
              onClick={() => toast.show({ title: "Added to the weekly report", detail: "The revenue estimate now appears in Monday's email." })}
            >
              Add to weekly report
            </Button>
          </Card>

          <Card className="lg:px-6">
            <h2 className="text-base font-semibold">Data</h2>
            <dl className="mt-3 flex flex-col gap-3">
              {[
                [`${sales.visits.toLocaleString("en-US")} visits`, "Last 30 days, mobile and desktop"],
                ["Real-user snippet", "Measures every visit"],
                ["Google Analytics 4", "Purchase event"],
              ].map(([t, d]) => (
                <div key={t}>
                  <dt className="font-semibold">{t}</dt>
                  <dd className="text-[13px] text-muted">{d}</dd>
                </div>
              ))}
            </dl>
            <Link href="/integrations/" className={buttonClass("dark", "sm", "mt-4 min-w-40 max-sm:min-h-12 max-sm:w-full")}>
              Data sources
            </Link>
          </Card>
        </div>
      </div>
    </>
  );
}
