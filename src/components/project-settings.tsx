"use client";

import { Info, Settings, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/lib/data";
import { Field } from "./controls";
import { useToast } from "./toast";
import { Button, buttonClass, Card, CardTitle, cx } from "./ui";

type Row = { id: string; label: string; options: string[]; value: string; source: "account" | "project" };

const DEFAULTS: Row[] = [
  {
    id: "setup",
    label: "Test setup",
    options: ["Mobile, 4G, Europe (recommended)", "Mobile, slow 3G, Europe", "Desktop, cable, Europe"],
    value: "Mobile, 4G, Europe (recommended)",
    source: "account",
  },
  {
    id: "location",
    label: "Test location",
    options: ["Frankfurt, Germany", "London, United Kingdom", "Virginia, United States", "Sydney, Australia"],
    value: "Frankfurt, Germany",
    source: "account",
  },
  {
    id: "often",
    label: "How often",
    options: ["Every week, Monday 06:00", "Every day, 06:00", "After every release only"],
    value: "Every week, Monday 06:00",
    source: "account",
  },
  { id: "desktop", label: "Also test on desktop", options: ["No", "Yes, once a week"], value: "Yes, once a week", source: "project" },
];

const SOURCES = [
  { id: "github", mark: "GH", dark: true, name: "GitHub", about: "Add a release for each deploy or tagged version.", action: "Connect" },
  { id: "netlify", mark: "N", name: "Netlify or Vercel", about: "Add a release when a production deploy finishes.", action: "Connect" },
  { id: "webhook", mark: "W", name: "Webhook", about: "For any other tool: one call adds a release.", action: "Copy URL" },
];

export function ProjectSettings({ project }: { project: Project }) {
  const toast = useToast();
  const [rows, setRows] = useState(DEFAULTS);
  const [editing, setEditing] = useState<string | null>(null);
  const [connected, setConnected] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");

  const setValue = (id: string, value: string) =>
    setRows((all) =>
      all.map((r) => {
        if (r.id !== id) return r;
        const original = DEFAULTS.find((d) => d.id === id)!;
        return { ...r, value, source: value === original.value && original.source === "account" ? "account" : "project" };
      }),
    );

  return (
    <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
      <div className="flex flex-col gap-5">
        <Card className="lg:px-6">
          <CardTitle sub="Only change these if you have a reason. The defaults match what Google measures.">How we test this site</CardTitle>
          <ul className="mt-3">
            {rows.map((r) => (
              <li key={r.id} className="grid grid-cols-1 gap-x-4 gap-y-1 border-b border-line py-3.5 sm:grid-cols-[180px_1fr_auto] sm:items-center">
                <span className="text-sm text-muted">{r.label}</span>
                {editing === r.id ? (
                  <select
                    autoFocus
                    aria-label={r.label}
                    value={r.value}
                    onChange={(e) => {
                      setValue(r.id, e.target.value);
                      setEditing(null);
                      toast.show({ title: `${r.label} changed`, detail: "Applies from the next check." });
                    }}
                    onBlur={() => setEditing(null)}
                    className="min-h-11 rounded-2xl bg-white px-3 ring-1 ring-blue ring-inset"
                  >
                    {r.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                ) : (
                  <span className="text-[17px] font-semibold">{r.value}</span>
                )}
                <span className="flex items-center gap-3 sm:justify-end">
                  <span
                    className={cx(
                      "rounded-full px-2.5 py-1 text-[13px] font-medium whitespace-nowrap",
                      r.source === "account" ? "bg-fill text-body" : "bg-blue-soft text-blue",
                    )}
                  >
                    {r.source === "account" ? "From account defaults" : "Set for this project"}
                  </span>
                  {r.source === "project" && DEFAULTS.find((d) => d.id === r.id)!.source === "account" ? (
                    <button
                      type="button"
                      onClick={() => setValue(r.id, DEFAULTS.find((d) => d.id === r.id)!.value)}
                      className="cursor-pointer text-[15px] font-medium whitespace-nowrap text-blue hover:underline"
                    >
                      Reset to default
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditing(r.id)}
                      className="cursor-pointer text-[15px] font-medium text-blue hover:underline"
                    >
                      Change<span className="sr-only"> {r.label.toLowerCase()}</span>
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex gap-3 rounded-2xl bg-blue-soft px-4 py-3.5 text-sm text-body">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            <span>
              Settings flow down: account defaults, then this project, then single pages. Checkout overrides 1 setting (login cookie).{" "}
              <Link href={`/projects/${project.slug}/pages/`} className="font-medium text-blue hover:underline">
                View page settings
              </Link>
            </span>
          </p>
        </Card>

        <Card className="lg:px-6">
          <h2 className="text-base font-semibold">Add releases automatically</h2>
          <ul className="mt-3">
            {SOURCES.map((s) => {
              const done = connected.includes(s.id);
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-4 border-b border-line py-4 last:border-0">
                  <span
                    aria-hidden
                    className={cx(
                      "grid size-12 shrink-0 place-items-center rounded-2xl text-[15px] font-bold",
                      s.dark ? "bg-ink text-white" : s.id === "netlify" ? "bg-blue-soft text-blue" : "bg-fill",
                    )}
                  >
                    {s.mark}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-sm text-muted">{done && s.id !== "webhook" ? "Connected. New deploys show up as releases." : s.about}</p>
                  </div>
                  <Button
                    variant={done && s.id !== "webhook" ? "soft" : "dark"}
                    size="sm"
                    className="min-w-40 max-sm:w-full"
                    onClick={async () => {
                      if (s.id === "webhook") {
                        try {
                          await navigator.clipboard.writeText(`https://hooks.pagespeedpilot.com/r/${project.slug}-7f3k`);
                        } catch {
                          /* Shown in the toast instead. */
                        }
                        toast.show({ title: "Webhook URL copied", detail: `https://hooks.pagespeedpilot.com/r/${project.slug}-7f3k` });
                        return;
                      }
                      setConnected((c) => (done ? c.filter((x) => x !== s.id) : [...c, s.id]));
                      toast.show({ title: done ? `${s.name} disconnected` : `${s.name} connected`, detail: done ? undefined : "Showcase only: no account was linked." });
                    }}
                  >
                    {s.id === "webhook" ? s.action : done ? "Disconnect" : s.action}
                  </Button>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <div className="flex flex-col gap-5">
        <Card className="lg:px-6">
          <h2 className="text-base font-semibold">Project</h2>
          <form
            className="mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              toast.show({ title: "Project saved" });
            }}
          >
            <Field label="Project name" name="name" defaultValue={project.name} />
            <Field label="Main address" name="url" defaultValue={`https://${project.name}`} type="url" />
            <button type="submit" className={buttonClass("dark", "sm", "mt-5 min-w-40 max-sm:min-h-12 max-sm:w-full")}>
              Save
            </button>
          </form>
        </Card>

        <Card className="lg:px-6">
          <h2 className="text-base font-semibold">Team, plan and billing</h2>
          <p className="mt-3 text-[15px] text-body">
            People and roles, plan and invoices, and notifications live in your account settings.
          </p>
          <Link href="/settings/team/" className={buttonClass("soft", "md", "mt-4 max-sm:w-full")}>
            <Settings aria-hidden className="size-4" strokeWidth={1.75} />
            Account settings
          </Link>
        </Card>

        <Card className="lg:px-6">
          <h2 className="text-base font-semibold">Delete project</h2>
          <p className="mt-3 text-[15px] text-body">
            Removes all checks, releases and alerts for {project.name}. This can&apos;t be undone.
          </p>
          {confirming ? (
            <div className="mt-4 rounded-2xl bg-fill p-4">
              <label className="text-sm font-medium">
                Type {project.name} to confirm
                <input
                  autoFocus
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  className="mt-2 block min-h-11 w-full rounded-2xl bg-white px-3 ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-blue"
                />
              </label>
              <div className="mt-3 flex gap-2.5">
                <Button variant="soft" size="sm" className="bg-white" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
                <Button
                  variant="dark"
                  size="sm"
                  disabled={typed !== project.name}
                  className="disabled:cursor-not-allowed disabled:opacity-40"
                  onClick={() => {
                    setConfirming(false);
                    setTyped("");
                    toast.show({ title: "Nothing was deleted", detail: "This is a showcase, so the project stays." });
                  }}
                >
                  Delete for good
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="soft" className="mt-4 max-sm:w-full" onClick={() => setConfirming(true)}>
              <Trash2 aria-hidden className="size-4" strokeWidth={1.75} />
              Delete project
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
}
