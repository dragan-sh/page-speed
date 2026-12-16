import type { Issue, Page, Project } from "./data";

/** The long form of an issue, shown on the issue screen (N3). */
export type IssueDetail = {
  number: number;
  /** Short heading, such as "The payment script blocks the page from loading". */
  title: string;
  category: string;
  impact: string;
  /** Release that introduced it, when known. */
  release?: string;
  whatsWrong: string;
  whyItMatters: string;
  howToFix: string;
  code?: string;
  where: { page: string; slug?: string; change: string }[];
  effort: string;
};

const CATEGORY: Record<string, string> = {
  Loading: "Loading speed",
  Responsiveness: "Responsiveness",
  Stability: "Visual stability",
};

/** Hand-written detail for the showcase's main example. */
const WRITTEN: Record<string, Partial<IssueDetail>> = {
  "checkout/1": {
    title: "The payment script blocks the page from loading",
    impact: "High impact, about 1.2 s",
    whatsWrong:
      "Release v2.14 added a payment widget. Its script has to download and run before the browser shows the order summary, so shoppers look at a blank page for over a second longer.",
    whyItMatters:
      "Checkout now fails Google's loading threshold (3.4 s against 2.5 s). Slow checkouts lose sales: each extra second at this step usually means more abandoned carts.",
    howToFix:
      "Load the payment script after the page appears, or only when the shopper reaches the payment step. Your developer will know this as deferring or lazy-loading a third-party script.",
    code: '<script src="payment-widget.js" defer></script>',
    where: [
      { page: "Checkout", slug: "checkout", change: "+1.3 s since v2.14" },
      { page: "Product page", slug: "product-page", change: "+0.4 s since v2.14" },
    ],
  },
};

function lowerFirst(s: string) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

function impactFor(issue: Issue) {
  const m = issue.gain.match(/~?([\d.]+)\s*(s|ms)/);
  if (!m) return "Medium impact";
  const seconds = m[2] === "ms" ? Number(m[1]) / 1000 : Number(m[1]);
  const level = seconds >= 0.8 ? "High" : seconds >= 0.25 ? "Medium" : "Low";
  return `${level} impact, about ${m[1]} ${m[2]}`;
}

function fixFor(issue: Issue): { howToFix: string; code?: string } {
  const t = issue.title.toLowerCase();
  if (t.includes("image") || t.includes("photo"))
    return {
      howToFix:
        "Serve images at the size they are shown, and in a modern format such as WebP. Your developer will know this as responsive images with srcset.",
      code: '<img src="photo-800.webp" srcset="photo-400.webp 400w, photo-800.webp 800w" sizes="(max-width: 600px) 100vw, 50vw">',
    };
  if (t.includes("banner") || t.includes("layout") || t.includes("shift"))
    return {
      howToFix:
        "Reserve space for the element before it loads, so nothing below it moves. Your developer can set a fixed height or an aspect ratio.",
      code: ".banner { aspect-ratio: 16 / 5; }",
    };
  if (t.includes("preload"))
    return {
      howToFix: "Tell the browser about the hero image early, so it starts downloading straight away.",
      code: '<link rel="preload" as="image" href="hero.webp" fetchpriority="high">',
    };
  if (t.includes("widget") || t.includes("script") || t.includes("tap") || t.includes("react"))
    return {
      howToFix:
        "Start the script after the page is ready, or split the work into smaller pieces so taps are handled right away.",
      code: '<script src="widget.js" defer></script>',
    };
  return {
    howToFix: "Your developer can trim or delay the work behind this so the main content appears sooner.",
  };
}

export function getIssue(page: Page, number: number): IssueDetail | undefined {
  const issue = page.result.issues[number - 1];
  if (!issue) return undefined;
  const written = WRITTEN[`${page.slug}/${number}`] ?? {};
  const releaseTag = issue.tags.find((t) => t.startsWith("New since "));
  const effort = issue.tags[issue.tags.length - 1];
  const who = issue.tags.find((t) => t.includes("Developer") || t.includes("team")) ?? "Developer";
  const fix = fixFor(issue);
  const category = CATEGORY[issue.tags[0]] ?? issue.tags[0];
  const gain = issue.gain.replace("~", "about ");
  return {
    number,
    title: issue.title,
    category,
    impact: impactFor(issue),
    release: releaseTag?.replace("New since ", ""),
    whatsWrong: issue.detail,
    whyItMatters:
      page.status === "passing"
        ? `${page.name} already passes Google's goals, so this is a nice-to-have. Fixing it makes the page ${lowerFirst(gain)}.`
        : `${page.name} is outside Google's goals right now. Fixing this makes it ${lowerFirst(gain)}, and slow pages lose visitors before they act.`,
    ...fix,
    where: [{ page: page.name, slug: page.slug, change: issue.gain.replace("~", "") }],
    effort: `Usually a ${who.toLowerCase().includes("content") ? "content team or developer" : "developer"} task, ${lowerFirst(effort)}.`,
    ...written,
  };
}

export function issueHref(project: Project, page: Page, number: number) {
  return `/projects/${project.slug}/pages/${page.slug}/issues/${number}/`;
}
