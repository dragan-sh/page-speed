"use client";

import { ArrowLeft, Check, Globe, PenLine, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { account } from "@/lib/data";
import { Button, buttonClass, Card, cx } from "./ui";

type Step = 1 | 2 | 3;

const GOALS = [
  { value: "Search ranking and sales", detail: "Test on mobile, like Google does" },
  { value: "Visitors on slow phones", detail: "Test on a mid-range phone and 3G" },
  { value: "Keep releases fast", detail: "Check after every release" },
];

const FOUND_PAGES = [
  { name: "Homepage", path: "/", note: "Template: home", checked: true },
  { name: "Product page", path: "/products/trail-shoe", note: "Stands in for 1,240 product pages", checked: true },
  { name: "Category page", path: "/collections/running", note: "Stands in for 38 category pages", checked: true },
  { name: "Checkout", path: "/checkout", note: "Key journey for sales", checked: true },
  { name: "Blog post", path: "/blog/how-to-choose", note: "Stands in for 64 blog posts", checked: false },
];

const STEPS = ["Your site", "Pages to watch", "First check"];

export function AddSiteWizard() {
  const [step, setStep] = useState<Step>(2);
  const [url, setUrl] = useState("acme-shop.com");
  const [goal, setGoal] = useState(GOALS[0].value);
  const [pages, setPages] = useState(FOUND_PAGES);
  const selected = pages.filter((p) => p.checked);

  const site = url.replace(/^https?:\/\//, "").replace(/\/$/, "") || "your site";

  return (
    <>
      <p className="mt-3 text-[17px] text-body lg:text-base">
        Step {step} of 3. It takes about 2 minutes to see your first results.
      </p>
      <ol className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-3" aria-label="Progress">
        {STEPS.map((label, i) => {
          const n = (i + 1) as Step;
          const done = n < step;
          const current = n === step;
          return (
            <li key={label} className="flex items-center gap-2 sm:gap-3" aria-current={current ? "step" : undefined}>
              {i > 0 && <span aria-hidden className="h-px w-2.5 bg-outline/50 sm:w-12" />}
              <span
                className={cx(
                  "grid size-7 place-items-center rounded-full text-[13px] font-bold",
                  done || current ? "bg-blue text-white" : "bg-white text-ink",
                )}
              >
                {done ? <Check aria-hidden className="size-4" strokeWidth={3} /> : n}
              </span>
              <span className={cx("text-sm whitespace-nowrap", current ? "font-semibold" : done ? "text-muted" : "text-muted")}>
                {label}
                {done && <span className="sr-only"> (done)</span>}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid grid-cols-1 items-start gap-4 lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        {step === 1 && (
          <Card>
            <h2 className="text-[17px] font-semibold lg:text-base">Tell us about your site</h2>
            <p className="mt-1 text-sm text-muted-2">We use this to find your key pages and pick the right test setup.</p>
            <label className="mt-6 block text-sm font-semibold" htmlFor="site-url">
              Website
            </label>
            <div className="mt-2 flex h-12 items-center gap-2.5 rounded-2xl px-4 ring-1 ring-outline ring-inset focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-blue">
              <Globe aria-hidden className="size-[18px] text-muted" strokeWidth={1.75} />
              <input
                id="site-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                inputMode="url"
                className="min-w-0 flex-1 bg-transparent outline-none"
              />
            </div>
            <fieldset className="mt-6">
              <legend className="text-sm font-semibold">What matters most</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {GOALS.map((g) => (
                  <label
                    key={g.value}
                    className={cx(
                      "flex cursor-pointer flex-col gap-1 rounded-2xl p-4 ring-inset has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue",
                      goal === g.value ? "bg-blue-soft ring-2 ring-blue" : "ring-1 ring-line hover:bg-fill",
                    )}
                  >
                    <input
                      type="radio"
                      name="goal"
                      value={g.value}
                      checked={goal === g.value}
                      onChange={() => setGoal(g.value)}
                      className="sr-only"
                    />
                    <span className="font-semibold">{g.value}</span>
                    <span className="text-[13px] text-muted-2">{g.detail}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-8 flex justify-end">
              <Button variant="blue" className="w-full sm:w-auto sm:min-w-48" onClick={() => setStep(2)} disabled={!url.trim()}>
                Find my pages
              </Button>
            </div>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <h2 className="text-[17px] font-semibold lg:text-base">Pick the pages to watch</h2>
            <p className="mt-1 text-sm text-muted-2">
              We found these on {site}. One page per template is enough, because similar pages behave alike.
            </p>
            <ul className="mt-3">
              {pages.map((p, i) => (
                <li key={p.path} className="border-t border-line first:border-t-0">
                  <label className="flex cursor-pointer items-center gap-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={p.checked}
                      onChange={() =>
                        setPages((all) => all.map((x, j) => (j === i ? { ...x, checked: !x.checked } : x)))
                      }
                      className="size-5 shrink-0 cursor-pointer"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{p.name}</span>
                      <span className="block font-mono text-[13px] break-all text-muted">{p.path}</span>
                    </span>
                    <span className="max-w-[45%] text-right text-sm text-muted-2">{p.note}</span>
                  </label>
                </li>
              ))}
            </ul>
            <Button
              variant="soft"
              className="mt-3 w-full lg:w-auto"
              onClick={() =>
                setPages((all) => [
                  ...all,
                  {
                    name: `Extra page ${all.length - FOUND_PAGES.length + 1}`,
                    path: `/page-${all.length + 1}`,
                    note: "Added by you",
                    checked: true,
                  },
                ])
              }
            >
              <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
              Add another page
            </Button>
            <div className="mt-5 flex items-center gap-4 rounded-2xl bg-blue-soft px-5 py-4">
              <p className="flex-1 text-[15px]">
                <strong className="font-bold">Test setup:</strong> Mobile phone, 4G, Frankfurt, weekly. Recommended for
                search ranking.
              </p>
              <Link
                href="/test/"
                aria-label="Change the test setup"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-white transition-colors hover:bg-ink hover:text-white"
              >
                <PenLine aria-hidden className="size-4" strokeWidth={1.75} />
              </Link>
            </div>
            <div className="mt-6 flex items-center justify-between gap-3">
              <Button variant="soft" onClick={() => setStep(1)} aria-label="Back" className="max-lg:size-12 max-lg:px-0 lg:min-w-40">
                <ArrowLeft aria-hidden className="size-5 lg:hidden" />
                <span className="max-lg:hidden">Back</span>
              </Button>
              <Button variant="blue" className="flex-1 lg:flex-none" onClick={() => setStep(3)} disabled={selected.length === 0}>
                Start first check ({selected.length} {selected.length === 1 ? "page" : "pages"})
              </Button>
            </div>
          </Card>
        )}

        {step === 3 && <FirstCheck site={site} pages={selected.map((p) => p.name)} />}

        <div className="flex flex-col gap-4 lg:gap-5">
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold lg:text-base">Your site</h2>
              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label="Edit your site"
                className="grid size-10 cursor-pointer place-items-center rounded-full bg-fill transition-colors hover:bg-ink hover:text-white"
              >
                <PenLine aria-hidden className="size-4" strokeWidth={1.75} />
              </button>
            </div>
            <dl className="mt-2">
              <dt className="text-[13px] text-muted-2">Website</dt>
              <dd className="font-bold">{site}</dd>
              <dt className="mt-3 border-t border-line pt-3 text-[13px] text-muted-2">What matters most</dt>
              <dd className="font-semibold">{goal}</dd>
            </dl>
          </Card>
          <section className="motion-card blue-card rounded-3xl p-6">
            <h2 className="text-[17px] font-semibold lg:text-base">What happens next</h2>
            <ol className="mt-2 list-inside list-decimal space-y-1.5 text-[15px] text-white/95 lg:text-sm">
              <li>
                We check the {selected.length} {selected.length === 1 ? "page" : "pages"}, about 2 minutes.
              </li>
              <li>You see what is slow and what to fix first.</li>
              <li>We check again every week and tell you if anything gets slower.</li>
            </ol>
          </section>
          <Card>
            <h2 className="text-[17px] font-semibold lg:text-base">Your plan</h2>
            <p className="mt-6 text-[40px] leading-none font-bold tracking-[-0.03em]">
              {selected.length} of {account.plan.limit}
            </p>
            <p className="mt-2 text-sm text-muted-2">weekly scans this will use</p>
            <div aria-hidden className="mt-4 h-2.5 rounded-full bg-fill-2">
              <div
                className="h-full min-w-2.5 rounded-full bg-blue"
                style={{ width: `${(selected.length / account.plan.limit) * 100}%` }}
              />
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

function FirstCheck({ site, pages }: { site: string; pages: string[] }) {
  const [elapsed, setElapsed] = useState(0);
  const perPage = 1400;
  const total = perPage * pages.length;
  const done = elapsed >= total;

  useEffect(() => {
    if (done) return;
    const start = performance.now() - elapsed;
    let frame = 0;
    const tick = (now: number) => {
      setElapsed(Math.min(total, now - start));
      if (now - start < total) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card>
      <h2 className="text-[17px] font-semibold lg:text-base">{done ? "Your first check is done" : "Running your first check"}</h2>
      <p className="mt-1 text-sm text-muted-2" aria-live="polite">
        {done
          ? `All ${pages.length} pages on ${site} were checked on mobile.`
          : `Checking ${pages.length} pages on ${site} from Frankfurt, on a 4G connection.`}
      </p>
      <ul className="mt-4">
        {pages.map((name, i) => {
          const p = Math.max(0, Math.min(1, (elapsed - i * perPage) / perPage));
          return (
            <li key={name} className="flex items-center gap-4 border-t border-line py-3.5 first:border-t-0">
              <span
                className={cx(
                  "grid size-7 shrink-0 place-items-center rounded-full",
                  p >= 1 ? "bg-blue text-white" : "bg-fill text-muted",
                )}
              >
                {p >= 1 ? <Check aria-hidden className="size-4" strokeWidth={3} /> : <span className="text-xs font-bold">{i + 1}</span>}
              </span>
              <span className="w-36 shrink-0 font-semibold sm:w-44">{name}</span>
              <span aria-hidden className="h-2.5 flex-1 rounded-full bg-fill-2">
                <span className="block h-full rounded-full bg-blue" style={{ width: `${p * 100}%` }} />
              </span>
              <span className="w-16 text-right text-sm text-muted-2">{p >= 1 ? "Done" : p > 0 ? "Checking" : "Waiting"}</span>
            </li>
          );
        })}
      </ul>
      <Link
        href="/projects/acme-shop/"
        aria-disabled={!done}
        className={buttonClass("blue", "md", cx("mt-6 w-full lg:w-auto lg:min-w-48", !done && "pointer-events-none opacity-40"))}
      >
        See the results
      </Link>
    </Card>
  );
}
