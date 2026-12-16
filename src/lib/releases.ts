import type { Page, Project, Release } from "./data";

export function releaseSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function releaseHref(project: Project, name: string) {
  return `/projects/${project.slug}/releases/${releaseSlug(name)}/`;
}

export function getRelease(project: Project, slug: string): Release | undefined {
  return project.releases.find((r) => releaseSlug(r.name) === slug);
}

export type Snapshot = { lcp: number; inp: number; cls: number; score: number; sizeMb: number; requests: number };

export type PageComparison = {
  slug: string;
  name: string;
  /** Short label for the page picker, such as "+1.3 s" or "no change". */
  delta: string;
  /** Which measure changed most: loading time or stability. */
  metric: "lcp" | "cls" | "none";
  before: Snapshot;
  after: Snapshot;
};

export type AddedItem = { name: string; note: string; effect: string; issue?: { page: string; number: number } };

export type Comparison = {
  release: Release;
  headline: string;
  subtitle: string;
  pages: PageComparison[];
  added: AddedItem[];
  /** The issue this release caused, for "See the fix". */
  fix?: { page: string; number: number };
};

/** Hand-written page snapshots for the showcase's main example. */
const WRITTEN: Record<string, Record<string, { before: Snapshot; after: Snapshot }>> = {
  "acme-shop/v2-14": {
    checkout: {
      before: { lcp: 2.1, inp: 170, cls: 0.04, score: 79, sizeMb: 1.4, requests: 62 },
      after: { lcp: 3.4, inp: 210, cls: 0.04, score: 58, sizeMb: 1.7, requests: 71 },
    },
    "product-page": {
      before: { lcp: 2.6, inp: 150, cls: 0.09, score: 70, sizeMb: 2.1, requests: 74 },
      after: { lcp: 3.0, inp: 160, cls: 0.09, score: 64, sizeMb: 2.2, requests: 79 },
    },
  },
};

const ADDED: Record<string, AddedItem[]> = {
  "acme-shop/v2-14": [
    { name: "payment-widget.js", note: "Third party, blocks loading", effect: "Issue #1", issue: { page: "checkout", number: 1 } },
    { name: "8 requests from pay-provider.com, 210 KB", note: "Part of the same widget", effect: "Medium effect" },
    { name: "checkout.css, 12 KB larger", note: "Small effect", effect: "Small effect" },
  ],
  "acme-shop/v2-13": [
    { name: "cdn.acme-shop.com, 640 KB smaller", note: "Product photos now served as WebP", effect: "Big effect" },
    { name: "image-loader.js, 4 KB", note: "Loads photos below the fold later", effect: "Small effect" },
  ],
  "acme-shop/black-friday-banner": [{ name: "bf-banner.webp, 48 KB", note: "Sits below the main content", effect: "Small effect" }],
  "acme-shop/v2-12": [
    { name: "brand-var.woff2 replaces 4 font files", note: "Text keeps its space while fonts load", effect: "Medium effect" },
  ],
  "acme-shop/v2-11": [{ name: "search.js, 38 KB smaller", note: "Filters load after the product grid", effect: "Small effect" }],
  "acme-blog/v1-3": [
    { name: "theme.css, 22 KB smaller", note: "Article images now have set sizes", effect: "Medium effect" },
  ],
  "acme-blog/v1-2": [{ name: "newsletter.js, 9 KB", note: "Loads after the page", effect: "Small effect" }],
};

type Change = { metric: "lcp" | "cls"; delta: number; from?: number; to?: number };

/** Reads changes such as "Checkout +1.3 s" or "Homepage stability fixed (CLS 0.21 to 0.12)". */
export function parseChanges(project: Project, text = ""): Map<string, Change> {
  const out = new Map<string, Change>();
  for (const part of text.split(",")) {
    const page = project.pages.find((p) => part.trim().toLowerCase().startsWith(p.name.toLowerCase()));
    if (!page) continue;
    const cls = part.match(/CLS ([\d.]+) to ([\d.]+)/);
    if (cls) {
      out.set(page.slug, { metric: "cls", delta: Number(cls[2]) - Number(cls[1]), from: Number(cls[1]), to: Number(cls[2]) });
      continue;
    }
    const s = part.match(/([+−-])([\d.]+) s/);
    if (s) out.set(page.slug, { metric: "lcp", delta: (s[1] === "+" ? 1 : -1) * Number(s[2]) });
  }
  return out;
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

function pageSize(page: Page) {
  const seed = [...page.slug].reduce((a, c) => a + c.charCodeAt(0), 0);
  return { sizeMb: round(1.2 + (seed % 9) / 10), requests: 48 + (seed % 30) };
}

function sign(n: number, d = 1) {
  return `${n > 0 ? "+" : "−"}${Math.abs(n).toFixed(d)}`;
}

export function compareRelease(project: Project, release: Release): Comparison {
  const slug = releaseSlug(release.name);
  const key = `${project.slug}/${slug}`;
  const written = WRITTEN[key] ?? {};
  const changes = parseChanges(project, release.biggestChange);
  // Later releases moved the numbers again, so walk them back to the day of this release.
  const index = project.releases.indexOf(release);
  const later = project.releases.slice(index + 1).map((r) => parseChanges(project, r.biggestChange));

  const pages: PageComparison[] = project.pages.map((page) => {
    const fixed = written[page.slug];
    const change = changes.get(page.slug);
    if (fixed) {
      const d = round(fixed.after.lcp - fixed.before.lcp);
      return { slug: page.slug, name: page.name, delta: `${sign(d)} s`, metric: "lcp", ...fixed };
    }
    let lcp = page.lcp;
    let cls = page.cls;
    for (const l of later) {
      const c = l.get(page.slug);
      if (c?.metric === "lcp") lcp -= c.delta;
      if (c?.metric === "cls") cls -= c.delta;
    }
    const size = pageSize(page);
    const after: Snapshot = {
      lcp: round(lcp),
      inp: page.inp,
      cls: round(cls, 2),
      score: page.result.scores.performance,
      ...size,
    };
    const before: Snapshot = { ...after };
    if (change?.metric === "lcp") {
      before.lcp = round(after.lcp - change.delta);
      before.score = Math.min(100, Math.round(after.score - change.delta * 16));
      before.sizeMb = round(after.sizeMb - change.delta * 0.4);
    }
    if (change?.metric === "cls") {
      before.cls = change.from!;
      after.cls = change.to!;
      before.score = Math.round(after.score - 6);
    }
    return {
      slug: page.slug,
      name: page.name,
      delta: !change ? "no change" : change.metric === "lcp" ? `${sign(change.delta)} s` : "steadier",
      metric: change?.metric ?? "none",
      before,
      after,
    };
  });

  // Pages the release touched come first, biggest change first.
  pages.sort((a, b) => Math.abs(b.after.lcp - b.before.lcp) - Math.abs(a.after.lcp - a.before.lcp) || (a.metric === "none" ? 1 : 0) - (b.metric === "none" ? 1 : 0));
  const top = pages[0];
  const name = release.name.startsWith("v") ? `Release ${release.name}` : release.name;
  const topName = top.name === "Checkout" ? "checkout" : `the ${top.name.toLowerCase()}`;
  const headline =
    release.effect === "slower"
      ? `${name} made ${topName} slower`
      : release.effect === "faster"
        ? top.metric === "cls"
          ? `${name} made ${topName} steadier`
          : `${name} made ${topName} faster`
        : `${name} made no measurable change`;
  const when = new Date(`${release.date}T00:00:00Z`);
  const day = `${when.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })} ${when.getUTCDate()} ${when.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}`;
  const what = release.title ? release.title.charAt(0).toUpperCase() + release.title.slice(1) : release.name;
  const subtitle = `${what}, live ${day}${release.time ? ` at ${release.time}` : ""}. Before is the 7 days earlier; after is the 3 checks since.`;
  const added = ADDED[key] ?? [{ name: release.title ?? release.name, note: "No new files that affect speed", effect: "Small effect" }];
  const fix = added.find((a) => a.issue)?.issue;
  return { release, headline, subtitle, pages, added, fix };
}

/** What the most recent release that touched a page did to it, for the pages table. */
export function sinceLastRelease(project: Project, page: Page): { text: string; tone: "worse" | "better" | "steady" } {
  for (const r of [...project.releases].reverse()) {
    const c = parseChanges(project, r.biggestChange).get(page.slug);
    if (!c) continue;
    if (c.metric === "cls") return { text: `Stability fixed in ${r.name}`, tone: "better" };
    if (c.delta > 0) return { text: `+${c.delta.toFixed(1)} s after ${r.name}`, tone: "worse" };
    return { text: `${Math.abs(c.delta).toFixed(1)} s faster since ${r.name}`, tone: "better" };
  }
  return { text: "Steady", tone: "steady" };
}
