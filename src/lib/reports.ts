import { getProject, type Project } from "./data";
import type { PageStatus } from "./metrics";

export type Report = {
  id: string;
  title: string;
  range: string;
  status: PageStatus;
  overall: string;
  tiles: { label: string; value: string; note: string; strongNote?: boolean }[];
  bullets: string[];
};

export type Period = "7d" | "30d";
export type Visitors = "mobile" | "desktop";


function slowest(project: Project, factor: number) {
  const page = [...project.pages].sort((a, b) => b.lcp - a.lcp)[0];
  return { page, lcp: Math.round(page.lcp * factor * 10) / 10 };
}

/** The report a person gets from the link, built from the sample data. */
export function buildReport(slug: string, period: Period, visitors: Visitors): Report {
  const project = getProject(slug)!;
  const weekly = period === "7d";
  // Desktop visitors have faster machines and connections.
  const factor = visitors === "desktop" ? 0.62 : 1;
  const passing = project.pages.filter((p) => (visitors === "desktop" ? p.lcp * factor <= 2.5 && p.cls <= 0.1 : p.status !== "failing")).length;
  const total = project.pages.length;
  const status: PageStatus = visitors === "desktop" && project.status === "failing" ? "needs-work" : project.status;
  const s = slowest(project, factor);
  const id = `${project.slug === "acme-shop" ? "acme" : project.slug}-${period}-${visitors === "mobile" ? "k29f" : "d81c"}`;
  const range = `${weekly ? "3 to 9 December" : "10 November to 9 December"}, ${visitors} visitors`;
  const title = `${project.name} ${weekly ? "weekly" : "monthly"} speed report`;
  const nextCheck = "Next check: Monday 14 December.";

  if (project.slug === "acme-shop") {
    return {
      id,
      title,
      range,
      status,
      overall:
        visitors === "mobile"
          ? "Checkout became 1.3 s slower after the payment widget release on Friday. A fix is in progress with the development team."
          : "Checkout became 0.8 s slower on desktop after the payment widget release on Friday. A fix is in progress with the development team.",
      tiles: [
        { label: "Pages passing", value: `${passing} of ${total}`, note: weekly ? "1 fewer than last week" : "1 fewer than last month", strongNote: true },
        { label: "Slowest page", value: `${s.lcp.toFixed(1)} s`, note: `${s.page.name}, goal 2.5 s` },
        { label: "Fixes in progress", value: "1", note: "Payment script" },
      ],
      bullets: weekly
        ? ["Release v2.14 (payment widget) slowed Checkout and Product page.", "Category page now passes after image changes.", nextCheck]
        : [
            "Release v2.13 (image CDN) made Product page 0.7 s faster.",
            "Release v2.14 (payment widget) undid part of that and slowed Checkout.",
            "Homepage stability is fixed since v2.12.",
            nextCheck,
          ],
    };
  }

  const release = project.releases[project.releases.length - 1];
  return {
    id,
    title,
    range,
    status,
    overall:
      status === "passing"
        ? `All ${total} pages are inside Google's goals.${release ? ` Release ${release.name} made things a little faster.` : ""}`
        : `${total - passing} of ${total} pages need work. ${project.summary.split(". ").slice(1).join(". ")}`,
    tiles: [
      { label: "Pages passing", value: `${passing} of ${total}`, note: "Same as last week", strongNote: true },
      { label: "Slowest page", value: `${s.lcp.toFixed(1)} s`, note: `${s.page.name}, goal 2.5 s` },
      { label: "Fixes in progress", value: "0", note: "Nothing open" },
    ],
    bullets: [
      ...(release ? [`Release ${release.name} (${release.title}): ${release.biggestChange?.toLowerCase()}.`] : []),
      status === "passing" ? "No page went over its budget." : `${project.pages.find((p) => p.status !== "passing")?.name}: ${project.pages.find((p) => p.status !== "passing")?.fixFirst.toLowerCase()}.`,
      nextCheck,
    ],
  };
}

export const earlierReports: { title: string; detail: string; status: PageStatus; report: Report }[] = [
  {
    title: "Week of 1 December",
    detail: "Sent to 2 people on Mon 8 Dec, opened 3 times",
    status: "passing",
    report: {
      id: "acme-7d-w49",
      title: "acme-shop.com weekly speed report",
      range: "26 November to 2 December, mobile visitors",
      status: "passing",
      overall: "Product page got 0.7 s faster after the image CDN release. Every key page is within its budget.",
      tiles: [
        { label: "Pages passing", value: "3 of 4", note: "1 more than last week", strongNote: true },
        { label: "Slowest page", value: "2.6 s", note: "Product page, goal 2.5 s" },
        { label: "Fixes in progress", value: "0", note: "Nothing open" },
      ],
      bullets: ["Release v2.13 (image CDN) made Product page 0.7 s faster.", "The Black Friday banner had no measurable effect.", "Next check: Monday 7 December."],
    },
  },
  {
    title: "Week of 24 November",
    detail: "Sent to 2 people on Mon 1 Dec, opened 5 times",
    status: "passing",
    report: {
      id: "acme-7d-w48",
      title: "acme-shop.com weekly speed report",
      range: "19 to 25 November, mobile visitors",
      status: "passing",
      overall: "The homepage stopped jumping while it loads after the new fonts release. Loading speed held steady.",
      tiles: [
        { label: "Pages passing", value: "2 of 4", note: "Same as last week", strongNote: true },
        { label: "Slowest page", value: "3.3 s", note: "Product page, goal 2.5 s" },
        { label: "Fixes in progress", value: "1", note: "Product photos" },
      ],
      bullets: ["Release v2.12 (new fonts) fixed homepage stability (CLS 0.21 to 0.12).", "Product photos are still too large.", "Next check: Monday 30 November."],
    },
  },
  {
    title: "November monthly",
    detail: "Shared link, viewed 11 times",
    status: "needs-work",
    report: {
      id: "acme-30d-nov",
      title: "acme-shop.com monthly speed report",
      range: "1 to 30 November, mobile visitors",
      status: "needs-work",
      overall: "Two releases made the site faster this month, but Product page still loads slower than Google's goal.",
      tiles: [
        { label: "Pages passing", value: "3 of 4", note: "2 more than October", strongNote: true },
        { label: "Slowest page", value: "2.6 s", note: "Product page, goal 2.5 s" },
        { label: "Fixes in progress", value: "1", note: "Reviews widget" },
      ],
      bullets: ["Release v2.12 fixed homepage stability.", "Release v2.13 made Product page 0.7 s faster.", "Next monthly report: 1 January."],
    },
  },
];
