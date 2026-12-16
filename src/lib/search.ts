import { openAlerts } from "./alerts";
import { getPage, projects } from "./data";
import type { PageStatus } from "./metrics";
import { releaseHref } from "./releases";

export type SearchKind = "pages" | "scans" | "releases" | "alerts";

export type SearchItem = {
  kind: SearchKind;
  site: string;
  /** The line that is searched and highlighted. */
  label: string;
  sub: string;
  href: string;
  status?: PageStatus;
  /** Extra words that match without being shown. */
  also?: string;
};

const LCP = (s: number) => `${s.toFixed(1)} s`;

export const SEARCH_INDEX: SearchItem[] = [
  ...projects.flatMap((p) =>
    p.pages.map<SearchItem>((page) => ({
      kind: "pages",
      site: p.slug,
      label: `${p.name}${page.path === "/" ? "/" : page.path}`,
      sub: page.status === "passing" ? "All checks pass" : page.status === "failing" ? `Main content loads in ${LCP(page.lcp)}` : page.fixFirst,
      href: `/projects/${p.slug}/pages/${page.slug}/`,
      status: page.status,
      also: page.name,
    })),
  ),
  ...projects.flatMap((p) => {
    const page = getPage(p, p.trendPage);
    return p.scans.slice(0, 2).map<SearchItem>((scan) => ({
      kind: "scans",
      site: p.slug,
      label: `${page?.name ?? "Site"} scan, ${scan.title.replace("Today,", "today")}`,
      sub: `${p.name}, ${scan.detail.toLowerCase()}, score ${scan.score}`,
      href: `/projects/${p.slug}/`,
    }));
  }),
  ...projects.flatMap((p) =>
    p.releases.map<SearchItem>((r) => ({
      kind: "releases",
      site: p.slug,
      label: `${r.name}, ${r.title ?? "release"}`,
      sub: `${p.name}, ${new Date(r.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}`,
      href: releaseHref(p, r.name),
      also: r.biggestChange,
    })),
  ),
  ...openAlerts.map<SearchItem>((a) => ({
    kind: "alerts",
    site: "acme-shop",
    label: a.title,
    sub: a.where,
    href: "/alerts/",
    also: a.detail,
  })),
];

export function search(q: string): SearchItem[] {
  const words = q.toLowerCase().trim();
  if (!words) return [];
  return SEARCH_INDEX.filter((item) => `${item.label} ${item.sub} ${item.also ?? ""}`.toLowerCase().includes(words));
}
