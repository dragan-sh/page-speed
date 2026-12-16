"use client";

import { Loader2, Share2 } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties, type FormEvent } from "react";
import type { Project } from "@/lib/data";
import { insightsFor, type Competitor } from "@/lib/insights";
import { formatMetric, rate } from "@/lib/metrics";
import { Field } from "./controls";
import { LoadingRace } from "./filmstrip";
import { useToast } from "./toast";
import { Button, buttonClass, Card, CardTitle, Chip, cx, StatusChip } from "./ui";

const ORDINAL = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

function passes(c: Competitor) {
  return rate("lcp", c.lcp) === "good" && rate("inp", c.inp) === "good" && rate("cls", c.cls) === "good";
}

export function Competitors({ project }: { project: Project }) {
  const toast = useToast();
  const data = insightsFor(project);
  const [list, setList] = useState<(Competitor & { testing?: boolean })[]>(data.competitors);
  const ranked = list.filter((c) => !c.testing).sort((a, b) => a.lcp - b.lcp);
  const testing = list.filter((c) => c.testing);
  const youAt = ranked.findIndex((c) => c.you);
  const you = ranked[youAt];
  const leader = ranked[0];
  const ahead = ranked[youAt - 1];
  const fixHref = project.slug === "acme-shop" ? "/projects/acme-shop/pages/checkout/issues/1/" : `/projects/${project.slug}/pages/`;

  const headline = `You rank ${ORDINAL[youAt]} of ${ranked.length} on mobile`;
  const sub = leader.you
    ? `You show your main content first, ${(ranked[1].lcp - you.lcp).toFixed(1)} s ahead of ${ranked[1].site}.`
    : `${leader.site.replace(/\.(com|de|io|net)$/, "").replace(/^./, (c) => c.toUpperCase())} shows its main content ${(you.lcp - leader.lcp).toFixed(1)} s sooner than you.${
        ahead && project.slug === "acme-shop" ? ` Fixing the payment script would move you to ${ORDINAL[youAt - 1]}.` : ""
      }`;

  // Podium: best in the middle, then alternate either side.
  const podium = [...ranked.slice(0, 4)];
  const order = podium.length >= 3 ? [podium[1], podium[0], ...podium.slice(2)] : podium;
  const max = Math.max(...ranked.map((c) => c.lcp));

  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = String(new FormData(e.currentTarget).get("url") || "").trim();
    const site = raw.replace(/^https?:\/\//, "").split("/")[0] || "competitor.com";
    if (list.some((c) => c.site === site)) return;
    setList((l) => [...l, { site, lcp: 0, inp: 0, cls: 0, trend: "Steady", testing: true }]);
    e.currentTarget.reset();
    toast.show({
      title: `Testing ${site}`,
      detail: "From Frankfurt, on a 4G connection",
      progressMs: 3200,
      doneTitle: `${site} added`,
      doneDetail: "We'll test it every week alongside your pages.",
    });
    setTimeout(() => {
      const seed = [...site].reduce((a, c) => a + c.charCodeAt(0), 0);
      const lcp = Math.round((1.8 + (seed % 22) / 10) * 10) / 10;
      setList((l) =>
        l.map((c) =>
          c.site === site ? { site, lcp, inp: 100 + (seed % 15) * 10, cls: ((seed % 15) + 1) / 100, trend: "Steady" } : c,
        ),
      );
    }, 3300);
  }

  return (
    <>
      <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <section className="motion-card blue-card on-blue flex flex-col gap-6 overflow-hidden rounded-3xl px-6 pt-6 lg:flex-row lg:items-end xl:min-h-[296px]">
          <div className="pb-2 lg:flex-1 lg:self-center lg:pb-6">
            <h2 className="text-[28px] leading-tight font-semibold sm:text-[30px]">{headline}</h2>
            <p className="mt-2 text-[15px] text-white/85">{sub}</p>
            {!leader.you && (
              <Link href={fixHref} className={buttonClass("white", "md", "mt-5 min-w-40 max-sm:w-full")}>
                See the fix
              </Link>
            )}
          </div>
          <ol aria-label="Podium" className="flex h-48 items-end justify-center gap-2.5 lg:w-[400px]">
            {order.map((c) => {
              const place = ranked.indexOf(c) + 1;
              const height = Math.round(48 + (1 - (c.lcp - leader.lcp) / Math.max(0.1, max - leader.lcp + 0.6)) * 92);
              return (
                <li key={c.site} className="flex w-[22%] flex-col items-center text-center">
                  <span className={cx("text-[11px] text-white/80", c.you && "font-semibold text-white")}>{c.you ? "You" : c.site}</span>
                  <span className="mb-2 text-[15px] font-semibold">{c.lcp.toFixed(1)} s</span>
                  <span
                    className={cx(
                      "motion-grow-h grid w-full place-items-start justify-center rounded-t-2xl pt-3 text-[22px] font-bold",
                      c.you ? "bg-white text-blue" : "bg-white/15 ring-1 ring-white/30",
                    )}
                    style={{ height, "--i": place } as CSSProperties}
                  >
                    {place}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        <Card id="add-competitor" className="scroll-mt-6 lg:px-6">
          <h2 className="text-base font-semibold">Add a competitor</h2>
          <form onSubmit={add} className="mt-4">
            <Field label="Competitor's page" name="url" placeholder="competitor.com/checkout" required />
            <p className="mt-2 text-[13px] text-muted">Match your checkout or product page for a fair race.</p>
            <button type="submit" className={buttonClass("blue", "sm", "mt-4 max-sm:min-h-12 max-sm:w-full")}>
              Add and test weekly
            </button>
          </form>
          <p className="mt-4 text-[13px] text-muted">
            Uses 1 scan a week. Google&apos;s real-user data for competitors is free and updates monthly.
          </p>
        </Card>
      </div>

      <Card className="mt-5 lg:px-6">
        <CardTitle sub="Google data, mobile, last 28 days">Ranking</CardTitle>
        <table className="mt-4 w-full text-left text-[15px] max-lg:hidden">
          <thead className="text-[13px] text-muted">
            <tr className="border-b border-line">
              {["Site", "Status", "Loading (LCP)", "Responsiveness (INP)", "Stability (CLS)", "Last 3 months"].map((h) => (
                <th key={h} className="px-3 pb-2 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ranked.map((c, i) => (
              <tr key={c.site} className={cx("border-b border-line last:border-0", c.you && "bg-blue-soft/60")}>
                <th scope="row" className="px-3 py-3 font-normal">
                  <span className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-fill text-sm font-semibold">{i + 1}</span>
                    {c.site}
                    {c.you && " (you)"}
                  </span>
                </th>
                <td className="px-3 py-3">
                  <StatusChip status={passes(c) ? "passing" : "failing"} />
                </td>
                <td className="px-3 py-3 font-semibold tabular-nums">{formatMetric("lcp", c.lcp)}</td>
                <td className="px-3 py-3 tabular-nums">{formatMetric("inp", c.inp)}</td>
                <td className="px-3 py-3 tabular-nums">{formatMetric("cls", c.cls)}</td>
                <td className={cx("px-3 py-3", c.trend === "Improving" && "font-medium text-blue", c.trend === "Slipping" && "font-semibold", c.trend === "Steady" && "text-muted")}>
                  {c.trend}
                </td>
              </tr>
            ))}
            {testing.map((c) => (
              <tr key={c.site}>
                <th scope="row" className="px-3 py-3 font-normal">
                  <span className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-fill text-sm">–</span>
                    {c.site}
                  </span>
                </th>
                <td colSpan={5} className="px-3 py-3">
                  <Chip tone="grey" dot={false}>
                    <Loader2 aria-hidden className="size-3 animate-spin" />
                    First test running
                  </Chip>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <ol className="mt-4 flex flex-col gap-2.5 lg:hidden">
          {[...ranked, ...testing].map((c) => (
            <li key={c.site} className={cx("rounded-3xl p-4 ring-1 ring-line ring-inset", c.you && "bg-blue-soft/60")}>
              <div className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-full bg-fill text-sm font-semibold">
                  {c.testing ? "–" : ranked.indexOf(c) + 1}
                </span>
                <p className="flex-1 font-semibold">
                  {c.site}
                  {c.you && " (you)"}
                </p>
                {c.testing ? (
                  <Chip tone="grey" dot={false}>
                    <Loader2 aria-hidden className="size-3 animate-spin" />
                    Testing
                  </Chip>
                ) : (
                  <StatusChip status={passes(c) ? "passing" : "failing"} />
                )}
              </div>
              {!c.testing && (
                <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 text-[15px]">
                  <dt className="text-muted">Loading (LCP)</dt>
                  <dd className="text-right font-semibold">{formatMetric("lcp", c.lcp)}</dd>
                  <dt className="text-muted">Responsiveness (INP)</dt>
                  <dd className="text-right">{formatMetric("inp", c.inp)}</dd>
                  <dt className="text-muted">Stability (CLS)</dt>
                  <dd className="text-right">{formatMetric("cls", c.cls)}</dd>
                  <dt className="text-muted">Last 3 months</dt>
                  <dd className="text-right">{c.trend}</dd>
                </dl>
              )}
            </li>
          ))}
        </ol>
      </Card>

      <div className="mt-5">
        <LoadingRace
          title={`Loading race: ${data.racePage} on a phone`}
          sub="The outlined frame is when the main content appears."
          playLabel="Play side by side"
          outline="first"
          times={[1, 2, 3, 4]}
          rows={ranked.map((c) => ({ label: c.site, lcp: c.lcp, you: c.you }))}
          extraAction={
            <Button
              variant="soft"
              size="sm"
              onClick={() =>
                toast.show({
                  title: "Making the video",
                  progressMs: 2000,
                  doneTitle: "Video link copied",
                  doneDetail: "In the full product this is a shareable clip of the race.",
                })
              }
            >
              <Share2 aria-hidden className="size-4" />
              Share as video
            </Button>
          }
        />
      </div>
    </>
  );
}
