"use client";

import { AlertTriangle, ChevronRight, FileText, RefreshCw, Search, Tag, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { projects } from "@/lib/data";
import { search, type SearchItem, type SearchKind } from "@/lib/search";
import { Select } from "./controls";
import { PageHeading } from "./project";
import { buttonClass, Card, cx, StatusChip } from "./ui";

const KINDS: { id: "all" | SearchKind; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pages", label: "Pages" },
  { id: "scans", label: "Scans" },
  { id: "releases", label: "Releases" },
  { id: "alerts", label: "Alerts" },
];

const ICONS: Record<SearchKind, LucideIcon> = { pages: FileText, scans: RefreshCw, releases: Tag, alerts: AlertTriangle };
const SUGGESTIONS = ["checkout", "v2.14", "product", "acme.de"];

export function SearchScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q")?.trim() ?? "";
  const [kind, setKind] = useState<"all" | SearchKind>("all");
  const [site, setSite] = useState("all");

  const inSite = search(q).filter((r) => site === "all" || r.site === site);
  const count = (k: SearchKind | "all") => (k === "all" ? inSite.length : inSite.filter((r) => r.kind === k).length);
  const shown = inSite.filter((r) => kind === "all" || r.kind === kind);
  const sites = new Set(inSite.map((r) => r.site)).size;
  const left = shown.filter((r) => r.kind === "pages" || r.kind === "scans");
  const right = shown.filter((r) => r.kind === "releases" || r.kind === "alerts");
  const looksLikeUrl = /\.[a-z]{2,}/i.test(q) && !/\s/.test(q);

  return (
    <>
      <PageHeading
        title={q ? `Results for “${q}”` : "Search"}
        description={
          q ? `${inSite.length} result${inSite.length === 1 ? "" : "s"}${inSite.length ? ` across ${sites} site${sites === 1 ? "" : "s"}` : ""}.` : "Find any page, scan, release or alert."
        }
      />

      <form
        role="search"
        className="mt-5 flex h-14 max-w-[720px] items-center gap-3 rounded-full bg-white px-5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-blue lg:hidden"
        onSubmit={(e) => {
          e.preventDefault();
          const value = new FormData(e.currentTarget).get("q");
          router.push(`/search/?q=${encodeURIComponent(String(value ?? ""))}`);
        }}
      >
        <Search aria-hidden className="size-5 text-muted" strokeWidth={1.75} />
        <label htmlFor="page-search" className="sr-only">
          Search
        </label>
        <input
          key={q}
          id="page-search"
          name="q"
          defaultValue={q}
          placeholder="Search scans, projects, URLs..."
          className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted"
        />
      </form>

      {!q ? (
        <Card className="mt-6">
          <p className="font-semibold">Try one of these</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <Link key={s} href={`/search/?q=${encodeURIComponent(s)}`} className={buttonClass("soft", "sm")}>
                {s}
              </Link>
            ))}
          </div>
        </Card>
      ) : (
        <>
          <div className="mt-6 flex gap-3 max-lg:grid max-lg:grid-cols-2">
            <nav aria-label="Result types" className="hidden lg:block">
              <ul className="inline-flex gap-1 rounded-full bg-white p-1.5">
                {KINDS.map((k) => (
                  <li key={k.id}>
                    <button
                      type="button"
                      aria-pressed={kind === k.id}
                      onClick={() => setKind(k.id)}
                      className={cx(
                        "min-h-10 cursor-pointer rounded-full px-[18px] text-[15px] font-medium transition-colors",
                        kind === k.id ? "bg-ink font-semibold text-white" : "text-ink-2 hover:bg-fill",
                      )}
                    >
                      {k.label} {count(k.id)}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <PillSelect label="Result type" value={kind} onChange={(v) => setKind(v as typeof kind)} className="lg:hidden">
              {KINDS.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.label} {count(k.id)}
                </option>
              ))}
            </PillSelect>
            <PillSelect label="Site" value={site} onChange={setSite} className="lg:ml-auto lg:w-[180px]">
              <option value="all">All sites</option>
              {projects.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </PillSelect>
          </div>

          {shown.length === 0 ? (
            <Card className="mt-5">
              <p className="text-lg font-semibold">Nothing matches “{q}”{site !== "all" && " on this site"}.</p>
              <p className="mt-1 text-muted">Check the spelling, or search for a page address, a release like v2.14, or a site name.</p>
              {looksLikeUrl && (
                <Link href="/test/" className={buttonClass("blue", "md", "mt-5 max-sm:w-full")}>
                  Test {q} now
                </Link>
              )}
            </Card>
          ) : (
            <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
              {left.length > 0 && (
                <Card className={cx(!right.length && "xl:col-span-2")}>
                  <Group title="Pages" items={left.filter((r) => r.kind === "pages")} q={q} />
                  <Group title="Scans" items={left.filter((r) => r.kind === "scans")} q={q} />
                </Card>
              )}
              {right.length > 0 && (
                <Card className={cx(!left.length && "xl:col-span-2")}>
                  <Group title="Releases and alerts" items={right} q={q} />
                  <p className="mt-4 flex items-center gap-3 rounded-2xl bg-blue-soft px-4 py-3 text-sm text-ink-2">
                    <Search aria-hidden className="size-4" />
                    <span>
                      Tip: type a URL to{" "}
                      <Link href="/test/" className="font-medium text-blue underline-offset-2 hover:underline">
                        test it right away
                      </Link>
                      .
                    </span>
                  </p>
                </Card>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}

function PillSelect({
  label,
  value,
  onChange,
  children,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Select label={label} value={value} onChange={onChange} className={cx("mt-0! [&>label]:sr-only [&>div]:mt-0 [&_select]:rounded-full [&_select]:ring-0 [&_select]:min-h-[52px]", className)}>
      {children}
    </Select>
  );
}

function Group({ title, items, q }: { title: string; items: SearchItem[]; q: string }) {
  if (!items.length) return null;
  return (
    <section className="mb-6 last:mb-0">
      <h2 className="text-base font-semibold">{title}</h2>
      <ul className="mt-3">
        {items.map((item, i) => {
          const Icon = ICONS[item.kind];
          return (
            <li key={item.href + item.label} style={{ "--i": i } as CSSProperties} className="motion-fade">
              <Link
                href={item.href}
                className="group grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 rounded-2xl p-3 transition-colors hover:bg-fill max-sm:grid-cols-[44px_1fr_auto]"
              >
                <span aria-hidden className="grid size-11 place-items-center rounded-full bg-fill group-hover:bg-white">
                  <Icon className="size-[18px]" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 max-sm:col-span-3 max-sm:row-start-2">
                  <span className="block font-semibold break-words">
                    <Highlight text={item.label} q={q} />
                  </span>
                  <span className="block text-sm text-muted">{item.sub}</span>
                </span>
                <span className="flex items-center gap-3 max-sm:col-start-3 max-sm:row-start-1">
                  {item.status && <StatusChip status={item.status} />}
                  <ChevronRight aria-hidden className="size-5" strokeWidth={1.75} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Highlight({ text, q }: { text: string; q: string }) {
  const lower = text.toLowerCase();
  const needle = q.toLowerCase();
  const parts: ReactNode[] = [];
  let at = 0;
  let found = lower.indexOf(needle);
  while (needle && found !== -1) {
    parts.push(<Fragment key={`t${at}`}>{text.slice(at, found)}</Fragment>);
    parts.push(
      <mark key={`m${found}`} className="rounded-sm bg-blue-soft text-blue">
        {text.slice(found, found + needle.length)}
      </mark>,
    );
    at = found + needle.length;
    found = lower.indexOf(needle, at);
  }
  parts.push(<Fragment key="end">{text.slice(at)}</Fragment>);
  return <>{parts}</>;
}
