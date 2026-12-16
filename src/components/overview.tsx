"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { overview, projects, type Project } from "@/lib/data";
import { formatMetric } from "@/lib/metrics";
import { Sparkline } from "./sparkline";
import { buttonClass, Card, Chip, cx, StatusChip } from "./ui";
import { CountUp } from "./count-up";

export function ScoreDelta({ delta }: { delta: number }) {
  if (delta === 0) return <Chip tone="grey" dot={false} className="font-semibold">steady</Chip>;
  const up = delta > 0;
  return (
    <Chip tone={up ? "blue" : "dark"} dot={false}>
      <span aria-hidden>{up ? "▲" : "▼"}</span>
      <span className="sr-only">{up ? "up" : "down"}</span> {Math.abs(delta)}
    </Chip>
  );
}

function pagesLine(project: Project) {
  const failing = project.pages.filter((p) => p.status === "failing").length;
  return failing ? `${failing} of ${project.pages.length} failing` : `All ${project.pages.length} passing`;
}

function countPages(slug: string) {
  if (slug === "all") return overview.byStatus;
  const project = projects.find((p) => p.slug === slug)!;
  return {
    good: project.pages.filter((p) => p.status === "passing").length,
    needsWork: project.pages.filter((p) => p.status === "needs-work").length,
    poor: project.pages.filter((p) => p.status === "failing").length,
  };
}

export function PagesByStatus() {
  const [site, setSite] = useState("all");
  const counts = countPages(site);
  const total = counts.good + counts.needsWork + counts.poor;
  const rows = [
    { label: "Good", value: counts.good, color: "bg-blue" },
    { label: "Needs work", value: counts.needsWork, color: "bg-slate" },
    { label: "Poor", value: counts.poor, color: "bg-ink" },
  ];
  const attention = overview.attention.filter((a) => site === "all" || a.href.includes(`/projects/${site}/`));
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Pages by status</h2>
        <label className="relative">
          <span className="sr-only">Show sites</span>
          <select
            value={site}
            onChange={(e) => setSite(e.target.value)}
            className="min-h-10 cursor-pointer appearance-none rounded-full bg-transparent py-1 pr-8 pl-3 text-sm font-semibold hover:bg-fill"
          >
            <option value="all">All sites</option>
            {projects.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2" />
        </label>
      </div>
      <p className="mt-6 text-[40px] leading-none font-bold tracking-[-0.03em]"><CountUp value={total} /></p>
      <p className="mt-2 text-sm text-muted-2">
        pages checked {site === "all" ? `across ${projects.length} sites` : `on ${projects.find((p) => p.slug === site)?.name}`}
      </p>
      <ul className="mt-4 flex flex-col gap-4">
        {rows.map((r, i) => (
          <li key={r.label}>
            <div className="flex items-baseline justify-between text-[15px]">
              <span>{r.label}</span>
              <span>
                <strong className="font-bold">{r.value}</strong>{" "}
                <span className="text-[13px] text-muted">of {total}</span>
              </span>
            </div>
            <div aria-hidden className="mt-2 h-2.5 rounded-full bg-fill-2">
              <div
                key={site}
                className={cx("motion-grow-w h-full rounded-full", r.color)}
                style={{ width: `${total ? (r.value / total) * 100 : 0}%`, "--i": i } as CSSProperties}
              />
            </div>
          </li>
        ))}
      </ul>
      <h3 className="mt-7 text-base font-semibold">Pages that need attention</h3>
      <ul className="mt-2">
        {attention.length === 0 && <li className="py-3 text-sm text-muted-2">Nothing needs attention on this site.</li>}
        {attention.map((a) => (
          <li key={a.url} className="border-t border-line first:border-t-0">
            <Link href={a.href} className="flex items-center gap-3 py-3 hover:opacity-80">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{a.url}</span>
                <span className="block text-[13px] text-muted-2">{a.note}</span>
              </span>
              <span className="font-bold tabular-nums">
                <span className="sr-only">Score </span>
                {a.score}
              </span>
              <Chip tone={a.status === "failing" ? "dark" : "grey"}>{a.label}</Chip>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function SitesCard() {
  return (
    <Card>
      <div className="flex items-start gap-4">
        <div className="flex-1 lg:flex lg:items-baseline lg:gap-2">
          <h2 className="text-base font-semibold">Your sites</h2>
          <p className="mt-1 text-sm text-muted-2 lg:mt-0">Mobile, last 28 days</p>
        </div>
        <Link href="/projects/" className={buttonClass("soft", "sm", "max-lg:hidden")}>
          View all sites
        </Link>
      </div>

      <div className="mt-5 hidden lg:block">
        <table className="w-full text-left text-[15px]">
          <thead>
            <tr className="text-[13px] text-muted">
              <th className="px-3 py-2 font-semibold">Site</th>
              <th className="px-3 py-2 font-semibold">Google speed check</th>
              <th className="px-3 py-2 font-semibold">Speed score</th>
              <th className="px-3 py-2 font-semibold">Loading</th>
              <th className="px-3 py-2 font-semibold">Last 28 days</th>
              <th className="px-3 py-2 font-semibold">Pages</th>
              <th className="px-3 py-2 font-semibold">Last release</th>
              <th className="px-3 py-2 font-semibold">Alerts</th>
              <th className="w-14 px-3 py-2">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.slug} className="group border-t border-line hover:bg-[#F7F8FB]">
                <th scope="row" className="px-3 py-4 font-bold">
                  <Link href={`/projects/${p.slug}/`} className="hover:underline">
                    {p.name}
                  </Link>
                </th>
                <td className="px-3 py-4">
                  <StatusChip status={p.status} />
                </td>
                <td className="px-3 py-4">
                  <span className="mr-2 font-bold tabular-nums">{p.metrics.score.value}</span>
                  <ScoreDelta delta={p.scoreDelta} />
                </td>
                <td className="px-3 py-4 tabular-nums">{formatMetric("lcp", p.metrics.lcp.value)}</td>
                <td className="w-[18%] px-3 py-3">
                  <Sparkline trend={p.trend} dark={p.status === "failing"} label={`Loading time for ${p.name}, last 28 days`} />
                </td>
                <td className="px-3 py-4">{pagesLine(p)}</td>
                <td className={cx("px-3 py-4", p.releases.length === 0 && "text-ink")}>{p.lastRelease}</td>
                <td className="px-3 py-4">
                  <AlertCount count={p.openAlerts} />
                </td>
                <td className="px-3 py-4">
                  <Link
                    href={`/projects/${p.slug}/`}
                    aria-label={`Open ${p.name}`}
                    tabIndex={-1}
                    className="grid size-9 place-items-center rounded-full bg-fill transition-colors group-hover:bg-ink group-hover:text-white"
                  >
                    <ChevronRight aria-hidden className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-5 flex flex-col gap-3 lg:hidden">
        {projects.map((p) => (
          <li key={p.slug}>
            <Link href={`/projects/${p.slug}/`} className="motion-lift block rounded-[20px] p-4 ring-1 ring-line ring-inset hover:bg-[#F7F8FB]">
              <span className="flex items-center justify-between">
                <span className="text-[17px] font-bold">{p.name}</span>
                <span aria-hidden className="grid size-9 place-items-center rounded-full bg-fill">
                  <ChevronRight className="size-4" />
                </span>
              </span>
              <dl className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1.5 text-[15px]">
                <Row k="Google speed check" v={<StatusChip status={p.status} />} />
                <Row
                  k="Speed score"
                  v={
                    <span className="inline-flex items-center gap-2">
                      <strong className="tabular-nums">{p.metrics.score.value}</strong>
                      <ScoreDelta delta={p.scoreDelta} />
                    </span>
                  }
                />
                <Row k="Loading" v={formatMetric("lcp", p.metrics.lcp.value)} />
                <Row
                  k="Last 28 days"
                  v={
                    <Sparkline
                      trend={p.trend}
                      dark={p.status === "failing"}
                      className="ml-auto h-8 w-32"
                      label={`Loading time for ${p.name}, last 28 days`}
                    />
                  }
                />
                <Row k="Pages" v={pagesLine(p)} />
                <Row k="Last release" v={p.lastRelease} />
                <Row k="Alerts" v={<AlertCount count={p.openAlerts} />} />
              </dl>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/projects/" className={buttonClass("soft", "md", "mt-3 w-full lg:hidden")}>
        View all sites
      </Link>
    </Card>
  );
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <>
      <dt className="text-muted">{k}</dt>
      <dd className="flex justify-end text-right">{v}</dd>
    </>
  );
}

function AlertCount({ count }: { count: number }) {
  if (!count) return <span className="text-[13px] text-muted">None</span>;
  return (
    <span className="grid size-6 place-items-center rounded-full bg-ink text-xs font-bold text-white">
      {count}
      <span className="sr-only"> open alert{count > 1 ? "s" : ""}</span>
    </span>
  );
}
