"use client";

import { Check, Info, Loader2 } from "lucide-react";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import type { Release } from "@/lib/data";
import { releaseSlug } from "@/lib/releases";
import { buttonClass, Card, CardTitle, Chip, cx } from "./ui";

export function dayDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  const weekday = d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
  const day = d.getUTCDate();
  const month = d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
  return `${weekday} ${day} ${month}`;
}

type Row = Release & { checking?: boolean; label?: string };

export function EffectChip({ effect, checking }: { effect?: Release["effect"]; checking?: boolean }) {
  if (checking)
    return (
      <Chip tone="grey" dot={false}>
        <Loader2 aria-hidden className="size-3 animate-spin" />
        Checking
      </Chip>
    );
  if (effect === "slower") return <Chip tone="dark">Slower</Chip>;
  if (effect === "faster") return <Chip tone="blue">Faster</Chip>;
  return <Chip tone="grey">No change</Chip>;
}

function title(r: Row) {
  return r.title ? `${r.name}, ${r.title}` : r.name;
}

function CompareLink({ base, r, className }: { base: string; r: Row; className?: string }) {
  if (r.checking)
    return (
      <span className={cx(buttonClass("soft", "sm", "pointer-events-none text-muted"), className)} aria-disabled>
        Results in about 2 min
      </span>
    );
  return (
    <Link href={`${base}${releaseSlug(r.name)}/`} className={cx(buttonClass("soft", "sm"), className)}>
      Compare<span className="sr-only"> {r.name}</span>
    </Link>
  );
}

const field =
  "mt-2 w-full rounded-2xl bg-white px-4 py-3 text-[17px] ring-1 ring-line ring-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-blue lg:text-[15px]";

export function ReleasesScreen({
  releases,
  projectSlug,
  pageCount,
}: {
  releases: Release[];
  projectSlug: string;
  pageCount: number;
}) {
  const base = `/projects/${projectSlug}/releases/`;
  const [rows, setRows] = useState<Row[]>(() => [...releases].reverse());
  const [saved, setSaved] = useState<{ name: string; checked: boolean } | null>(null);
  const nextName = suggestNext(releases);
  const id = useId();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || nextName).trim();
    const changed = String(data.get("changed") || "").trim();
    const check = data.get("check") === "on";
    setRows((all) => [
      {
        name,
        date: "2026-12-10",
        title: changed ? shorten(changed) : undefined,
        checking: check,
        effect: "none",
        biggestChange: check ? "Checking now" : "Measured on Monday's check",
      },
      ...all.filter((r) => r.name !== name),
    ]);
    setSaved({ name, checked: check });
    e.currentTarget.reset();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      {saved && (
        <Card role="status" className="mt-6 flex items-center gap-5 py-5 lg:px-6">
          <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-soft text-blue">
            <Check className="size-5" strokeWidth={2} />
          </span>
          <p className="text-[19px] leading-snug lg:text-[17px]">
            <strong className="font-semibold">Release {saved.name} saved.</strong>{" "}
            {saved.checked
              ? `Checking ${pageCount} pages now; results in about 2 minutes.`
              : "We will measure its effect on Monday's check."}
          </p>
        </Card>
      )}

      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <Card className="lg:px-6 xl:min-h-full">
          <CardTitle sub="Each release is compared with the week before it. Mobile, loading speed.">Releases</CardTitle>
          {rows.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-fill px-5 py-6 text-body">
              No releases yet. Add one when something changes on the site, and we will show what it did to speed.
            </p>
          ) : (
            <>
              <table className="mt-5 w-full text-left max-lg:hidden">
                <thead className="text-[13px] text-muted">
                  <tr className="border-b border-line">
                    <th className="px-3 pb-2 font-medium">Release</th>
                    <th className="px-3 pb-2 font-medium">Date</th>
                    <th className="px-3 pb-2 font-medium">Effect</th>
                    <th className="px-3 pb-2 font-medium">Biggest change</th>
                    <th className="px-3 pb-2">
                      <span className="sr-only">Compare</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.name} className="border-b border-line last:border-0">
                      <td className="px-3 py-3.5 font-semibold">{title(r)}</td>
                      <td className="px-3 py-3.5 whitespace-nowrap">{dayDate(r.date)}</td>
                      <td className="px-3 py-3.5">
                        <EffectChip effect={r.effect} checking={r.checking} />
                      </td>
                      <td className="px-3 py-3.5">{r.biggestChange}</td>
                      <td className="py-3.5 pl-3 text-right">
                        <CompareLink base={base} r={r} className="2xl:min-w-40" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <ul className="mt-4 flex flex-col gap-2.5 lg:hidden">
                {rows.map((r) => (
                  <li key={r.name} className="rounded-3xl p-4 ring-1 ring-line ring-inset">
                    <h3 className="text-[17px] font-semibold">{title(r)}</h3>
                    <dl className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-[15px]">
                      <dt className="text-muted">Date</dt>
                      <dd className="text-right">{dayDate(r.date)}</dd>
                      <dt className="text-muted">Effect</dt>
                      <dd className="text-right">
                        <EffectChip effect={r.effect} checking={r.checking} />
                      </dd>
                      <dt className="self-start text-muted">Biggest change</dt>
                      <dd className="text-right">{r.biggestChange}</dd>
                    </dl>
                    <CompareLink base={base} r={r} className="mt-5 min-h-12 w-full text-[15px]" />
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <Card id="add-release" className="scroll-mt-6 lg:px-6">
          <CardTitle sub="Mark when something changed on the site. We'll check every page right after, so you can see the effect.">
            Add a release
          </CardTitle>
          <form onSubmit={onSubmit} className="mt-5">
            <label htmlFor={`${id}-name`} className="text-[15px] font-medium lg:text-sm">
              Name
            </label>
            <input id={`${id}-name`} name="name" defaultValue={nextName} required className={field} />
            <label htmlFor={`${id}-live`} className="mt-5 block text-[15px] font-medium lg:text-sm">
              Went live
            </label>
            <input id={`${id}-live`} name="live" defaultValue="Today, 15:30" className={field} />
            <label htmlFor={`${id}-changed`} className="mt-5 block text-[15px] font-medium lg:text-sm">
              What changed (optional)
            </label>
            <textarea
              id={`${id}-changed`}
              name="changed"
              rows={3}
              defaultValue="New image gallery on product pages, updated cookie banner."
              className={cx(field, "resize-y")}
            />
            <label className="mt-4 flex cursor-pointer items-center gap-3 text-[15px]">
              <input type="checkbox" name="check" defaultChecked className="size-5 accent-blue" />
              Check all {pageCount} pages now (uses {pageCount} scans)
            </label>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="reset" className={buttonClass("soft")}>
                Cancel
              </button>
              <button type="submit" className={buttonClass("dark")}>
                Save and check
              </button>
            </div>
          </form>
          <p className="mt-4 flex gap-3 rounded-2xl bg-blue-soft px-4 py-3.5 text-sm text-body">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            <span>
              <Link href="/integrations/" className="hover:underline">
                Connect GitHub, Netlify or a webhook
              </Link>{" "}
              to add releases automatically.
            </span>
          </p>
        </Card>
      </div>
    </>
  );
}

function suggestNext(releases: Release[]) {
  const versions = releases.map((r) => r.name.match(/^v(\d+)\.(\d+)$/)).filter((m) => m !== null);
  const last = versions[versions.length - 1];
  return last ? `v${last[1]}.${Number(last[2]) + 1}` : "v1.0";
}

function shorten(text: string) {
  const first = text.split(/[,.]/)[0].trim();
  return first.length > 32 ? `${first.slice(0, 30).trim()}…` : first.charAt(0).toLowerCase() + first.slice(1);
}
