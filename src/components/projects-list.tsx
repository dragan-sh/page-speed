"use client";

import { ChevronDown, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { projects, type Project } from "@/lib/data";
import type { PageStatus } from "@/lib/metrics";
import { formatMetric } from "@/lib/metrics";
import { RunCheckButton } from "./actions";
import { Sparkline } from "./sparkline";
import { buttonClass, Card, cx, StatusChip } from "./ui";
import { CountUp } from "./count-up";

type Filter = "all" | PageStatus;
type Sort = "urgent" | "name" | "score";

const URGENCY: Record<PageStatus, number> = { failing: 0, "needs-work": 1, passing: 2 };

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "failing", label: "Failing" },
  { value: "needs-work", label: "Needs work" },
  { value: "passing", label: "Passing" },
];

function count(filter: Filter) {
  return filter === "all" ? projects.length : projects.filter((p) => p.status === filter).length;
}

export function ProjectsBrowser({ sitesLeft, sitesLimit }: { sitesLeft: number; sitesLimit: number }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("urgent");

  const shown = projects
    .filter((p) => filter === "all" || p.status === filter)
    .filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "score"
          ? b.metrics.score.value - a.metrics.score.value
          : URGENCY[a.status] - URGENCY[b.status] || a.metrics.score.value - b.metrics.score.value,
    );

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:flex lg:items-center">
        {/* Desktop: segmented filter */}
        <div role="radiogroup" aria-label="Filter by status" className="flex gap-1 rounded-full bg-white p-1.5 max-lg:hidden">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              role="radio"
              aria-checked={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cx(
                "min-h-10 cursor-pointer rounded-full px-[18px] text-[15px] whitespace-nowrap transition-colors",
                filter === f.value ? "bg-ink font-semibold text-white" : "text-ink-2 hover:bg-fill",
              )}
            >
              {f.label} {count(f.value)}
            </button>
          ))}
        </div>
        {/* Mobile: the same filter as a dropdown */}
        <SelectPill
          label="Filter by status"
          value={filter}
          onChange={(v) => setFilter(v as Filter)}
          options={FILTERS.map((f) => ({ value: f.value, label: `${f.label} ${count(f.value)}` }))}
          className="lg:hidden"
        />
        <label className="relative col-span-2 row-start-2 flex h-12 items-center gap-2.5 rounded-full bg-white px-5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-blue lg:row-start-auto lg:w-80">
          <Search aria-hidden className="size-[18px] text-muted" strokeWidth={1.75} />
          <span className="sr-only">Filter by name</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name"
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
          />
        </label>
        <SelectPill
          label="Sort"
          value={sort}
          onChange={(v) => setSort(v as Sort)}
          options={[
            { value: "urgent", label: "Sort: most urgent" },
            { value: "score", label: "Sort: best score" },
            { value: "name", label: "Sort: name" },
          ]}
          className="lg:ml-auto"
        />
      </div>

      <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:mt-10 lg:gap-5 xl:grid-cols-3">
        {shown.map((p) => (
          <li key={p.slug}>
            <ProjectCard project={p} />
          </li>
        ))}
        {shown.length === 0 && (
          <li className="col-span-full rounded-3xl bg-white p-8 text-center text-muted-2">
            No sites match. Try another name or filter.
          </li>
        )}
      </ul>

      <Card className="mt-4 flex flex-col items-start gap-4 lg:mt-5 lg:flex-row lg:items-center lg:gap-5">
        <span aria-hidden className="grid size-14 place-items-center rounded-full bg-fill">
          <Plus className="size-5" strokeWidth={1.75} />
        </span>
        <div className="flex-1">
          <h2 className="text-[17px] font-semibold lg:text-base">Add another site</h2>
          <p className="mt-1 text-sm text-body">
            You have {sitesLeft} of {sitesLimit} sites left on your plan.
            <br />
            Each new site starts with a free check.
          </p>
        </div>
        <Link href="/add-site/" className={buttonClass("dark", "md", "w-full lg:w-auto lg:min-w-40")}>
          Add site
        </Link>
      </Card>
    </>
  );
}

function SelectPill({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={cx("relative block", className)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full cursor-pointer appearance-none rounded-full bg-white pr-9 pl-4 text-[15px] lg:w-auto lg:pr-11 lg:pl-5"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 lg:right-5" />
    </label>
  );
}

function ProjectCard({ project: p }: { project: Project }) {
  const failing = p.pages.filter((x) => x.status === "failing").length;
  const metrics = [
    { label: "Loading", value: formatMetric("lcp", p.metrics.lcp.value) },
    { label: "Responsiveness", value: formatMetric("inp", p.metrics.inp.value) },
    { label: "Stability", value: formatMetric("cls", p.metrics.cls.value) },
  ];
  return (
    <Card className="motion-lift flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">
          <Link href={`/projects/${p.slug}/`} className="hover:underline">
            {p.name}
          </Link>
        </h2>
        <StatusChip status={p.status} />
      </div>
      <p className="mt-3 flex items-baseline gap-3">
        <span className="text-[40px] leading-none font-bold tracking-[-0.03em]"><CountUp value={p.metrics.score.value} /></span>
        <span className="text-[15px] text-muted-2">speed score, {p.metrics.score.change}</span>
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-2xl bg-fill px-3 py-2.5">
            <dt className="truncate text-xs text-muted-2">{m.label}</dt>
            <dd className="mt-0.5 font-semibold">{m.value}</dd>
          </div>
        ))}
      </dl>
      <Sparkline
        trend={p.trend}
        dark={p.status === "failing"}
        className="mt-6 h-12"
        label={`Loading time for ${p.name}, last 28 days`}
      />
      <div className="mt-5 flex justify-between gap-3 text-sm text-muted-2">
        <span>{failing ? `${failing} of ${p.pages.length} pages failing` : `All ${p.pages.length} pages passing`}</span>
        <span>{p.releases.length ? `Release ${p.lastRelease}` : "No releases tracked"}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:flex lg:justify-between">
        <RunCheckButton label="Run check" pages={p.pages.length} variant="soft" className="lg:min-w-40" />
        <Link href={`/projects/${p.slug}/`} className={buttonClass("dark", "md", "lg:min-w-40")}>
          Open project
        </Link>
      </div>
    </Card>
  );
}
