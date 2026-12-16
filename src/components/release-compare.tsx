"use client";

import { ChevronDown, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { formatMetric, rate, THRESHOLDS, type Rating } from "@/lib/metrics";
import type { Comparison, PageComparison, Snapshot } from "@/lib/releases";
import { Frame } from "./filmstrip";
import { Button, buttonClass, Card, Chip, cx, RatingChip } from "./ui";
import { CountUp } from "./count-up";

type Row = {
  label: string;
  before: string;
  after: string;
  change: string;
  ratings?: [Rating, Rating];
  worse: boolean;
};

function rows(p: PageComparison, lcpRating?: Rating): Row[] {
  const { before: b, after: a } = p;
  const diff = (n: number, unit: string, d = 1) => {
    const r = Math.round(Math.abs(n) * 10 ** d) / 10 ** d;
    if (r === 0) return "No change";
    return `${d ? r.toFixed(d) : r}${unit} ${n > 0 ? "slower" : "faster"}`;
  };
  const clsDiff = a.cls - b.cls;
  const scoreDiff = a.score - b.score;
  const sizeDiff = Math.round((a.sizeMb - b.sizeMb) * 10) / 10;
  const reqDiff = a.requests - b.requests;
  return [
    {
      label: "Loading (LCP)",
      before: formatMetric("lcp", b.lcp),
      after: formatMetric("lcp", a.lcp),
      change: diff(a.lcp - b.lcp, " s"),
      ratings: [rate("lcp", b.lcp), lcpRating ?? rate("lcp", a.lcp)],
      worse: a.lcp > b.lcp,
    },
    {
      label: "Responsiveness (INP)",
      before: formatMetric("inp", b.inp),
      after: formatMetric("inp", a.inp),
      change: diff(a.inp - b.inp, " ms", 0),
      ratings: [rate("inp", b.inp), rate("inp", a.inp)],
      worse: a.inp > b.inp,
    },
    {
      label: "Stability (CLS)",
      before: formatMetric("cls", b.cls),
      after: formatMetric("cls", a.cls),
      change: Math.abs(clsDiff) < 0.005 ? "No change" : clsDiff < 0 ? `${Math.abs(clsDiff).toFixed(2)} steadier` : `${clsDiff.toFixed(2)} less steady`,
      ratings: [rate("cls", b.cls), rate("cls", a.cls)],
      worse: clsDiff > 0.005,
    },
    {
      label: "Performance score",
      before: String(b.score),
      after: String(a.score),
      change: scoreDiff === 0 ? "No change" : `${Math.abs(scoreDiff)} ${scoreDiff < 0 ? "lower" : "higher"}`,
      worse: scoreDiff < 0,
    },
    {
      label: "Page size",
      before: `${b.sizeMb.toFixed(1)} MB, ${b.requests} requests`,
      after: `${a.sizeMb.toFixed(1)} MB, ${a.requests} requests`,
      change:
        sizeDiff === 0 && reqDiff === 0
          ? "No change"
          : `${sizeDiff >= 0 ? "+" : "−"}${Math.abs(sizeDiff).toFixed(1)} MB${reqDiff > 0 ? `, ${reqDiff} new requests` : ""}`,
      worse: sizeDiff > 0,
    },
  ];
}

function Value({ text, rating, strong }: { text: string; rating?: Rating; strong?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className={strong ? "font-semibold" : undefined}>{text}</span>
      {rating && <RatingChip rating={rating} />}
    </span>
  );
}

function BeforeAfterTable({ page, lcpRating }: { page: PageComparison; lcpRating?: Rating }) {
  const list = rows(page, lcpRating);
  return (
    <Card className="lg:px-6">
      <h2 className="text-[17px] font-semibold lg:text-base">{page.name}: before and after</h2>
      <table className="mt-4 w-full text-left text-[15px] max-lg:hidden">
        <thead className="text-[13px] text-muted">
          <tr className="border-b border-line">
            <th className="px-3 pb-2 font-medium">Measure</th>
            <th className="px-3 pb-2 font-medium">Before</th>
            <th className="px-3 pb-2 font-medium">After</th>
            <th className="px-3 pb-2 font-medium">Change</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.label} className="border-b border-line last:border-0">
              <th scope="row" className="px-3 py-3.5 font-medium text-body">
                {r.label}
              </th>
              <td className="px-3 py-3.5">
                <Value text={r.before} rating={r.ratings?.[0]} />
              </td>
              <td className="px-3 py-3.5">
                <Value text={r.after} rating={r.ratings?.[1]} strong />
              </td>
              <td className={cx("px-3 py-3.5", r.change !== "No change" && "font-semibold", r.label === "Page size" && "text-body")}>
                {r.change}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-4 flex flex-col gap-2.5 lg:hidden">
        {list.map((r) => (
          <li key={r.label} className="rounded-3xl p-4 ring-1 ring-line ring-inset">
            <h3 className="text-[17px] font-semibold text-body">{r.label}</h3>
            <dl className="mt-2.5 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-[15px]">
              <dt className="text-muted">Before</dt>
              <dd className="text-right">
                <Value text={r.before} rating={r.ratings?.[0]} />
              </dd>
              <dt className="text-muted">After</dt>
              <dd className="text-right">
                <Value text={r.after} rating={r.ratings?.[1]} strong />
              </dd>
              <dt className="text-muted">Change</dt>
              <dd className={cx("text-right", r.change !== "No change" && "font-semibold")}>{r.change}</dd>
            </dl>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function BigChange({ page, release, lcpRating }: { page: PageComparison; release: string; lcpRating?: Rating }) {
  const cls = page.metric === "cls";
  const metric = cls ? "cls" : "lcp";
  const b = page.before[metric];
  const a = page.after[metric];
  const good = THRESHOLDS[metric].good;
  const max = Math.max(a, b, good) * 1.15;
  const h = (v: number) => `${(v / max) * 100}%`;
  const d = a - b;
  const slower = d > 0.001;
  const same = Math.abs(d) < (cls ? 0.005 : 0.05);
  const rating = cls ? rate("cls", a) : (lcpRating ?? rate("lcp", a));
  const big = same ? "No change" : cls ? `${slower ? "+" : "−"}${Math.abs(d).toFixed(2)}` : `${slower ? "+" : "−"}${Math.abs(d).toFixed(1)} s`;
  const verdict = same ? "stayed the same" : cls ? (slower ? "got less steady" : "got steadier") : slower ? "got slower" : "got faster";
  const ratingText = rating === "good" ? "good" : rating === "poor" ? "poor" : "needing work";
  const sentence = cls
    ? `Layout shift is now ${a.toFixed(2)} instead of ${b.toFixed(2)}. Google rates this as ${ratingText}.`
    : `Main content now appears after ${a.toFixed(1)} s instead of ${b.toFixed(1)} s. Google rates this as ${ratingText}.`;
  const fmt = (v: number) => (cls ? v.toFixed(2) : `${v.toFixed(1)} s`);
  return (
    <section className="motion-card blue-card on-blue flex flex-col overflow-hidden rounded-3xl px-6 pt-6">
      <h2 className="text-[17px] font-semibold lg:text-base">
        {page.name} {verdict}
      </h2>
      <p className="mt-3 text-[56px] leading-none font-bold tracking-[-0.03em]"><CountUp value={big} /></p>
      <p className="mt-4 text-[15px] text-white/85 lg:text-sm">{sentence}</p>
      <div aria-hidden className="relative mt-6 h-40 lg:mt-auto lg:h-[180px]">
        <div className="absolute inset-x-0 border-t border-dashed border-white/60" style={{ bottom: h(good) }}>
          <span className="absolute -top-3 left-0 rounded-full bg-[#5a80ec] px-2 py-0.5 text-[12px] font-medium">
            Good under {fmt(good)}
          </span>
        </div>
        <div className="absolute inset-y-0 right-[12%] flex w-[66%] items-end justify-end gap-4 lg:right-[6%] lg:w-[56%]">
          <div className="motion-grow-h flex-1 overflow-hidden rounded-t-2xl bg-white/20 px-3.5 py-3 ring-1 ring-white/30" style={{ height: h(b) }}>
            <p className="text-[12px] text-white/80">Before</p>
            <p className="text-[20px] font-bold">{fmt(b)}</p>
          </div>
          <div className="motion-grow-h flex-1 overflow-hidden rounded-t-2xl bg-white px-3.5 py-3 text-ink" style={{ height: h(a), "--i": 1 } as CSSProperties}>
            <p className="text-[12px] font-medium text-blue">After {release}</p>
            <p className="text-[20px] font-bold">{fmt(a)}</p>
          </div>
        </div>
      </div>
      <p className="sr-only">
        Before: {fmt(b)}. After {release}: {fmt(a)}. Good is under {fmt(good)}.
      </p>
    </section>
  );
}

const TIMES = [0.5, 1.0, 2.1, 2.8, 3.4];

/** How much of the page has drawn at time t, for a page whose main content shows at lcp. */
function drawnAt(t: number, lcp: number) {
  if (t >= lcp) return 5;
  const share = t / lcp;
  return share < 0.3 ? 1 : share < 0.5 ? 2 : 3;
}

function SideBySide({ before, after }: { before: Snapshot; after: Snapshot }) {
  const [step, setStep] = useState(-1);
  const playing = step >= 0;
  const times = TIMES.map((t) => (t === 2.1 ? Math.min(before.lcp, after.lcp, 2.1) : t === 3.4 ? Math.max(3.4, before.lcp, after.lcp) : t));

  useEffect(() => {
    if (step < 0) return;
    const timer = setTimeout(() => setStep(step >= times.length - 1 ? -1 : step + 1), step >= times.length - 1 ? 1400 : 700);
    return () => clearTimeout(timer);
  }, [step, times.length]);

  const button = (cls: string) => (
    <Button variant="dark" size="sm" className={cls} aria-pressed={playing} onClick={() => setStep(playing ? -1 : 0)}>
      {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
      {playing ? "Stop" : "Play both together"}
    </Button>
  );

  const strip = (label: string, lcp: number) => (
    <div className="contents">
      <p className="self-center text-[15px] font-semibold lg:text-base">{label}</p>
      {times.map((t, i) => {
        const drawn = drawnAt(t, lcp);
        return (
          <div
            key={t}
            className={cx(
              "aspect-square rounded-xl bg-[#F6F7FA] transition-opacity duration-300 lg:aspect-[16/9] lg:rounded-2xl",
              drawn >= 5 ? "ring-[3px] ring-blue ring-inset" : "ring-1 ring-line ring-inset",
              playing && i > step && "opacity-35",
            )}
          >
            <Frame drawn={drawn} compact />
          </div>
        );
      })}
    </div>
  );

  return (
    <Card className="lg:px-6">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h2 className="text-[17px] font-semibold lg:text-base">Side by side</h2>
          <p className="mt-1 text-sm text-muted-2">The highlighted frame is when the main content appears.</p>
        </div>
        {button("max-lg:hidden")}
      </div>
      <p aria-live="polite" className="sr-only">
        {playing ? `${times[step].toFixed(1)} seconds` : ""}
      </p>
      <div className="mt-5 grid grid-cols-[auto_repeat(5,minmax(0,1fr))] gap-x-2 gap-y-4 lg:mt-3 lg:grid-cols-[70px_repeat(5,minmax(0,1fr))] lg:gap-x-3 lg:gap-y-3">
        {strip("Before", before.lcp)}
        {strip("After", after.lcp)}
        <span />
        {times.map((t) => (
          <p key={t} className="text-center text-[13px] text-muted lg:text-left">
            {t.toFixed(1)} s
          </p>
        ))}
      </div>
      {button("mt-6 min-h-12 w-full text-[15px] lg:hidden")}
    </Card>
  );
}

function PagePicker({ pages, current, onPick }: { pages: PageComparison[]; current: string; onPick: (slug: string) => void }) {
  const selected = pages.find((p) => p.slug === current) ?? pages[0];
  const deltaClass = (p: PageComparison, active: boolean) =>
    cx("font-semibold", active ? "text-white/85" : p.metric === "none" ? "text-blue" : "text-ink");
  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2.5 max-lg:hidden" role="tablist" aria-label="Page">
        {pages.map((p) => {
          const active = p.slug === selected.slug;
          return (
            <button
              key={p.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onPick(p.slug)}
              className={cx(
                "inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full px-[18px] text-[15px] font-medium transition-colors",
                active ? "bg-ink text-white" : "bg-white text-ink hover:bg-fill",
              )}
            >
              {p.name}
              <span className={deltaClass(p, active)}>{p.delta}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-5 lg:hidden">
        <label htmlFor="compare-page" className="text-[15px] font-medium">
          Page
        </label>
        <div className="relative mt-2">
          <div aria-hidden className="flex min-h-14 items-center gap-2.5 rounded-2xl bg-white px-4 text-[17px] font-medium ring-1 ring-line ring-inset">
            {selected.name}
            <Chip tone={selected.metric === "none" ? "grey" : "dark"} dot={false}>
              {selected.delta}
            </Chip>
            <ChevronDown className="ml-auto size-5 text-muted" />
          </div>
          <select
            id="compare-page"
            value={selected.slug}
            onChange={(e) => onPick(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {pages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}, {p.delta}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}

function AddedList({ items, issueBase }: { items: Comparison["added"]; issueBase: string }) {
  return (
    <Card className="lg:px-6 lg:py-7">
      <h2 className="text-[17px] font-semibold lg:text-base">What this release added</h2>
      <ul className="mt-4">
        {items.map((item) => (
          <li key={item.name} className="flex items-center gap-4 border-t border-line py-4 first:border-t-0">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[15px] font-semibold [overflow-wrap:anywhere]">{item.name}</p>
              <p className="mt-0.5 text-sm text-muted">{item.note}</p>
            </div>
            {item.issue ? (
              <Link href={`${issueBase}${item.issue.page}/issues/${item.issue.number}/`} className={buttonClass("blue", "sm", "min-h-9 lg:min-w-40")}>
                {item.effect}
              </Link>
            ) : (
              <Chip tone="grey" dot={false}>
                {item.effect}
              </Chip>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function ReleaseCompare({
  comparison,
  projectSlug,
  lcpRatings,
}: {
  comparison: Comparison;
  projectSlug: string;
  /** LCP labels from the locked design, where they differ from the plain thresholds. */
  lcpRatings: Record<string, Rating | undefined>;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const { pages } = comparison;
  const fromUrl = params.get("page");
  const [current, setCurrent] = useState(pages.some((p) => p.slug === fromUrl) ? fromUrl! : pages[0].slug);
  const page = pages.find((p) => p.slug === current) ?? pages[0];
  const isLatest = page.slug === pages[0].slug;
  const lcpRating = isLatest || comparison.release.effect === "slower" ? lcpRatings[page.slug] : undefined;

  const pick = (slug: string) => {
    setCurrent(slug);
    router.replace(`?page=${slug}`, { scroll: false });
  };

  return (
    <>
      <PagePicker pages={pages} current={page.slug} onPick={pick} />
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <BeforeAfterTable key={`t-${page.slug}`} page={page} lcpRating={lcpRating} />
        <BigChange key={`b-${page.slug}`} page={page} release={comparison.release.name} lcpRating={lcpRating} />
      </div>
      <div className="mt-5 flex flex-col gap-5">
        <SideBySide key={page.slug} before={page.before} after={page.after} />
        <AddedList items={comparison.added} issueBase={`/projects/${projectSlug}/pages/`} />
      </div>
    </>
  );
}

