import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Page, Project, Scan } from "@/lib/data";
import { formatMetric, rate, rateScore, type MetricKey, type Rating } from "@/lib/metrics";
import { ProjectTabs } from "./project-tabs";
import { Breadcrumbs, buttonClass, Card, cx, RatingChip, StatusChip } from "./ui";

export function PageHeading({
  crumbs,
  title,
  status,
  description,
  actions,
  descriptionClassName,
}: {
  crumbs: { label: string; href?: string }[];
  title: string;
  status?: Project["status"];
  description: ReactNode;
  actions?: ReactNode;
  descriptionClassName?: string;
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-6">
      <div className="min-w-0 flex-1">
        <Breadcrumbs items={crumbs} />
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 lg:mt-5">
          <h1 className="text-[32px] leading-[1.05] font-bold tracking-[-0.03em] sm:text-[40px]">{title}</h1>
          {status && <StatusChip status={status} size="lg" />}
        </div>
        <p className={cx("mt-3 max-w-[64ch] text-[17px] lg:max-w-[90ch] leading-snug text-body lg:text-base", descriptionClassName)}>
          {description}
        </p>
      </div>
      {actions && <div className="hidden shrink-0 gap-3 lg:flex">{actions}</div>}
    </div>
  );
}

export function ProjectHeader({ project, actions }: { project: Project; actions?: ReactNode }) {
  return (
    <>
      <PageHeading
        crumbs={[{ label: "Overview", href: "/" }, { label: project.name }]}
        title={project.name}
        status={project.status}
        description={project.summary}
        actions={actions}
      />
      <ProjectTabs slug={project.slug} />
    </>
  );
}

/** Page-level buttons sit at the bottom of the screen on mobile (locked mobile rule). */
export function MobileActions({ children }: { children: ReactNode }) {
  return <div className="mt-16 flex flex-col gap-2.5 lg:hidden">{children}</div>;
}

const BAR_MAX: Record<MetricKey | "score", number> = { lcp: 4, inp: 300, cls: 0.15, score: 100 };
const BAR_COLOR: Record<Rating, string> = { poor: "bg-ink", "needs-work": "bg-slate", good: "bg-blue" };

function MeterBar({ kind, value, previous, rating }: { kind: MetricKey | "score"; value: number; previous: number; rating: Rating }) {
  const max = BAR_MAX[kind];
  const pct = (v: number) => Math.min(100, (v / max) * 100);
  const lowerIsBetter = kind !== "score";
  const worse = lowerIsBetter ? value > previous : value < previous;
  // When a metric got worse, the bar splits into where it was and what was added.
  const segments = worse && lowerIsBetter ? [pct(previous), pct(value) - pct(previous)] : [pct(value)];
  const rest = 100 - segments.reduce((a, b) => a + b, 0);
  return (
    <div aria-hidden className="mt-auto flex h-3 gap-1 pt-0">
      {segments.map((w, i) => (
        <span key={i} className={cx("h-3 rounded-full", BAR_COLOR[rating])} style={{ width: `${w}%` }} />
      ))}
      <span className="h-3 rounded-full bg-fill-2" style={{ width: `${rest}%` }} />
    </div>
  );
}

export function MetricSummaryCard({
  kind,
  title,
  tag,
  value,
  previous,
  change,
  rating: ratingOverride,
}: {
  kind: MetricKey | "score";
  title: string;
  tag: string;
  value: number;
  previous: number;
  change: string;
  rating?: Rating;
}) {
  const rating = ratingOverride ?? (kind === "score" ? rateScore(value) : rate(kind, value));
  const display = kind === "score" ? String(value) : formatMetric(kind, value);
  return (
    <Card className="flex flex-col gap-0 px-5 pt-5 pb-6 sm:px-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        <span className="text-sm text-muted">{tag}</span>
      </div>
      <p className="mt-4 text-[36px] leading-none font-bold tracking-[-0.03em] lg:mt-3 lg:text-[38px]">{display}</p>
      <p className="mt-5 mb-6 flex flex-wrap items-center gap-2 text-[15px] text-muted lg:mt-3 lg:mb-6 lg:text-sm">
        <RatingChip rating={rating} />
        {change}
      </p>
      <MeterBar kind={kind} value={value} previous={previous} rating={rating} />
    </Card>
  );
}

export function ScanHistory({ project }: { project: Project }) {
  return (
    <Card className="flex h-full flex-col">
      <h2 className="text-base font-semibold">Scan history</h2>
      <p className="mt-6 text-[40px] leading-none font-bold tracking-[-0.03em]">{project.totalChecks}</p>
      <p className="mt-2 text-sm text-muted-2">checks so far, {project.schedule}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Pill>{project.nextCheck}</Pill>
        <Pill>{project.queue} in queue</Pill>
      </div>
      <ul className="mt-4">
        {project.scans.map((scan) => (
          <ScanRow key={scan.title} scan={scan} />
        ))}
      </ul>
      <Link href="/reports/" className={buttonClass("dark", "sm", "mt-6 w-full lg:mt-auto lg:w-auto lg:self-start")}>
        View all checks
      </Link>
    </Card>
  );
}

function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-fill-2 px-2.5 py-1 text-[13px] font-semibold text-ink-2">
      <span aria-hidden className="size-1.5 rounded-full bg-muted" />
      {children}
    </span>
  );
}

function ScanRow({ scan }: { scan: Scan }) {
  return (
    <li className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 first:pt-1">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{scan.title}</p>
        <p className="text-[13px] text-muted-2">{scan.detail}</p>
      </div>
      <span className="font-bold tabular-nums">
        <span className="sr-only">Score </span>
        {scan.score}
      </span>
      <StatusChip status={scan.status} />
    </li>
  );
}

function metricCell(metric: MetricKey, value: number) {
  const r = rate(metric, value);
  return (
    <span className={cx("tabular-nums", r === "poor" && "font-bold", r === "needs-work" && "font-bold text-slate")}>
      {formatMetric(metric, value)}
    </span>
  );
}

export function PagesCard({ project }: { project: Project }) {
  const base = `/projects/${project.slug}/pages`;
  return (
    <Card>
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h2 className="text-base font-semibold">Pages</h2>
          <p className="mt-1 text-sm text-muted-2">{project.pages.length} key pages, mobile</p>
        </div>
        <Link href={`${base}/`} className={buttonClass("soft", "sm", "max-lg:hidden")}>
          Add page
        </Link>
      </div>

      {/* Desktop: table */}
      <div className="mt-6 hidden lg:block">
        <table className="w-full text-left text-[15px]">
          <thead>
            <tr className="text-[13px] text-muted">
              <th className="px-3 py-2 font-semibold">Page</th>
              <th className="px-3 py-2 font-semibold">Status</th>
              <th className="px-3 py-2 font-semibold">Loading (LCP)</th>
              <th className="px-3 py-2 font-semibold">Responsiveness (INP)</th>
              <th className="px-3 py-2 font-semibold">Stability (CLS)</th>
              <th className="px-3 py-2 font-semibold">Fix first</th>
              <th className="w-14 px-3 py-2">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {project.pages.map((page) => (
              <tr key={page.slug} className="group border-t border-line hover:bg-[#F7F8FB]">
                <th scope="row" className="px-3 py-4 font-bold">
                  <Link href={`${base}/${page.slug}/`} className="hover:underline">
                    {page.name}
                  </Link>
                </th>
                <td className="px-3 py-4">
                  <StatusChip status={page.status} />
                </td>
                <td className="px-3 py-4">{metricCell("lcp", page.lcp)}</td>
                <td className="px-3 py-4">{metricCell("inp", page.inp)}</td>
                <td className="px-3 py-4">{metricCell("cls", page.cls)}</td>
                <td className="px-3 py-4">{page.fixFirst}</td>
                <td className="px-3 py-4">
                  <Link
                    href={`${base}/${page.slug}/`}
                    aria-label={`Open ${page.name}`}
                    tabIndex={-1}
                    className="grid size-9 place-items-center rounded-full bg-fill group-hover:bg-fill-2"
                  >
                    <ChevronRight aria-hidden className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: one card per page */}
      <ul className="mt-5 flex flex-col gap-3 lg:hidden">
        {project.pages.map((page) => (
          <li key={page.slug}>
            <PageMobileCard page={page} href={`${base}/${page.slug}/`} />
          </li>
        ))}
      </ul>
      <Link href={`${base}/`} className={buttonClass("soft", "md", "mt-3 w-full lg:hidden")}>
        Add page
      </Link>
    </Card>
  );
}

function PageMobileCard({ page, href }: { page: Page; href: string }) {
  const rows: [string, ReactNode][] = [
    ["Status", <StatusChip key="s" status={page.status} />],
    ["Loading (LCP)", metricCell("lcp", page.lcp)],
    ["Responsiveness (INP)", metricCell("inp", page.inp)],
    ["Stability (CLS)", metricCell("cls", page.cls)],
    ["Fix first", page.fixFirst],
  ];
  return (
    <Link href={href} className="block rounded-[20px] p-4 ring-1 ring-line ring-inset hover:bg-[#F7F8FB]">
      <span className="flex items-center justify-between">
        <span className="text-[17px] font-bold">{page.name}</span>
        <span aria-hidden className="grid size-9 place-items-center rounded-full bg-fill">
          <ChevronRight className="size-4" />
        </span>
      </span>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[15px]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right">{v}</dd>
          </div>
        ))}
      </dl>
    </Link>
  );
}
