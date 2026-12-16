"use client";

import { ChevronDown, ChevronUp, Globe, Info } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { adHocTest, cleanUrl, PROFILES, type ProfileValue } from "@/lib/adhoc";
import { recentTests, type OneOffTest } from "@/lib/data";
import { formatMetric } from "@/lib/metrics";
import { useToast } from "./toast";
import { Button, buttonClass, Card, cx, StatusChip } from "./ui";

type Running = { url: string; profile: ProfileValue; startedAt: number; durationMs: number; queued: boolean };

export function resultHref(test: OneOffTest, profile?: ProfileValue) {
  const known = recentTests.some((t) => t.id === test.id);
  return known
    ? `/test/result/?id=${encodeURIComponent(test.id)}`
    : `/test/result/?url=${encodeURIComponent(test.url)}&as=${profile ?? "mobile"}`;
}

export function TestUrl() {
  const toast = useToast();
  const [url, setUrl] = useState("competitor-shop.com/checkout");
  const [profile, setProfile] = useState<ProfileValue>("mobile");
  const [advancedOpen, setAdvancedOpen] = useState(true);
  // Start with the competitor test from the design already part-way through.
  const [running, setRunning] = useState<Running | null>(() => ({
    url: "competitor-shop.com/checkout",
    profile: "mobile",
    startedAt: typeof performance === "undefined" ? 0 : performance.now() - 3500,
    durationMs: 10000,
    queued: true,
  }));
  const [progress, setProgress] = useState(0.35);
  const [recent, setRecent] = useState<(OneOffTest & { profile?: ProfileValue })[]>(recentTests);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - running.startedAt) / running.durationMs);
      setProgress(p);
      if (p < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        const result = { ...adHocTest(running.url, running.profile), profile: running.profile };
        setRecent((all) => [result, ...all.filter((t) => t.url !== result.url || t.tested !== "Just now")]);
        setRunning(null);
        toast.show({ title: "Test finished", detail: `${result.url} loaded in ${formatMetric("lcp", result.lcp)}.` });
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, toast]);

  function start() {
    const clean = cleanUrl(url);
    if (!clean) return;
    setUrl(clean);
    setProgress(0);
    setRunning({ url: clean, profile, startedAt: performance.now(), durationMs: 7000, queued: false });
  }

  // Shown in "real" seconds: a full test takes about a minute.
  const remaining = running ? Math.max(5, Math.round(((1 - progress) * 60) / 5) * 5) : 0;
  const profileLabel = (v: ProfileValue) => PROFILES.find((p) => p.value === v)!.label;

  return (
    <>
      <form
        className="motion-card blue-card on-blue mt-6 rounded-3xl p-6 sm:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          start();
        }}
      >
        <h2 className="text-[17px] font-semibold">Test any page</h2>
        <p className="mt-1 text-[15px] text-white/88 lg:text-sm">A one-off check of any page, yours or a competitor&apos;s. Uses 1 scan.</p>
        <div className="mt-5 flex items-center gap-3 rounded-full bg-white p-1.5 pl-5 text-ink focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-white lg:p-1.5 lg:pl-6">
          <Globe aria-hidden className="size-5 shrink-0 text-muted" strokeWidth={1.75} />
          <label htmlFor="test-url" className="sr-only">
            Page address
          </label>
          <input
            id="test-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            inputMode="url"
            placeholder="example.com/page"
            className="h-12 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted"
          />
          <button type="submit" className={buttonClass("dark", "md", "min-w-40 max-lg:hidden")}>
            Run test
          </button>
        </div>
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
          <span id="test-as" className="text-[15px] font-semibold lg:text-sm">
            Test as
          </span>
          <div role="radiogroup" aria-labelledby="test-as" className="flex w-fit gap-1 rounded-full bg-white/16 p-1 max-lg:hidden">
            {PROFILES.map((p) => (
              <button
                key={p.value}
                type="button"
                role="radio"
                aria-checked={profile === p.value}
                onClick={() => setProfile(p.value)}
                className={cx(
                  "min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold whitespace-nowrap",
                  profile === p.value ? "bg-white text-ink" : "text-white hover:bg-white/15",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <label className="relative lg:hidden">
            <span className="sr-only">Test as</span>
            <select
              value={profile}
              onChange={(e) => setProfile(e.target.value as ProfileValue)}
              className="h-14 w-full appearance-none rounded-full bg-white pr-12 pl-6 text-lg font-semibold text-ink"
            >
              {PROFILES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-6 size-5 -translate-y-1/2 text-ink" />
          </label>
          <button type="submit" className={buttonClass("dark", "md", "mt-2 w-full lg:hidden")}>
            Run test
          </button>
        </div>
      </form>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-5 lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <Card>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
            <div className="flex-1">
              <h2 className="text-[17px] font-semibold lg:text-base">Advanced settings</h2>
              <p className="mt-1 text-sm text-muted-2">Change how the test runs. Most people can leave these as they are.</p>
            </div>
            <Button
              variant="soft"
              onClick={() => setAdvancedOpen((o) => !o)}
              aria-expanded={advancedOpen}
              aria-controls="advanced"
              className="w-full lg:w-auto lg:min-w-40"
            >
              {advancedOpen ? <ChevronUp aria-hidden className="size-4" /> : <ChevronDown aria-hidden className="size-4" />}
              {advancedOpen ? "Hide" : "Show"}
            </Button>
          </div>
          {advancedOpen && (
            <div id="advanced" className="mt-4 grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
              <Field label="Test location" options={["Frankfurt, Germany", "London, UK", "Virginia, USA", "Singapore"]} />
              <Field label="Device" options={["Mid-range phone (Moto G)", "High-end phone (Pixel 9)", "Desktop"]} />
              <Field label="Connection" options={["4G (9 Mbps)", "3G (1.6 Mbps)", "Broadband (40 Mbps)"]} />
              <Field label="Screen size" pro options={["412 × 915"]} />
              <Field label="Login for protected pages" pro options={["Not set"]} />
              <Field label="Cookies" pro options={["None"]} />
            </div>
          )}
        </Card>

        <Card className="h-fit">
          <h2 className="text-[17px] font-semibold lg:text-base">Testing now</h2>
          {running ? (
            <div aria-live="polite">
              <p className="mt-5 text-[17px] font-bold break-all">{running.url}</p>
              <p className="text-sm text-muted-2">{profileLabel(running.profile).replace("Europe", "Frankfurt")}</p>
              <div
                role="progressbar"
                aria-label={`Testing ${running.url}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                className="mt-4 h-2.5 rounded-full bg-fill-2"
              >
                <div className="h-full rounded-full bg-blue" style={{ width: `${progress * 100}%` }} />
              </div>
              <p className="mt-3 flex justify-between text-sm">
                <span>{running.queued && progress < 0.5 ? "2nd in queue" : "Testing"}</span>
                <strong className="font-semibold">about {remaining} seconds</strong>
              </p>
              <p className="mt-4 flex gap-2.5 rounded-2xl bg-blue-soft p-4 text-[13px]">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
                You can leave this page. We&apos;ll put the result in Recent tests and send you a notification.
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-2">
              Nothing running. Enter an address above and press Run test. Finished results land in Recent tests.
            </p>
          )}
        </Card>
      </div>

      <Card className="mt-4 lg:mt-5">
        <h2 className="text-[17px] font-semibold lg:text-base">Recent tests</h2>
        <p className="mt-1 text-sm text-muted-2">Kept for 30 days</p>
        <table className="mt-5 w-full text-left text-[15px] max-lg:hidden">
          <thead>
            <tr className="text-[13px] text-muted">
              <th className="px-3 py-2 font-semibold">Page</th>
              <th className="px-3 py-2 font-semibold">Device</th>
              <th className="px-3 py-2 font-semibold">Status</th>
              <th className="px-3 py-2 font-semibold">Loading</th>
              <th className="px-3 py-2 font-semibold">Tested</th>
              <th className="px-3 py-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {recent.map((t, i) => (
              <tr key={`${t.id}-${i}`} className="border-t border-line">
                <th scope="row" className="px-3 py-3 font-bold">
                  {t.url}
                </th>
                <td className="px-3 py-3">{t.device}</td>
                <td className="px-3 py-3">
                  <StatusChip status={t.status} />
                </td>
                <td className="px-3 py-3 font-bold tabular-nums">{formatMetric("lcp", t.lcp)}</td>
                <td className="px-3 py-3">{t.tested}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center justify-end gap-4">
                    <Link href={resultHref(t, t.profile)} className="font-semibold text-blue hover:underline">
                      Open result<span className="sr-only"> for {t.url}</span>
                    </Link>
                    <TrackButton url={t.url} onTrack={(m) => toast.show(m)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="mt-4 flex flex-col gap-3 lg:hidden">
          {recent.map((t, i) => (
            <li key={`${t.id}-${i}`} className="rounded-[20px] p-4 ring-1 ring-line ring-inset">
              <p className="text-[17px] font-bold break-all">{t.url}</p>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[15px]">
                <Row k="Device" v={t.device} />
                <Row k="Status" v={<StatusChip status={t.status} />} />
                <Row k="Loading" v={<strong className="tabular-nums">{formatMetric("lcp", t.lcp)}</strong>} />
                <Row k="Tested" v={t.tested} />
              </dl>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Link href={resultHref(t, t.profile)} className={buttonClass("soft", "md")}>
                  Open result
                </Link>
                <TrackButton url={t.url} onTrack={(m) => toast.show(m)} className="bg-ink! text-white!" />
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <>
      <dt className="text-muted">{k}</dt>
      <dd className="flex justify-end text-right">{v}</dd>
    </>
  );
}

function TrackButton({
  url,
  onTrack,
  className,
}: {
  url: string;
  onTrack: (m: { title: string; detail: string }) => void;
  className?: string;
}) {
  const [tracked, setTracked] = useState(false);
  return (
    <Button
      variant="soft"
      size="sm"
      aria-pressed={tracked}
      className={cx("max-lg:min-h-12 max-lg:text-[15px]", className)}
      onClick={() => {
        setTracked(true);
        onTrack({ title: "Added to your weekly checks", detail: `${url} is now checked every Monday at 06:00.` });
      }}
    >
      {tracked ? "Tracked weekly" : "Track every week"}
    </Button>
  );
}

function Field({ label, options, pro }: { label: string; options: string[]; pro?: boolean }) {
  const id = `field-${label.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 text-[15px] font-semibold lg:text-sm">
        {label}
        {pro && <span className="rounded-full bg-blue-soft px-2 py-0.5 text-[11px] font-bold text-blue">Pro</span>}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          disabled={pro}
          className={cx(
            "h-12 w-full appearance-none rounded-2xl bg-white pr-10 pl-4 text-[15px] ring-1 ring-line ring-inset",
            pro ? "cursor-not-allowed text-muted" : "cursor-pointer",
          )}
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2" />
      </div>
      {pro && <span className="sr-only">Available on the Pro plan</span>}
    </div>
  );
}
