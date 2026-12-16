import type { PageStatus, Rating } from "./metrics";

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

export type Release = { name: string; date: string };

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
  focusRelease: string;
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
      { name: "v2.11", date: "2026-10-21" },
      { name: "v2.12", date: "2026-11-17" },
      { name: "v2.13", date: "2026-11-25" },
      { name: "v2.14", date: "2026-12-04" },
    ],
    focusRelease: "v2.14",
    pages: [checkout, productPage, homepage, categoryPage],
  },
];

export const account = {
  initials: "JD",
  name: "Jamie Doe",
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
