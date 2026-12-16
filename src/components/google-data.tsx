"use client";

import { Check, Info } from "lucide-react";
import { useState, type CSSProperties } from "react";
import type { Project } from "@/lib/data";
import type { FieldMetric, PageGroup } from "@/lib/insights";
import { insightsFor } from "@/lib/insights";
import { formatMetric, rate, THRESHOLDS, type MetricKey } from "@/lib/metrics";
import { CountUp } from "./count-up";
import { useToast } from "./toast";
import { Card, CardTitle, cx, RatingChip, ratingLabel } from "./ui";

const TITLES: Record<MetricKey, string> = { lcp: "Loading (LCP)", inp: "Responsiveness (INP)", cls: "Stability (CLS)" };
const BAR: Record<string, string> = { good: "bg-blue", "needs-work": "bg-slate", poor: "bg-ink" };

function FieldCard({ metric, data }: { metric: MetricKey; data: FieldMetric }) {
  const rating = rate(metric, data.value);
  const limit = formatMetric(metric, THRESHOLDS[metric].good);
  const note = rating === "good" ? `Under ${limit}` : `Slower than ${limit}`;
  const lead = Math.min(data.goodShare, 75);
  return (
    <Card className="flex flex-col px-5 pt-5 pb-5 sm:px-6">
      <h2 className="text-base font-semibold">{TITLES[metric]}</h2>
      <p className="mt-3 text-[38px] leading-none font-bold tracking-[-0.03em]">
        <CountUp value={formatMetric(metric, data.value)} />
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
        <RatingChip rating={rating} />
        {metric === "cls" ? note.replace("Slower than", "Above") : note}
      </p>
      <div aria-hidden className="mt-6 flex h-3 gap-1">
        <span className={cx("motion-grow-w h-3 rounded-full", BAR[rating])} style={{ width: `${lead}%` }} />
        {data.goodShare > 75 && (
          <span
            className={cx("motion-grow-w h-3 rounded-full", BAR[rating])}
            style={{ width: `${data.goodShare - 75}%`, "--i": 1 } as CSSProperties}
          />
        )}
        <span className="h-3 flex-1 rounded-full bg-fill-2" />
      </div>
      <div className="mt-3 flex justify-between text-[13px] text-muted">
        <span>{data.goodShare}% of visits good</span>
        <span>Google needs 75%</span>
      </div>
    </Card>
  );
}

function Tracking({ group, onStart }: { group: PageGroup; onStart: () => void }) {
  const t = group.tracking;
  if ("day" in t)
    return (
      <div className="min-w-40">
        <div aria-hidden className="h-2.5 rounded-full bg-fill-2">
          <div className="motion-grow-w h-2.5 rounded-full bg-[#6a8ff0]" style={{ width: `${(t.day / 28) * 100}%` }} />
        </div>
        <p className="mt-1.5 text-[13px] text-muted">Validating, day {t.day} of 28</p>
      </div>
    );
  return (
    <span className="flex flex-wrap items-center gap-x-3 text-[13px] text-muted">
      {t.note}
      {t.canStart && (
        <button type="button" onClick={onStart} className="cursor-pointer font-medium text-blue hover:underline">
          Validate fix<span className="sr-only"> for {group.group}</span>
        </button>
      )}
    </span>
  );
}

export function GoogleData({ project }: { project: Project }) {
  const toast = useToast();
  const data = insightsFor(project);
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [groups, setGroups] = useState(data.groups);
  const field = data.field[device];

  const start = (i: number) => {
    setGroups((all) => all.map((g, n) => (n === i ? { ...g, tracking: { day: 1 } } : g)));
    toast.show({ title: "Validation started", detail: "Google checks real visits for 28 days. We'll tell you when it passes." });
  };

  return (
    <>
      <section className="motion-card blue-card on-blue mt-6 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label="Device" className="inline-flex rounded-full bg-white/15 p-1">
            {(["mobile", "desktop"] as const).map((d) => (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={device === d}
                onClick={() => setDevice(d)}
                className={cx(
                  "min-h-10 cursor-pointer rounded-full px-4 text-[15px] font-medium capitalize transition-colors",
                  device === d ? "bg-white text-ink" : "text-white hover:bg-white/10",
                )}
              >
                {d}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-blue">
            <Check aria-hidden className="size-4" />
            Search Console connected
          </span>
        </div>
        <h2 className="mt-4 text-[26px] leading-tight font-semibold sm:text-[30px]">
          Google rates your {device} site as {ratingLabel(field.verdict).toLowerCase()}
        </h2>
        <p className="mt-2 max-w-[70ch] text-[15px] text-white/85">
          This is what Google ranks on: real visits from Chrome users over the last 28 days. It changes slowly, so a fix shows here 2 to 4
          weeks after release.
        </p>
      </section>

      <div key={device} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
        <FieldCard metric="lcp" data={field.lcp} />
        <FieldCard metric="inp" data={field.inp} />
        <FieldCard metric="cls" data={field.cls} />
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <Card className="lg:px-6">
          <CardTitle sub={`Grouped like Google Search Console, ${device}`}>Page groups</CardTitle>
          <table className="mt-4 w-full text-left text-[15px] max-lg:hidden">
            <thead className="text-[13px] text-muted">
              <tr className="border-b border-line">
                {["Group", "URLs", "Status", "Problem", "Fix tracking (28 days)"].map((h) => (
                  <th key={h} className="px-3 pb-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((g, i) => (
                <tr key={g.group} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-3.5 font-semibold">
                    {g.group}
                  </th>
                  <td className="px-3 py-3.5 tabular-nums">{g.urls.toLocaleString("en-US")}</td>
                  <td className="px-3 py-3.5">
                    <RatingChip rating={g.rating} />
                  </td>
                  <td className="px-3 py-3.5">{g.problem}</td>
                  <td className="px-3 py-3.5">
                    <Tracking group={g} onStart={() => start(i)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="mt-4 flex flex-col gap-2.5 lg:hidden">
            {groups.map((g, i) => (
              <li key={g.group} className="rounded-3xl p-4 ring-1 ring-line ring-inset">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[17px] font-semibold">{g.group}</p>
                  <RatingChip rating={g.rating} />
                </div>
                <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 text-[15px]">
                  <dt className="text-muted">URLs</dt>
                  <dd className="text-right">{g.urls.toLocaleString("en-US")}</dd>
                  <dt className="text-muted">Problem</dt>
                  <dd className="text-right">{g.problem}</dd>
                </dl>
                <div className="mt-3">
                  <Tracking group={g} onStart={() => start(i)} />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:px-6">
          <h2 className="text-base font-semibold">Why these differ from your test results</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-body">
            Tests run one phone on one connection. Google&apos;s data covers every real visitor, on every device and network.
          </p>
          <p className="mt-4 flex gap-3 rounded-2xl bg-blue-soft px-4 py-3.5 text-sm text-body">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            Use tests to find causes. Use this page to see what Google sees.
          </p>
        </Card>
      </div>
    </>
  );
}
