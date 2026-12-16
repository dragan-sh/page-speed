"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Project } from "@/lib/data";
import { insightsFor, type Tag } from "@/lib/insights";
import { FilterPills, Toggle } from "./controls";
import { StatCard } from "./project";
import { buttonClass, Card, Chip, cx } from "./ui";

type Group = "all" | "analytics" | "support" | "payments" | "legal";

const GROUP_OF: Record<Tag["type"], Group> = {
  Analytics: "analytics",
  Ads: "analytics",
  Support: "support",
  Payments: "payments",
  Legal: "legal",
};

function seconds(s: number) {
  return s === 0 ? "0 s" : s < 0.1 ? `${s.toFixed(2)} s` : `${s.toFixed(1)} s`;
}

export function Tags({ project }: { project: Project }) {
  const { tags } = insightsFor(project);
  const [group, setGroup] = useState<Group>("all");
  const [alertNew, setAlertNew] = useState(true);
  const [alertSlow, setAlertSlow] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const total = tags.reduce((a, t) => a + t.seconds, 0);
  const kb = tags.reduce((a, t) => a + t.kb, 0);
  const newTags = tags.filter((t) => t.isNew);
  const maxS = Math.max(...tags.map((t) => t.seconds), 0.1);
  const filtered = tags.filter((t) => group === "all" || GROUP_OF[t.type] === group);
  const shown = showAll ? filtered : filtered.slice(0, 6);
  const count = (g: Group) => tags.filter((t) => GROUP_OF[t.type] === g).length;
  const options = (
    [
      ["all", "All"],
      ["analytics", "Analytics and ads"],
      ["support", "Support"],
      ["payments", "Payments"],
      ["legal", "Legal"],
    ] as const
  )
    .map(([id, label]) => ({ id, label: `${label} (${id === "all" ? tags.length : count(id)})` }))
    .filter((o) => o.id === "all" || count(o.id) > 0);
  const share = Math.round((kb / (kb + 1060)) * 100);

  return (
    <>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
        <StatCard
          title="Time tags add to loading"
          tag="mobile, slowest page"
          value={seconds(total)}
          chip={total > 1 ? { tone: "dark", label: "Poor" } : { tone: "blue", label: "Good" }}
          note={total > 1.25 ? "Over half of your 2.5 s budget" : "Well inside your 2.5 s budget"}
          segments={[{ pct: (total / 2.5) * 60, color: total > 1 ? "bg-ink" : "bg-blue" }]}
        />
        <StatCard
          title="Share of page weight"
          tag={`${kb} KB from ${tags.length} tags`}
          value={`${share}%`}
          chip={{ tone: "grey", label: "Weight" }}
          note={share > 30 ? "More than your own images" : "Less than your own images"}
          segments={[{ pct: share, color: "bg-blue" }]}
        />
        <StatCard
          title="New this month"
          tag={newTags.length ? `added in ${project.focusRelease ?? "the last release"}` : "since 1 December"}
          value={`${newTags.length} ${newTags.length === 1 ? "tag" : "tags"}`}
          chip={newTags.length ? { tone: "blue", label: "New" } : { tone: "grey", label: "None" }}
          note={newTags.map((t) => t.name).join(", ") || "No new tags"}
          segments={newTags.length ? [{ pct: 100, color: "bg-blue" }] : []}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <Card className="lg:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="text-base font-semibold">Tags on your pages</h2>
            <FilterPills label="Show tags" value={group} onChange={setGroup} options={options} />
          </div>
          <table className="mt-5 w-full text-left text-[15px] max-lg:hidden">
            <thead className="text-[13px] text-muted">
              <tr className="border-b border-line">
                {["Tag", "Type", "Adds to loading", "Size", "Owner", "Suggestion"].map((h) => (
                  <th key={h} className="px-3 pb-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody key={group}>
              {shown.map((t, i) => (
                <tr key={t.name} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-3 font-medium text-body">
                    {t.name}{" "}
                    {t.isNew && (
                      <Chip tone="blue" className="ml-1">
                        New
                      </Chip>
                    )}
                  </th>
                  <td className="px-3 py-3">{t.type}</td>
                  <td className="px-3 py-3">
                    <span className="flex items-center gap-2.5">
                      <span aria-hidden className="h-2 w-28 shrink-0 rounded-full bg-fill-2">
                        <span
                          className={cx("motion-grow-w block h-2 rounded-full", i === 0 && t.seconds > 0.5 ? "bg-ink" : t.seconds >= 0.2 ? "bg-slate" : "bg-blue")}
                          style={{ width: `${Math.max(4, (t.seconds / maxS) * 100)}%`, "--i": i } as CSSProperties}
                        />
                      </span>
                      <span className="font-semibold tabular-nums">{seconds(t.seconds)}</span>
                    </span>
                  </td>
                  <td className="px-3 py-3 tabular-nums">{t.kb} KB</td>
                  <td className="px-3 py-3">{t.owner}</td>
                  <td className="px-3 py-3">{t.suggestion}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="mt-4 flex flex-col gap-2.5 lg:hidden">
            {shown.map((t) => (
              <li key={t.name} className="rounded-3xl p-4 ring-1 ring-line ring-inset">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">
                    {t.name}{" "}
                    {t.isNew && (
                      <Chip tone="blue" className="ml-1">
                        New
                      </Chip>
                    )}
                  </p>
                  <span className="font-semibold tabular-nums">{seconds(t.seconds)}</span>
                </div>
                <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 text-[15px]">
                  <dt className="text-muted">Type</dt>
                  <dd className="text-right">{t.type}</dd>
                  <dt className="text-muted">Size</dt>
                  <dd className="text-right">{t.kb} KB</dd>
                  <dt className="text-muted">Owner</dt>
                  <dd className="text-right">{t.owner}</dd>
                  <dt className="text-muted">Suggestion</dt>
                  <dd className="text-right">{t.suggestion}</dd>
                </dl>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-muted">
            Showing {shown.length} of {filtered.length}, sorted by time added to loading.{" "}
            {filtered.length > 6 && (
              <button type="button" onClick={() => setShowAll(!showAll)} className="cursor-pointer font-medium text-blue hover:underline">
                {showAll ? "Show fewer" : "Show all"}
              </button>
            )}
          </p>
        </Card>

        <Card className="lg:px-6">
          <h2 className="text-base font-semibold">Tag alerts</h2>
          <ul className="mt-3">
            <li className="border-b border-line py-3">
              <Toggle checked={alertNew} onChange={setAlertNew} label="Alert me when a new tag appears on any page" />
            </li>
            <li className="py-3">
              <Toggle checked={alertSlow} onChange={setAlertSlow} label="Alert when tags add more than 1.0 s" />
            </li>
          </ul>
          <Link href={`/projects/${project.slug}/budgets/`} className={buttonClass("dark", "sm", "mt-4 min-w-40 max-sm:min-h-12 max-sm:w-full")}>
            Edit budgets
          </Link>
        </Card>
      </div>
    </>
  );
}
