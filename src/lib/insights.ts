import type { Project } from "./data";
import type { Rating } from "./metrics";

/*
 * Sample data for the project tabs that read Google's real-visitor data,
 * competitors, third-party tags and sales. acme-shop.com is hand-written;
 * the other sites get a lighter version based on their own numbers.
 */

export type FieldMetric = { value: number; goodShare: number };
export type FieldData = {
  verdict: Rating;
  lcp: FieldMetric;
  inp: FieldMetric;
  cls: FieldMetric;
};
export type PageGroup = {
  group: string;
  urls: number;
  rating: Rating;
  problem: string;
  /** Fix tracking: days into Google's 28-day validation, or a plain note. */
  tracking: { day: number } | { note: string; canStart?: boolean };
};

export type Competitor = {
  site: string;
  lcp: number;
  inp: number;
  cls: number;
  trend: "Improving" | "Steady" | "Slipping";
  you?: boolean;
};

export type Tag = {
  name: string;
  type: "Payments" | "Support" | "Analytics" | "Ads" | "Legal";
  seconds: number;
  kb: number;
  owner: string;
  suggestion: string;
  isNew?: boolean;
};

export type SpeedBucket = { label: string; conversion: number; bounce: number; share: number; band: Rating };

export type Insights = {
  field: { mobile: FieldData; desktop: FieldData };
  groups: PageGroup[];
  competitors: Competitor[];
  racePage: string;
  tags: Tag[];
  sales: { buckets: SpeedBucket[]; visits: number; atStake: string; atStakeNote: string } | null;
};

const SHOP: Insights = {
  field: {
    mobile: {
      verdict: "needs-work",
      lcp: { value: 2.9, goodShare: 68 },
      inp: { value: 140, goodShare: 84 },
      cls: { value: 0.06, goodShare: 88 },
    },
    desktop: {
      verdict: "good",
      lcp: { value: 1.8, goodShare: 86 },
      inp: { value: 90, goodShare: 93 },
      cls: { value: 0.04, goodShare: 91 },
    },
  },
  groups: [
    { group: "/products/*", urls: 1240, rating: "poor", problem: "LCP 3.3 s", tracking: { day: 12 } },
    { group: "/checkout", urls: 3, rating: "needs-work", problem: "LCP 2.9 s", tracking: { note: "Not started", canStart: true } },
    { group: "/women/*", urls: 86, rating: "good", problem: "None", tracking: { note: "Passed on 28 Nov" } },
    { group: "/blog/*", urls: 312, rating: "good", problem: "None", tracking: { note: "None needed" } },
  ],
  competitors: [
    { site: "runfast.com", lcp: 2.0, inp: 120, cls: 0.03, trend: "Improving" },
    { site: "trailgear.com", lcp: 2.4, inp: 190, cls: 0.08, trend: "Steady" },
    { site: "acme-shop.com", lcp: 2.9, inp: 140, cls: 0.06, trend: "Slipping", you: true },
    { site: "outdoormart.com", lcp: 3.6, inp: 260, cls: 0.18, trend: "Steady" },
  ],
  racePage: "product page",
  tags: [
    { name: "Payment widget", type: "Payments", seconds: 0.9, kb: 210, owner: "Developer", suggestion: "Load only at checkout", isNew: true },
    { name: "Live chat", type: "Support", seconds: 0.3, kb: 180, owner: "Jane", suggestion: "Load after first tap" },
    { name: "Session recording", type: "Analytics", seconds: 0.2, kb: 95, owner: "Jane", suggestion: "Unused for 4 months" },
    { name: "Tag manager", type: "Analytics", seconds: 0.1, kb: 80, owner: "Jane", suggestion: "Fine" },
    { name: "Social ads pixel", type: "Ads", seconds: 0.05, kb: 40, owner: "Ola", suggestion: "Fine" },
    { name: "Cookie consent", type: "Legal", seconds: 0.05, kb: 30, owner: "Legal", suggestion: "Reserve space for the banner" },
    { name: "Search ads pixel", type: "Ads", seconds: 0.03, kb: 7, owner: "Ola", suggestion: "Fine" },
    { name: "Web analytics", type: "Analytics", seconds: 0.02, kb: 6, owner: "Jane", suggestion: "Fine" },
    { name: "Heatmaps", type: "Analytics", seconds: 0.0, kb: 2, owner: "Jane", suggestion: "Switched off, remove the code" },
  ],
  sales: {
    buckets: [
      { label: "1 s", conversion: 3.6, bounce: 21, share: 6, band: "good" },
      { label: "1.5 s", conversion: 3.4, bounce: 24, share: 14, band: "good" },
      { label: "2 s", conversion: 3.1, bounce: 27, share: 19, band: "good" },
      { label: "2.5 s", conversion: 2.8, bounce: 31, share: 19, band: "good" },
      { label: "3 s", conversion: 2.2, bounce: 38, share: 15, band: "needs-work" },
      { label: "3.5 s", conversion: 1.8, bounce: 44, share: 11, band: "needs-work" },
      { label: "4 s", conversion: 1.4, bounce: 52, share: 8, band: "poor" },
      { label: "5 s+", conversion: 1.0, bounce: 61, share: 8, band: "poor" },
    ],
    visits: 48200,
    atStake: "€4,200",
    atStakeNote: "a month, if checkout returned to its speed before v2.14. This is an estimate, not a promise.",
  },
};

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

function derived(project: Project): Insights {
  const m = project.metrics;
  const good = project.status === "passing";
  const lcp = round(m.lcp.value * 0.95);
  const fieldRating: Rating = lcp <= 2.5 && m.inp.value <= 200 && m.cls.value <= 0.1 ? "good" : "needs-work";
  const share = (v: number, limit: number) => Math.max(55, Math.min(96, Math.round(100 - (v / limit) * 35)));
  return {
    field: {
      mobile: {
        verdict: fieldRating,
        lcp: { value: lcp, goodShare: share(lcp, 2.5) },
        inp: { value: m.inp.value, goodShare: share(m.inp.value, 200) },
        cls: { value: m.cls.value, goodShare: share(m.cls.value, 0.1) },
      },
      desktop: {
        verdict: "good",
        lcp: { value: round(lcp * 0.65), goodShare: 92 },
        inp: { value: Math.round(m.inp.value * 0.6), goodShare: 95 },
        cls: { value: round(m.cls.value * 0.8, 2), goodShare: 93 },
      },
    },
    groups: project.pages.map((p) => ({
      group: p.path === "/" ? "/" : `${p.path.split("/").slice(0, 2).join("/")}/*`,
      urls: 10 + ((p.slug.length * 37) % 400),
      rating: p.status === "failing" ? "poor" : p.status === "passing" ? "good" : "needs-work",
      problem: p.status === "passing" ? "None" : p.cls > 0.1 ? `CLS ${p.cls.toFixed(2)}` : `LCP ${p.lcp.toFixed(1)} s`,
      tracking: p.status === "passing" ? { note: "None needed" } : { note: "Not started", canStart: true },
    })),
    competitors: [
      { site: good ? "devnotes.io" : "konkurrent.de", lcp: round(lcp - 0.3), inp: 110, cls: 0.02, trend: "Steady" },
      { site: project.name, lcp, inp: m.inp.value, cls: m.cls.value, trend: good ? "Improving" : "Steady", you: true },
      { site: good ? "longreads.net" : "markt24.de", lcp: round(lcp + 0.6), inp: 230, cls: 0.12, trend: "Slipping" },
    ],
    racePage: "homepage",
    tags: [
      { name: "Tag manager", type: "Analytics", seconds: 0.1, kb: 80, owner: "Jane", suggestion: "Fine" },
      { name: "Cookie consent", type: "Legal", seconds: good ? 0.05 : 0.2, kb: 30, owner: "Legal", suggestion: good ? "Fine" : "Reserve space for the banner" },
      { name: "Web analytics", type: "Analytics", seconds: 0.02, kb: 6, owner: "Jane", suggestion: "Fine" },
    ],
    sales: null,
  };
}

export function insightsFor(project: Project): Insights {
  return project.slug === "acme-shop" ? SHOP : derived(project);
}
