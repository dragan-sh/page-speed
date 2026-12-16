"use client";

import { ArrowRight, ChevronDown, Download, Plus, TriangleAlert, X } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { projects } from "@/lib/data";
import { buildReport, earlierReports, type Period, type Report, type Visitors } from "@/lib/reports";
import { Button, Card, CardTitle, cx, StatusChip } from "./ui";
import { useToast } from "./toast";
import { CountUp } from "./count-up";

function ReportPreview({ report }: { report: Report }) {
  return (
    <Card className="lg:px-6">
      <CardTitle sub="This is what people see when they open the link. They don't need an account.">Preview</CardTitle>
      <article className="mt-4 rounded-3xl bg-gradient-to-b from-[#f5f8ff] to-[#e8efff] p-4 sm:p-7">
        <header className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:justify-between">
          <div>
            <h3 className="text-[24px] leading-tight font-bold tracking-[-0.02em] sm:text-[26px]">{report.title}</h3>
            <p className="mt-1 text-sm text-muted">{report.range}</p>
          </div>
          <StatusChip status={report.status} />
        </header>
        <div className="mt-5 flex gap-4 rounded-3xl bg-white p-5 sm:px-5.5">
          <span
            aria-hidden
            className={cx(
              "grid size-11 shrink-0 place-items-center rounded-full",
              report.status === "passing" ? "bg-blue-soft text-blue" : "bg-ink text-white",
            )}
          >
            <TriangleAlert className="size-5" strokeWidth={1.75} />
          </span>
          <div>
            <p className="text-[21px] font-semibold">
              Overall: {report.status === "needs-work" ? "needs work" : report.status}
            </p>
            <p className="mt-1 text-[16px] leading-relaxed text-body">{report.overall}</p>
          </div>
        </div>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {report.tiles.map((t) => (
            <li key={t.label} className="flex items-center rounded-2xl bg-white px-4 py-3.5 sm:block sm:rounded-3xl sm:px-5 sm:py-4.5">
              <div className="flex-1">
                <p className="text-sm text-muted">{t.label}</p>
                <p className={cx("text-[13px] sm:hidden", t.strongNote ? "text-ink" : "text-muted")}>{t.note}</p>
              </div>
              <p className="text-[22px] font-bold tracking-[-0.02em] sm:mt-1 sm:text-[34px] sm:leading-tight"><CountUp value={t.value} /></p>
              <p className={cx("mt-0.5 text-[13px] max-sm:hidden", t.strongNote ? "text-ink" : "text-muted")}>{t.note}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-3xl bg-white px-5 py-5">
          <p className="text-[18px] font-semibold">{report.title.includes("monthly") ? "This month" : "This week"}</p>
          <ul className="mt-1 list-disc pl-5 text-[16px] leading-relaxed text-body marker:text-ink">
            {report.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <p className="mt-5 text-[13px] text-muted">Made with PageSpeedPilot. Numbers come from real visitors and our weekly lab checks.</p>
      </article>
    </Card>
  );
}

function EarlierReports({ onOpen, current }: { onOpen: (i: number) => void; current: number | null }) {
  return (
    <Card id="earlier-reports" className="scroll-mt-6 lg:px-6 lg:py-7">
      <h2 className="text-base font-semibold">Earlier reports</h2>
      <ul className="mt-4">
        {earlierReports.map((r, i) => (
          <li key={r.title} className="flex items-center gap-3 border-t border-line py-4 first:border-t-0">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{r.title}</p>
              <p className="text-sm text-muted">{r.detail}</p>
            </div>
            <StatusChip status={r.status} />
            <button
              type="button"
              onClick={() => onOpen(i)}
              aria-pressed={current === i}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 px-2 text-[15px] font-medium text-blue hover:underline"
            >
              {current === i ? "Showing" : "Open"}
              <span className="sr-only"> {r.title}</span>
              <ArrowRight aria-hidden className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  const id = useId();
  return (
    <div className="mt-4 first:mt-0">
      <label htmlFor={id} className="text-[15px] font-medium lg:text-sm">
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-12 w-full cursor-pointer appearance-none rounded-2xl bg-white pr-10 pl-4 text-[16px] ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-blue lg:text-[15px]"
        >
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2" />
      </div>
    </div>
  );
}

function Toggle({ checked, onChange, label, sub }: { checked: boolean; onChange: (v: boolean) => void; label: string; sub: string }) {
  const id = useId();
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1">
        <p id={id} className="font-semibold">
          {label}
        </p>
        <p className="text-[13px] text-muted">{sub}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={() => onChange(!checked)}
        className={cx("relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors", checked ? "bg-blue" : "bg-track")}
      >
        <span className={cx("absolute top-1 size-5 rounded-full bg-white shadow transition-[left]", checked ? "left-6" : "left-1")} />
      </button>
    </div>
  );
}

function ShareCard({ reportId }: { reportId: string }) {
  const toast = useToast();
  const [on, setOn] = useState(true);
  const link = `pagespeedpilot.com/r/${reportId}`;
  return (
    <Card className="lg:px-6">
      <h2 className="text-base font-semibold">Share</h2>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <input
          readOnly
          aria-label="Report link"
          value={on ? link : "Link turned off"}
          onFocus={(e) => e.currentTarget.select()}
          className={cx("min-h-12 flex-1 rounded-2xl bg-white px-4 text-[15px] ring-1 ring-line ring-inset outline-none", !on && "text-muted")}
        />
        <Button
          variant="blue"
          size="sm"
          disabled={!on}
          className="min-h-12 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-10 sm:self-center sm:px-12"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(`https://${link}`);
            } catch {
              /* Still confirm: the link is shown in the field. */
            }
            toast.show({ title: "Link copied", detail: "Anyone with the link can view this report." });
          }}
        >
          Copy link
        </Button>
      </div>
      <div className="mt-4 border-t border-line pt-4">
        <Toggle
          checked={on}
          onChange={(v) => {
            setOn(v);
            toast.show({ title: v ? "Link turned on" : "Link turned off", detail: v ? "People with the link can view the report again." : "The link no longer opens the report." });
          }}
          label="Anyone with the link can view"
          sub="No login needed. You can turn the link off at any time."
        />
      </div>
      <Button
        variant="soft"
        className="mt-6 w-full sm:w-auto"
        onClick={() =>
          toast.show({
            title: "Preparing PDF",
            progressMs: 1800,
            doneTitle: "PDF ready",
            doneDetail: "In the full product the download starts here. This showcase has no files to download.",
          })
        }
      >
        <Download aria-hidden className="size-4" />
        Download PDF
      </Button>
    </Card>
  );
}

function ScheduleCard() {
  const toast = useToast();
  const [weekly, setWeekly] = useState(true);
  const [people, setPeople] = useState(["marek@acme-shop.com", "ceo@acme-shop.com"]);
  const [adding, setAdding] = useState(false);

  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("email") || "").trim();
    if (value && !people.includes(value)) setPeople([...people, value]);
    setAdding(false);
  }

  return (
    <Card className="lg:px-6">
      <h2 className="text-base font-semibold">Schedule</h2>
      <div className="mt-5">
        <Toggle checked={weekly} onChange={setWeekly} label="Send every week" sub="Emailed on Mondays at 9:00" />
      </div>
      <p className="mt-6 text-[15px] font-medium lg:text-sm">Recipients</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {people.map((p) => (
          <li key={p} className="inline-flex min-h-9 items-center gap-1 rounded-full bg-fill py-1 pr-1.5 pl-3 text-[15px]">
            {p}
            <button
              type="button"
              aria-label={`Remove ${p}`}
              onClick={() => setPeople(people.filter((x) => x !== p))}
              className="grid size-6 cursor-pointer place-items-center rounded-full hover:bg-fill-2"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </li>
        ))}
        <li>
          {adding ? (
            <form onSubmit={add} className="flex gap-1.5">
              <input
                name="email"
                type="email"
                autoFocus
                required
                placeholder="name@company.com"
                aria-label="Email address"
                className="min-h-9 w-52 rounded-full bg-white px-3 text-[15px] ring-1 ring-blue ring-inset outline-none"
              />
              <button type="submit" className="min-h-9 cursor-pointer rounded-full bg-ink px-3 text-sm font-semibold text-white">
                Add
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-dashed border-outline px-3 text-[15px] hover:bg-fill"
            >
              <Plus aria-hidden className="size-4" />
              Add
            </button>
          )}
        </li>
      </ul>
      <Button
        variant="dark"
        size="sm"
        className="mt-6 w-full sm:w-auto sm:min-w-40"
        onClick={() =>
          toast.show({
            title: "Schedule saved",
            detail: weekly
              ? `The report goes to ${people.length} ${people.length === 1 ? "person" : "people"} every Monday at 9:00.`
              : "Weekly emails are off. The link still works.",
          })
        }
      >
        Save schedule
      </Button>
    </Card>
  );
}

export function ReportsScreen() {
  const [site, setSite] = useState("acme-shop");
  const [period, setPeriod] = useState<Period>("7d");
  const [visitors, setVisitors] = useState<Visitors>("mobile");
  const [earlier, setEarlier] = useState<number | null>(null);
  const report = earlier !== null ? earlierReports[earlier].report : buildReport(site, period, visitors);
  const live = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setEarlier(null);
  };

  const settings = (
    <Card className="lg:px-6">
      <h2 className="mb-4 text-base font-semibold">Report settings</h2>
      <Select label="Report for" value={site} onChange={live(setSite)}>
        {projects.map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.name}
          </option>
        ))}
      </Select>
      <Select label="Period" value={period} onChange={live((v: string) => setPeriod(v as Period))}>
        <option value="7d">Last 7 days</option>
        <option value="30d">Last 30 days</option>
      </Select>
      <Select label="Visitors" value={visitors} onChange={live((v: string) => setVisitors(v as Visitors))}>
        <option value="mobile">Mobile</option>
        <option value="desktop">Desktop</option>
      </Select>
    </Card>
  );

  return (
    <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
      <div className="flex flex-col gap-5">
        <div aria-live="polite">
          <ReportPreview report={report} />
        </div>
        <EarlierReports current={earlier} onOpen={(i) => setEarlier(earlier === i ? null : i)} />
      </div>
      <div className="flex flex-col gap-5">
        {settings}
        <ShareCard reportId={report.id} />
        <ScheduleCard />
      </div>
    </div>
  );
}
