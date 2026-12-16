"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { Page, Project } from "@/lib/data";
import { formatMetric, type PageStatus, type Rating } from "@/lib/metrics";
import { sinceLastRelease } from "@/lib/releases";
import { Field, FilterPills } from "./controls";
import { StatCard } from "./project";
import { useToast } from "./toast";
import { buttonClass, Card, CardTitle, Chip, cx, RatingChip } from "./ui";

const AS_RATING: Record<PageStatus, Rating> = { failing: "poor", "needs-work": "needs-work", passing: "good" };
const PLAN_PAGES = 25;

type Row = { page: Page; since: ReturnType<typeof sinceLastRelease> } | { adding: string; path: string };

function names(pages: Page[]) {
  return pages.map((p) => p.name).join(", ") || "None";
}

export function PagesScreen({ project }: { project: Project }) {
  const toast = useToast();
  const [filter, setFilter] = useState<"all" | "failing" | "passing">("all");
  const [added, setAdded] = useState<{ name: string; path: string }[]>([]);
  const [formOpen, setFormOpen] = useState(false);

  // "Add page" buttons link to #add-page: open the form and bring it into view.
  useEffect(() => {
    const open = () => {
      if (window.location.hash !== "#add-page") return;
      setFormOpen(true);
      requestAnimationFrame(() => document.getElementById("add-page")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  const pages = project.pages;
  const passing = pages.filter((p) => p.status === "passing");
  const needs = pages.filter((p) => p.status === "needs-work");
  const poor = pages.filter((p) => p.status === "failing");
  const watched = pages.length + added.length;
  const pct = (n: number) => (n / Math.max(1, pages.length)) * 100;

  const rows: Row[] = [
    ...added.map((a) => ({ adding: a.name, path: a.path })),
    ...pages
      .filter((p) => filter === "all" || (filter === "failing" ? p.status !== "passing" : p.status === "passing"))
      .map((page) => ({ page, since: sinceLastRelease(project, page) })),
  ];
  const base = `/projects/${project.slug}/pages`;

  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const raw = String(data.get("url") || "").trim();
    const path = raw.replace(/^https?:\/\/[^/]+/, "") || "/";
    const name = String(data.get("name") || "").trim() || path.split("/").filter(Boolean).pop()?.replace(/-/g, " ") || "New page";
    const nice = name.charAt(0).toUpperCase() + name.slice(1);
    setAdded((a) => [{ name: nice, path: path.startsWith("/") ? path : `/${path}` }, ...a]);
    setFormOpen(false);
    history.replaceState(null, "", window.location.pathname);
    toast.show({
      title: `Checking ${nice}`,
      detail: "From Frankfurt, on a 4G connection",
      progressMs: 3600,
      doneTitle: `${nice} added`,
      doneDetail: "Its first result is ready. We'll check it every Monday from now on.",
    });
  }

  return (
    <>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">
        <StatCard
          title="Pages watched"
          tag={`of ${PLAN_PAGES} on your plan`}
          value={String(watched)}
          chip={{ tone: "grey", label: "Weekly" }}
          note="One per template"
          segments={[{ pct: (watched / PLAN_PAGES) * 100, color: "bg-blue" }]}
        />
        <StatCard
          title="Passing"
          tag="Core Web Vitals"
          value={String(passing.length)}
          chip={{ tone: "blue", label: "Good" }}
          note={names(passing)}
          segments={[{ pct: pct(passing.length), color: "bg-blue" }]}
        />
        <StatCard
          title="Needs work"
          tag="close to the limit"
          value={String(needs.length)}
          chip={{ tone: "grey", label: "Needs work" }}
          note={names(needs)}
          segments={[{ pct: pct(needs.length), color: "bg-slate" }]}
        />
        <StatCard
          title="Poor"
          tag="over the limit"
          value={String(poor.length)}
          chip={{ tone: "dark", label: "Poor" }}
          note={poor.length ? `${names(poor)}${project.focusRelease ? `, since ${project.focusRelease}` : ""}` : "None"}
          segments={[{ pct: pct(poor.length), color: "bg-ink" }]}
        />
      </div>

      {formOpen && (
        <Card id="add-page" className="mt-5 scroll-mt-6 lg:px-6">
          <CardTitle sub="Add one page per template, such as a product page. We check it right away and then every Monday.">
            Add a page
          </CardTitle>
          <form onSubmit={add} className="mt-4 grid gap-x-4 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
            <Field label="Address" name="url" required defaultValue={`${project.name}/cart`} />
            <Field label="Name (optional)" name="name" placeholder="Cart" className="max-sm:mt-4 sm:mt-0" />
            <div className="mt-5 flex gap-2.5 sm:mt-0">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  history.replaceState(null, "", window.location.pathname);
                }}
                className={buttonClass("soft", "md", "flex-1")}
              >
                Cancel
              </button>
              <button type="submit" className={buttonClass("dark", "md", "flex-1")}>
                Add and check
              </button>
            </div>
          </form>
        </Card>
      )}

      <Card className="mt-5 lg:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1">
            <CardTitle sub="Mobile, last check today at 06:00">Watched pages</CardTitle>
          </div>
          <FilterPills
            label="Show pages"
            value={filter}
            onChange={setFilter}
            options={[
              { id: "all", label: `All (${pages.length})` },
              { id: "failing", label: `Not passing (${pages.length - passing.length})` },
              { id: "passing", label: `Passing (${passing.length})` },
            ]}
          />
        </div>

        <table className="mt-5 w-full text-left text-[15px] max-lg:hidden">
          <thead className="text-[13px] text-muted">
            <tr className="border-b border-line">
              {["Page", "Status", "Loading (LCP)", "Responsiveness (INP)", "Stability (CLS)", "Score", "Since last release"].map((h) => (
                <th key={h} className="px-3 pb-2 font-medium">
                  {h}
                </th>
              ))}
              <th className="pb-2">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) =>
              "adding" in r ? (
                <tr key={r.path} className="border-b border-line">
                  <th scope="row" className="px-3 py-3 font-semibold">
                    {r.adding}
                    <span className="block text-[13px] font-normal text-muted">{r.path}</span>
                  </th>
                  <td className="px-3 py-3" colSpan={7}>
                    <Chip tone="grey" dot={false}>
                      <Loader2 aria-hidden className="size-3 animate-spin" />
                      First check running
                    </Chip>
                  </td>
                </tr>
              ) : (
                <tr key={r.page.slug} className="border-b border-line last:border-0 hover:bg-[#F7F8FB]">
                  <th scope="row" className="px-3 py-3 font-semibold">
                    <Link href={`${base}/${r.page.slug}/`} className="hover:underline">
                      {r.page.name}
                    </Link>
                    <span className="block text-[13px] font-normal text-muted">{r.page.path}</span>
                  </th>
                  <td className="px-3 py-3">
                    <RatingChip rating={AS_RATING[r.page.status]} />
                  </td>
                  <td className="px-3 py-3 font-semibold tabular-nums">{formatMetric("lcp", r.page.lcp)}</td>
                  <td className="px-3 py-3 tabular-nums">{formatMetric("inp", r.page.inp)}</td>
                  <td className="px-3 py-3 tabular-nums">{formatMetric("cls", r.page.cls)}</td>
                  <td className="px-3 py-3 tabular-nums">{r.page.result.scores.performance}</td>
                  <td className={cx("px-3 py-3", since(r.since.tone))}>{r.since.text}</td>
                  <td className="py-3 pl-3 text-right">
                    <Link href={`${base}/${r.page.slug}/`} className={buttonClass("soft", "sm", "2xl:min-w-40")}>
                      Open<span className="sr-only"> {r.page.name}</span>
                    </Link>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>

        <ul className="mt-4 flex flex-col gap-2.5 lg:hidden">
          {rows.map((r) =>
            "adding" in r ? (
              <li key={r.path} className="rounded-3xl p-4 ring-1 ring-line ring-inset">
                <p className="text-[17px] font-semibold">{r.adding}</p>
                <p className="text-sm text-muted">{r.path}</p>
                <Chip tone="grey" dot={false} className="mt-3">
                  <Loader2 aria-hidden className="size-3 animate-spin" />
                  First check running
                </Chip>
              </li>
            ) : (
              <li key={r.page.slug} className="rounded-3xl p-4 ring-1 ring-line ring-inset">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[17px] font-semibold">{r.page.name}</p>
                    <p className="text-sm text-muted">{r.page.path}</p>
                  </div>
                  <RatingChip rating={AS_RATING[r.page.status]} />
                </div>
                <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 text-[15px]">
                  <dt className="text-muted">Loading (LCP)</dt>
                  <dd className="text-right font-semibold">{formatMetric("lcp", r.page.lcp)}</dd>
                  <dt className="text-muted">Responsiveness (INP)</dt>
                  <dd className="text-right">{formatMetric("inp", r.page.inp)}</dd>
                  <dt className="text-muted">Stability (CLS)</dt>
                  <dd className="text-right">{formatMetric("cls", r.page.cls)}</dd>
                  <dt className="text-muted">Score</dt>
                  <dd className="text-right">{r.page.result.scores.performance}</dd>
                  <dt className="text-muted">Since last release</dt>
                  <dd className={cx("text-right", since(r.since.tone))}>{r.since.text}</dd>
                </dl>
                <Link href={`${base}/${r.page.slug}/`} className={buttonClass("soft", "md", "mt-4 w-full")}>
                  Open<span className="sr-only"> {r.page.name}</span>
                </Link>
              </li>
            ),
          )}
        </ul>
      </Card>

      {/* Page-level button at the bottom on mobile (locked mobile rule). */}
      <div className="mt-16 lg:hidden">
        <a href="#add-page" className={buttonClass("white", "md", "w-full")}>
          Add page
        </a>
      </div>
    </>
  );
}

function since(tone: "worse" | "better" | "steady") {
  return tone === "worse" ? "font-semibold" : tone === "better" ? "font-medium text-blue" : "text-muted";
}
