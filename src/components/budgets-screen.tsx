"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Project } from "@/lib/data";
import { Avatar, SavedBanner, Toggle } from "./controls";
import { ProjectHeader } from "./project";
import { CountUp } from "./count-up";
import { useToast } from "./toast";
import { Button, buttonClass, Card, CardTitle, cx } from "./ui";

type Limits = { lcp: number; inp: number; cls: number; score: number };

const GOALS: { id: string; title: string; about: string; limits: Limits }[] = [
  {
    id: "cwv",
    title: "Pass Google's Core Web Vitals",
    about: "Recommended for SEO. Uses Google's good limits.",
    limits: { lcp: 2.5, inp: 200, cls: 0.1, score: 80 },
  },
  {
    id: "fast",
    title: "Faster than most sites",
    about: "Stricter limits for shops where speed drives sales.",
    limits: { lcp: 2.0, inp: 150, cls: 0.05, score: 90 },
  },
  { id: "custom", title: "Custom", about: "Set your own limits, including Lighthouse scores.", limits: { lcp: 3.0, inp: 250, cls: 0.15, score: 70 } },
];

const PEOPLE = [
  { initials: "JD", name: "Jane (you)", role: "Marketing lead" },
  { initials: "MK", name: "Marek", role: "Developer" },
  { initials: "OL", name: "Ola", role: "Content" },
];

type Exception = { page: string; lcp: number };

function LimitRow({
  metric,
  verb,
  value,
  unit,
  step,
  onChange,
  tail,
}: {
  metric: string;
  verb: string;
  value: number;
  unit?: string;
  step: number;
  onChange: (v: number) => void;
  tail: string;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-2.5 gap-y-2 border-t border-line py-4 text-[17px] first:border-t-0 lg:text-base">
      <span>Alert me when</span>
      <span className="rounded-full bg-fill px-3 py-1 font-semibold">{metric}</span>
      <span>{verb}</span>
      <label className="relative">
        <span className="sr-only">
          {metric} limit{unit ? ` in ${unit}` : ""}
        </span>
        <input
          type="number"
          inputMode="decimal"
          step={step}
          min={0}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="min-h-11 w-24 rounded-2xl bg-white pr-8 pl-3 ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-blue"
        />
        {unit && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted">{unit}</span>}
      </label>
      <span>{tail}</span>
    </li>
  );
}

export function BudgetsScreen({ project }: { project: Project }) {
  const toast = useToast();
  const [goal, setGoal] = useState("cwv");
  const [limits, setLimits] = useState<Limits>(GOALS[0].limits);
  const [warn, setWarn] = useState(true);
  const [people, setPeople] = useState(PEOPLE.map(() => true));
  const [channels, setChannels] = useState({ email: true, slack: true, teams: false, back: true, weekly: true });
  const [exceptions, setExceptions] = useState<Exception[]>([{ page: "Checkout", lcp: 2.0 }]);
  const [editing, setEditing] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);

  const set = (k: keyof Limits) => (v: number) => {
    setLimits((l) => ({ ...l, [k]: v }));
    setGoal("custom");
  };

  const over = project.pages.filter((p) => {
    const ex = exceptions.find((e) => e.page === p.name);
    const lcpLimit = ex ? ex.lcp : limits.lcp;
    return p.lcp > lcpLimit || p.inp > limits.inp || p.cls > limits.cls || p.result.scores.performance < limits.score;
  });

  function addException(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const page = String(data.get("page"));
    const lcp = Number(data.get("lcp"));
    setExceptions((all) => {
      const rest = all.filter((x) => x.page !== page);
      return editing !== null && all[editing] ? all.map((x, i) => (i === editing ? { page, lcp } : x)) : [...rest, { page, lcp }];
    });
    setEditing(null);
  }

  const save = () => {
    setSaved(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.show({ title: "Budget saved", detail: "It applies from the next check." });
  };

  const exceptionForm = (i: number | "new") => {
    const current = i === "new" ? undefined : exceptions[i];
    return (
      <form onSubmit={addException} className="mt-2 flex flex-wrap items-end gap-3 rounded-2xl bg-fill p-4">
        <label className="text-sm font-medium">
          Page
          <select
            name="page"
            defaultValue={current?.page ?? project.pages.find((p) => !exceptions.some((x) => x.page === p.name))?.name}
            className="mt-1.5 block min-h-11 rounded-2xl bg-white px-3 ring-1 ring-line ring-inset"
          >
            {project.pages.map((p) => (
              <option key={p.slug}>{p.name}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Loading over (s)
          <input
            name="lcp"
            type="number"
            step={0.1}
            min={0.5}
            defaultValue={current?.lcp ?? 2.0}
            className="mt-1.5 block min-h-11 w-24 rounded-2xl bg-white px-3 ring-1 ring-line ring-inset"
          />
        </label>
        <button type="submit" className={buttonClass("dark", "sm", "min-h-11")}>
          {i === "new" ? "Add exception" : "Save"}
        </button>
        {i !== "new" && (
          <button
            type="button"
            onClick={() => {
              setExceptions((all) => all.filter((_, n) => n !== i));
              setEditing(null);
            }}
            className="min-h-11 cursor-pointer px-2 text-sm text-body underline underline-offset-4"
          >
            Remove
          </button>
        )}
        <button type="button" onClick={() => setEditing(null)} className="min-h-11 cursor-pointer px-2 text-sm text-body">
          Cancel
        </button>
      </form>
    );
  };

  return (
    <>
      <ProjectHeader
        project={project}
        section="Budgets"
        actions={
          <Button variant="blue" className="min-w-40" onClick={save}>
            Save budget
          </Button>
        }
      />
      {saved && (
        <SavedBanner
          action={
            <Link href="/alerts/" className="text-[15px] font-medium text-blue hover:underline max-sm:hidden">
              View alerts
            </Link>
          }
        >
          <strong className="font-semibold">Saved.</strong> Applies from the next check.
        </SavedBanner>
      )}

      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <div className="flex flex-col gap-5">
          <Card className="lg:px-6">
            <CardTitle sub="Pick a goal and we fill in the limits. You can still change each one.">Start from a goal</CardTitle>
            <div role="radiogroup" aria-label="Goal" className="mt-4 grid gap-2.5 md:grid-cols-3">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="radio"
                  aria-checked={goal === g.id}
                  onClick={() => {
                    setGoal(g.id);
                    if (g.id !== "custom") setLimits(g.limits);
                  }}
                  className={cx(
                    "cursor-pointer rounded-2xl px-4 py-3.5 text-left transition-colors",
                    goal === g.id ? "bg-blue-soft ring-1 ring-blue ring-inset" : "bg-fill hover:bg-fill-2",
                  )}
                >
                  <span className="block text-[17px] font-medium lg:text-base">{g.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{g.about}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="lg:px-6">
            <h2 className="text-base font-semibold">Limits</h2>
            <ul className="mt-2">
              <LimitRow metric="loading (LCP)" verb="is over" value={limits.lcp} unit="s" step={0.1} onChange={set("lcp")} tail="on any page" />
              <LimitRow metric="responsiveness (INP)" verb="is over" value={limits.inp} unit="ms" step={10} onChange={set("inp")} tail="on any page" />
              <LimitRow metric="stability (CLS)" verb="is over" value={limits.cls} step={0.01} onChange={set("cls")} tail="on any page" />
              <LimitRow
                metric="Performance score"
                verb="drops below"
                value={limits.score}
                step={1}
                onChange={set("score")}
                tail="or falls by more than 10 in a week"
              />
            </ul>
            <div className="border-t border-line pt-4">
              <Toggle
                checked={warn}
                onChange={setWarn}
                label="Also warn me when a page gets within 10% of a limit"
                sub="You get a heads-up before a page fails."
              />
            </div>
          </Card>

          <Card className="lg:px-6">
            <CardTitle sub="All other pages use the limits above.">Page exceptions</CardTitle>
            <ul className="mt-3 flex flex-col gap-2">
              {exceptions.map((x, i) =>
                editing === i ? (
                  <li key={x.page}>{exceptionForm(i)}</li>
                ) : (
                  <li key={x.page} className="flex items-center gap-3 rounded-2xl bg-fill px-4 py-3">
                    <p className="flex-1">
                      <strong className="font-semibold">{x.page}</strong>: loading over {x.lcp.toFixed(1)} s{" "}
                      {x.lcp < limits.lcp ? "(stricter)" : x.lcp > limits.lcp ? "(looser)" : ""}
                    </p>
                    <button type="button" onClick={() => setEditing(i)} className="cursor-pointer text-[15px] font-medium text-blue hover:underline">
                      Edit<span className="sr-only"> {x.page}</span>
                    </button>
                  </li>
                ),
              )}
              {editing === exceptions.length && <li>{exceptionForm("new")}</li>}
            </ul>
            {editing !== exceptions.length && (
              <Button variant="soft" className="mt-3 max-sm:w-full" onClick={() => setEditing(exceptions.length)}>
                <Plus aria-hidden className="size-4" />
                Add an exception for a page or page group
              </Button>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <Card className="lg:px-6">
            <h2 className="text-base font-semibold">Who hears about it</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {PEOPLE.map((p, i) => (
                <li key={p.name}>
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={people[i]}
                      onChange={() => setPeople((all) => all.map((v, n) => (n === i ? !v : v)))}
                      className="size-5 accent-blue"
                    />
                    <Avatar initials={p.initials} />
                    <span>
                      <span className="block font-semibold">{p.name}</span>
                      <span className="block text-[13px] text-muted">{p.role}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <ul className="mt-5">
              {(
                [
                  ["email", "Email"],
                  ["slack", "Slack, #web-team"],
                  ["teams", "Microsoft Teams"],
                  ["back", "Tell us when a page is back within budget"],
                  ["weekly", "Weekly summary email on Mondays"],
                ] as const
              ).map(([k, label]) => (
                <li key={k} className="border-t border-line py-3 first:border-t-0">
                  <Toggle checked={channels[k]} onChange={(v) => setChannels((c) => ({ ...c, [k]: v }))} label={label} />
                </li>
              ))}
            </ul>
          </Card>

          <section aria-live="polite" className="motion-card blue-card on-blue rounded-3xl p-6">
            <h2 className="text-[17px] font-semibold lg:text-base">Right now</h2>
            <p className="mt-3 text-[48px] leading-none font-bold tracking-[-0.03em]">
              <CountUp value={`${over.length} of ${project.pages.length}`} />
            </p>
            <p className="mt-3 text-[15px] text-white/85">
              {over.length === 0
                ? "pages are over budget with these limits. Everything passes."
                : `pages are over budget with these limits: ${over.map((p) => p.name).join(" and ")}.`}
            </p>
          </section>
        </div>
      </div>

      <div className="mt-16 lg:hidden">
        <Button variant="blue" className="w-full" onClick={save}>
          Save budget
        </Button>
      </div>
    </>
  );
}
