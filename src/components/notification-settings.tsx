"use client";

import { useState } from "react";
import { Select, SavedBanner, Toggle } from "./controls";
import { Button, Card, CardTitle } from "./ui";

const EVENTS = [
  { id: "alert", label: "A page goes over budget", sub: "Sent as soon as a check finds it." },
  { id: "fixed", label: "A problem is fixed", sub: "When a page passes again." },
  { id: "release", label: "A release slows a page down", sub: "With the release that likely caused it." },
  { id: "summary", label: "Weekly summary", sub: "Monday morning, every project in one message." },
  { id: "team", label: "Team activity", sub: "Invites accepted, budgets changed." },
] as const;

const CHANNELS = ["Email", "Slack"] as const;

type Prefs = Record<(typeof EVENTS)[number]["id"], Record<(typeof CHANNELS)[number], boolean>>;

const START: Prefs = {
  alert: { Email: true, Slack: true },
  fixed: { Email: false, Slack: true },
  release: { Email: true, Slack: true },
  summary: { Email: true, Slack: true },
  team: { Email: false, Slack: false },
};

export function NotificationSettings() {
  const [prefs, setPrefs] = useState(START);
  const [quiet, setQuiet] = useState("22:00 to 07:00");
  const [saved, setSaved] = useState(false);

  const save = () => {
    setSaved(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {saved && (
        <SavedBanner>
          <strong className="font-semibold">Notifications saved.</strong> Changes apply to every project.
        </SavedBanner>
      )}
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        {CHANNELS.map((ch) => (
          <Card key={ch} className={ch === "Slack" ? "xl:col-start-1" : undefined}>
            <CardTitle sub={ch === "Email" ? "jane@acme-shop.com" : "#web-team in Acme Marketing"}>{ch}</CardTitle>
            {EVENTS.map((ev, i) => (
              <Toggle
                key={ev.id}
                className={i === 0 ? "mt-5" : "mt-4 border-t border-line pt-4"}
                checked={prefs[ev.id][ch]}
                onChange={(v) => setPrefs((p) => ({ ...p, [ev.id]: { ...p[ev.id], [ch]: v } }))}
                label={ev.label}
                sub={ev.sub}
              />
            ))}
          </Card>
        ))}
        <Card className="xl:col-start-2 xl:row-span-2 xl:row-start-1">
          <CardTitle sub="Alerts wait until the morning, unless a page is down.">Quiet hours</CardTitle>
          <Select label="Don't notify me" value={quiet} onChange={setQuiet} className="mt-5!">
            <option>22:00 to 07:00</option>
            <option>20:00 to 08:00</option>
            <option>Weekends</option>
            <option>Never</option>
          </Select>
          <p className="mt-3 text-[13px] text-muted">Times are Europe/Belgrade.</p>
          <Button variant="blue" onClick={save} className="mt-6 w-full">
            Save notifications
          </Button>
        </Card>
      </div>
    </>
  );
}
