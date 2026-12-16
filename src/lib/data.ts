import type { PageStatus, Rating } from "./metrics";
import type { Trend } from "./series";

/*
 * Sample data for the showcase. Everything the screens show comes from here,
 * so the prototype behaves the same on every visit and needs no back end.
 */

export type Issue = {
  title: string;
  detail: string;
  gain: string;
  tags: string[];
};

export type LoadedFile = {
  name: string;
  /** Start and end of the download, in seconds. */
  start: number;
  end: number;
  blocking?: boolean;
};

export type CheckResult = {
  checkedAt: string;
  summary: string;
  scores: { performance: number; accessibility: number; bestPractices: number; seo: number };
  issues: Issue[];
  alsoWorthDoing: string;
  files: LoadedFile[];
  /** Filmstrip frames: time in seconds and how much of the page has drawn (0 to 6). */
  frames: { time: number; drawn: number; label?: string }[];
};

export type Page = {
  slug: string;
  name: string;
  path: string;
  status: PageStatus;
  lcp: number;
  /** Overrides the LCP label where the locked design shows a stricter one. */
  lcpRating?: Rating;
  inp: number;
  cls: number;
  fixFirst: string;
  result: CheckResult;
};

export type Release = {
  name: string;
  date: string;
  /** Short description, such as "payment widget". */
  title?: string;
  time?: string;
  effect?: "slower" | "faster" | "none";
  biggestChange?: string;
  /** Hide from the chart, for small content changes. */
  hideOnChart?: boolean;
};

export type Scan = {
  title: string;
  detail: string;
  score: number;
  status: PageStatus;
};

export type Project = {
  slug: string;
  name: string;
  status: PageStatus;
  summary: string;
  metrics: {
    /** rating: the label the locked design shows, where it differs from the plain thresholds. */
    lcp: { value: number; previous: number; change: string; rating?: Rating };
    inp: { value: number; previous: number; change: string };
    cls: { value: number; previous: number; change: string };
    score: { value: number; previous: number; change: string };
  };
  schedule: string;
  totalChecks: number;
  nextCheck: string;
  queue: number;
  scans: Scan[];
  releases: Release[];
  /** The release the trend chart compares against. */
  focusRelease?: string;
  /** Shape of the daily loading-time line for the page the chart follows. */
  trend: Trend;
  /** Slug of the page the loading-time chart follows. */
  trendPage: string;
  /** Change in speed score since the previous check. */
  scoreDelta: number;
  lastRelease: string;
  openAlerts: number;
  pages: Page[];
};

const checkout: Page = {
  slug: "checkout",
  name: "Checkout",
  path: "/checkout",
  status: "failing",
  lcp: 3.4,
  lcpRating: "poor",
  inp: 210,
  cls: 0.04,
  fixFirst: "Payment script blocks loading",
  result: {
    checkedAt: "checked today at 06:00 on mobile, 4G, from Frankfurt",
    summary:
      "the main content takes 3.4 s to appear, which Google rates as poor (good is under 2.5 s). Fixing the top two issues below should bring it to about 2.2 s.",
    scores: { performance: 58, accessibility: 88, bestPractices: 92, seo: 97 },
    issues: [
      {
        title: "Payment script blocks the page from loading",
        detail: "A script added in v2.14 must download before anything shows.",
        gain: "~1.2 s faster",
        tags: ["Loading", "New since v2.14", "Developer", "About 2 hours"],
      },
      {
        title: "Order summary images are larger than needed",
        detail: "Images are 1600 px wide but shown at 120 px.",
        gain: "~0.4 s faster",
        tags: ["Loading", "Content team or developer", "Under 1 hour"],
      },
      {
        title: "Chat widget slows down taps on buttons",
        detail: "The page reacts late while the chat widget starts up.",
        gain: "~60 ms faster",
        tags: ["Responsiveness", "Developer", "Half a day"],
      },
    ],
    alsoWorthDoing:
      "fonts load late (~0.1 s), unused CSS (~0.1 s), no cache rules for icons (repeat visits).",
    files: [
      { name: "checkout.html", start: 0, end: 0.4 },
      { name: "payment-widget.js", start: 0.3, end: 1.8, blocking: true },
      { name: "app.css", start: 0.35, end: 0.9 },
      { name: "order-item.jpg", start: 0.9, end: 1.75 },
    ],
    frames: [
      { time: 0.5, drawn: 0 },
      { time: 1.0, drawn: 1 },
      { time: 1.2, drawn: 2, label: "first content" },
      { time: 2.0, drawn: 3 },
      { time: 2.8, drawn: 3 },
      { time: 3.4, drawn: 5, label: "main content" },
      { time: 4.0, drawn: 6 },
    ],
  },
};

const productPage: Page = {
  slug: "product-page",
  name: "Product page",
  path: "/products/linen-shirt",
  status: "failing",
  lcp: 3.0,
  lcpRating: "poor",
  inp: 160,
  cls: 0.09,
  fixFirst: "Product photos are too large",
  result: {
    checkedAt: "checked today at 06:00 on mobile, 4G, from Frankfurt",
    summary:
      "the main product photo takes 3.0 s to appear, which Google rates as needing work (good is under 2.5 s). Resizing the photos alone should bring it to about 2.1 s.",
    scores: { performance: 64, accessibility: 91, bestPractices: 92, seo: 98 },
    issues: [
      {
        title: "Product photos are larger than needed",
        detail: "The gallery loads 2400 px photos on a 390 px wide phone screen.",
        gain: "~0.9 s faster",
        tags: ["Loading", "Content team or developer", "Under 1 hour"],
      },
      {
        title: "Reviews widget loads before the photo",
        detail: "The reviews script is fetched first, though it sits far below.",
        gain: "~0.3 s faster",
        tags: ["Loading", "Developer", "About 1 hour"],
      },
      {
        title: "Size picker reacts slowly",
        detail: "Each tap re-renders the whole page.",
        gain: "~40 ms faster",
        tags: ["Responsiveness", "Developer", "Half a day"],
      },
    ],
    alsoWorthDoing: "preload the brand font (~0.1 s), lazy-load the related products row.",
    files: [
      { name: "linen-shirt.html", start: 0, end: 0.35 },
      { name: "reviews.js", start: 0.3, end: 1.2 },
      { name: "app.css", start: 0.32, end: 0.85 },
      { name: "shirt-front.jpg", start: 0.9, end: 2.6, blocking: true },
    ],
    frames: [
      { time: 0.5, drawn: 0 },
      { time: 1.0, drawn: 2, label: "first content" },
      { time: 1.6, drawn: 3 },
      { time: 2.2, drawn: 3 },
      { time: 2.6, drawn: 4 },
      { time: 3.0, drawn: 5, label: "main content" },
      { time: 3.6, drawn: 6 },
    ],
  },
};

const homepage: Page = {
  slug: "homepage",
  name: "Homepage",
  path: "/",
  status: "needs-work",
  lcp: 2.6,
  inp: 150,
  cls: 0.12,
  fixFirst: "Hero banner shifts the layout",
  result: {
    checkedAt: "checked today at 06:00 on mobile, 4G, from Frankfurt",
    summary:
      "the page loads in 2.6 s, just over Google's 2.5 s goal, and the hero banner pushes the content down as it appears. Reserving space for the banner fixes the jump.",
    scores: { performance: 74, accessibility: 94, bestPractices: 100, seo: 100 },
    issues: [
      {
        title: "Hero banner shifts the layout",
        detail: "The banner has no set height, so the text below jumps when it loads.",
        gain: "Stability 0.12 to 0.03",
        tags: ["Stability", "Developer", "Under 1 hour"],
      },
      {
        title: "Hero image is not preloaded",
        detail: "The browser finds the image late, after the CSS has loaded.",
        gain: "~0.3 s faster",
        tags: ["Loading", "Developer", "Under 1 hour"],
      },
    ],
    alsoWorthDoing: "compress the newsletter illustration (~0.05 s).",
    files: [
      { name: "index.html", start: 0, end: 0.3 },
      { name: "app.css", start: 0.28, end: 0.8 },
      { name: "hero-winter.webp", start: 0.8, end: 2.1, blocking: true },
      { name: "app.js", start: 0.3, end: 1.1 },
    ],
    frames: [
      { time: 0.5, drawn: 0 },
      { time: 0.9, drawn: 2, label: "first content" },
      { time: 1.4, drawn: 3 },
      { time: 2.0, drawn: 4 },
      { time: 2.6, drawn: 5, label: "main content" },
      { time: 3.2, drawn: 6 },
    ],
  },
};

const categoryPage: Page = {
  slug: "category-page",
  name: "Category page",
  path: "/women/shirts",
  status: "passing",
  lcp: 2.2,
  inp: 140,
  cls: 0.05,
  fixFirst: "Nothing urgent",
  result: {
    checkedAt: "checked today at 06:00 on mobile, 4G, from Frankfurt",
    summary:
      "the page loads in 2.2 s and stays steady, inside all of Google's goals. Nothing needs fixing right now.",
    scores: { performance: 86, accessibility: 95, bestPractices: 100, seo: 100 },
    issues: [
      {
        title: "Product grid images could use a modern format",
        detail: "Serving WebP instead of JPEG would trim the download.",
        gain: "~0.2 s faster",
        tags: ["Loading", "Developer", "About 1 hour"],
      },
    ],
    alsoWorthDoing: "nothing else stands out.",
    files: [
      { name: "shirts.html", start: 0, end: 0.3 },
      { name: "app.css", start: 0.28, end: 0.75 },
      { name: "grid-1.jpg", start: 0.75, end: 1.6 },
      { name: "app.js", start: 0.3, end: 1.0 },
    ],
    frames: [
      { time: 0.5, drawn: 0 },
      { time: 0.9, drawn: 2, label: "first content" },
      { time: 1.5, drawn: 4 },
      { time: 2.2, drawn: 5, label: "main content" },
      { time: 2.8, drawn: 6 },
    ],
  },
};

/** A lighter page for the sites that are not the showcase's main example. */
export function simplePage(
  slug: string,
  name: string,
  path: string,
  status: PageStatus,
  lcp: number,
  inp: number,
  cls: number,
  performance: number,
  fixFirst: string,
  checkedAt = "checked today at 06:00 on mobile, 4G, from Frankfurt",
): Page {
  const fcp = Math.round(lcp * 0.45 * 10) / 10;
  const issue: Issue =
    fixFirst === "Nothing urgent"
      ? {
          title: "Images could use a modern format",
          detail: "Serving WebP or AVIF instead of JPEG would trim the download.",
          gain: "~0.1 s faster",
          tags: ["Loading", "Developer", "About 1 hour"],
        }
      : {
          title: fixFirst,
          detail:
            cls > 0.1
              ? "The banner appears after the content and pushes it down."
              : "This is the biggest single delay on the page.",
          gain: cls > 0.1 ? `Stability ${cls.toFixed(2)} to 0.03` : "~0.3 s faster",
          tags: [cls > 0.1 ? "Stability" : "Loading", "Developer", "Under 1 hour"],
        };
  return {
    slug,
    name,
    path,
    status,
    lcp,
    inp,
    cls,
    fixFirst,
    result: {
      checkedAt,
      summary:
        status === "passing"
          ? `the page loads in ${lcp.toFixed(1)} s and stays steady, inside all of Google's goals. Nothing needs fixing right now.`
          : `the main content takes ${lcp.toFixed(1)} s to appear. The fix below is the quickest way back inside Google's goals.`,
      scores: { performance, accessibility: 92, bestPractices: 96, seo: 100 },
      issues: [issue],
      alsoWorthDoing: "nothing else stands out.",
      files: [
        { name: `${slug}.html`, start: 0, end: 0.3 },
        { name: "app.css", start: 0.28, end: 0.75 },
        { name: "app.js", start: 0.3, end: 1.1 },
        { name: "hero.webp", start: 0.75, end: lcp * 0.7, blocking: status !== "passing" },
      ],
      frames: [
        { time: 0.5, drawn: 0 },
        { time: fcp, drawn: 2, label: "first content" },
        { time: Math.round((fcp + lcp) * 5) / 10, drawn: 3 },
        { time: lcp, drawn: 5, label: "main content" },
        { time: Math.round((lcp + 0.6) * 10) / 10, drawn: 6 },
      ],
    },
  };
}

export const projects: Project[] = [
  {
    slug: "acme-shop",
    name: "acme-shop.com",
    status: "failing",
    summary:
      "2 of 4 pages fail on mobile. Loading speed is the problem, and it got worse after release v2.14.",
    metrics: {
      lcp: { value: 3.1, previous: 2.2, change: "0.9 s worse", rating: "poor" },
      inp: { value: 180, previous: 180, change: "no change" },
      cls: { value: 0.08, previous: 0.11, change: "improved" },
      score: { value: 62, previous: 70, change: "8 lower" },
    },
    schedule: "every Monday at 06:00",
    totalChecks: 147,
    nextCheck: "Next check in 5 days",
    queue: 0,
    scans: [
      { title: "Today, 06:00", detail: "Mobile, after v2.14", score: 62, status: "failing" },
      { title: "Mon 1 Dec", detail: "Mobile", score: 70, status: "needs-work" },
      { title: "Mon 24 Nov", detail: "Mobile", score: 71, status: "needs-work" },
      { title: "Mon 17 Nov", detail: "Mobile", score: 72, status: "needs-work" },
    ],
    releases: [
      { name: "v2.11", date: "2026-10-21", title: "faster search", effect: "faster", biggestChange: "Category page −0.2 s", time: "10:05" },
      { name: "v2.12", date: "2026-11-17", title: "new fonts", effect: "faster", biggestChange: "Homepage stability fixed (CLS 0.21 to 0.12)", time: "09:40" },
      { name: "v2.13", date: "2026-11-25", title: "image CDN", effect: "faster", biggestChange: "Product page −0.7 s", time: "16:15" },
      { name: "Black Friday banner", date: "2026-11-27", effect: "none", biggestChange: "Within normal variation", time: "08:00", hideOnChart: true },
      { name: "v2.14", date: "2026-12-04", title: "payment widget", effect: "slower", biggestChange: "Checkout +1.3 s, Product page +0.4 s", time: "11:20" },
    ],
    focusRelease: "v2.14",
    trend: { base: 1.62, jump: { date: "2026-12-04", value: 3.1 }, drift: -0.003, competitor: 2.36, seed: 0 },
    trendPage: "checkout",
    scoreDelta: -8,
    lastRelease: "v2.14, Fri",
    openAlerts: 1,
    pages: [checkout, productPage, homepage, categoryPage],
  },
  {
    slug: "acme-blog",
    name: "acme-blog.com",
    status: "passing",
    summary: "All 3 pages pass on mobile. Loading got a little faster after release v1.3.",
    metrics: {
      lcp: { value: 1.9, previous: 2.0, change: "0.1 s faster" },
      inp: { value: 120, previous: 130, change: "improved" },
      cls: { value: 0.02, previous: 0.02, change: "no change" },
      score: { value: 91, previous: 88, change: "3 higher" },
    },
    schedule: "every Monday at 06:00",
    totalChecks: 64,
    nextCheck: "Next check in 5 days",
    queue: 0,
    scans: [
      { title: "Today, 06:00", detail: "Mobile, after v1.3", score: 91, status: "passing" },
      { title: "Mon 1 Dec", detail: "Mobile", score: 88, status: "passing" },
      { title: "Mon 24 Nov", detail: "Mobile", score: 88, status: "passing" },
      { title: "Mon 17 Nov", detail: "Mobile", score: 87, status: "needs-work" },
    ],
    releases: [
      { name: "v1.2", date: "2026-11-06", title: "newsletter form", effect: "none", biggestChange: "Within normal variation", time: "12:00" },
      { name: "v1.3", date: "2026-12-02", title: "lighter theme", effect: "faster", biggestChange: "Article stability fixed (CLS 0.14 to 0.02)", time: "14:30" },
    ],
    focusRelease: "v1.3",
    trend: { base: 2.05, jump: { date: "2026-12-02", value: 1.9 }, drift: -0.002, competitor: 2.2, seed: 3 },
    trendPage: "article",
    scoreDelta: 3,
    lastRelease: "v1.3, 2 Dec",
    openAlerts: 0,
    pages: [
      simplePage("home", "Homepage", "/", "passing", 1.7, 110, 0.01, 94, "Nothing urgent"),
      simplePage("article", "Article", "/posts/faster-checkouts", "passing", 1.9, 120, 0.02, 91, "Nothing urgent"),
      simplePage("tag-page", "Tag page", "/tags/performance", "passing", 2.0, 130, 0.03, 89, "Lazy-load the post thumbnails"),
    ],
  },
  {
    slug: "acme-de",
    name: "acme.de",
    status: "needs-work",
    summary: "1 of 3 pages fails on mobile. The cookie banner moves the layout on the product list.",
    metrics: {
      lcp: { value: 2.7, previous: 2.7, change: "no change" },
      inp: { value: 210, previous: 205, change: "slightly worse" },
      cls: { value: 0.11, previous: 0.11, change: "no change" },
      score: { value: 74, previous: 74, change: "steady" },
    },
    schedule: "every Monday at 07:00",
    totalChecks: 38,
    nextCheck: "Next check in 5 days",
    queue: 0,
    scans: [
      { title: "Today, 07:00", detail: "Mobile", score: 74, status: "needs-work" },
      { title: "Mon 1 Dec", detail: "Mobile", score: 74, status: "needs-work" },
      { title: "Mon 24 Nov", detail: "Mobile", score: 75, status: "needs-work" },
      { title: "Mon 17 Nov", detail: "Mobile", score: 73, status: "needs-work" },
    ],
    releases: [],
    trend: { base: 2.7, competitor: 2.5, seed: 5 },
    trendPage: "produkte",
    scoreDelta: 0,
    lastRelease: "None tracked",
    openAlerts: 1,
    pages: [
      simplePage("startseite", "Startseite", "/", "passing", 2.3, 180, 0.05, 81, "Nothing urgent"),
      simplePage("produkte", "Produkte", "/produkte", "failing", 2.9, 230, 0.19, 68, "Cookie banner moves the layout"),
      simplePage("kontakt", "Kontakt", "/kontakt", "passing", 2.1, 150, 0.04, 85, "Nothing urgent"),
    ],
  },
];

export const account = {
  initials: "JD",
  firstName: "Jane",
  name: "Jane Doe",
  email: "jane@acme-shop.com",
  unreadNotifications: 3,
  openAlerts: 2,
  plan: { used: 312, limit: 500, nextScan: "Next scan in 2 hours" },
};

export const TODAY = "2026-12-10";

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getPage(project: Project, slug: string): Page | undefined {
  return project.pages.find((p) => p.slug === slug);
}

/** Figures for the overview screen (N0), across every site. */
export const overview = {
  sitesPassing: 2,
  pagesChecked: 10,
  lastChecked: "today at 09:12",
  byStatus: { good: 7, needsWork: 2, poor: 1 },
  attention: [
    { url: "acme-shop.com/checkout", href: "/projects/acme-shop/pages/checkout/", note: "Main content loads in 3.1 s", score: 58, status: "failing" as PageStatus, label: "Poor" },
    { url: "acme-shop.com/products", href: "/projects/acme-shop/pages/product-page/", note: "Product photos are too large", score: 71, status: "needs-work" as PageStatus, label: "Needs work" },
    { url: "acme.de/produkte", href: "/projects/acme-de/pages/produkte/", note: "Cookie banner moves the layout", score: 76, status: "needs-work" as PageStatus, label: "Needs work" },
  ],
};

export type OneOffTest = {
  id: string;
  url: string;
  device: "Mobile" | "Desktop";
  status: PageStatus;
  lcp: number;
  tested: string;
  page: Page;
};

/** Recent one-off tests on the Test a URL screen (N8). */
export const recentTests: OneOffTest[] = [
  {
    id: "competitor-checkout",
    url: "competitor-shop.com/checkout",
    device: "Mobile",
    status: "passing",
    lcp: 2.0,
    tested: "Yesterday",
    page: simplePage("checkout", "competitor-shop.com/checkout", "/checkout", "passing", 2.0, 140, 0.03, 88, "Nothing urgent", "tested yesterday on mobile, 4G, from Frankfurt"),
  },
  {
    id: "winter-sale",
    url: "acme-shop.com/landing/winter-sale",
    device: "Mobile",
    status: "failing",
    lcp: 4.1,
    tested: "Fri 5 Dec",
    page: simplePage("winter-sale", "acme-shop.com/landing/winter-sale", "/landing/winter-sale", "failing", 4.1, 260, 0.06, 47, "Hero video blocks loading", "tested Fri 5 Dec on mobile, 4G, from Frankfurt"),
  },
  {
    id: "checkout-desktop",
    url: "acme-shop.com/checkout",
    device: "Desktop",
    status: "passing",
    lcp: 1.4,
    tested: "Tue 2 Dec",
    page: simplePage("checkout", "acme-shop.com/checkout", "/checkout", "passing", 1.4, 80, 0.02, 93, "Nothing urgent", "tested Tue 2 Dec on desktop, broadband, from Frankfurt"),
  },
];
