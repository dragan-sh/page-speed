"use client";

import { ArrowRight, Check, Clock, Info, Mail, Pencil, Tag, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { budgets, notifySettings, openAlerts, recentlyResolved, resolvedAlerts, type Alert, type ResolvedAlert } from "@/lib/alerts";
import { buttonClass, Card, Chip, cx, RatingChip } from "./ui";
import { useToast } from "./toast";
import { CountUp } from "./count-up";

function AlertCard({ alert, onMute }: { alert: Alert; onMute: () => void }) {
  const poor = alert.rating === "poor";
  return (
    <Card className="flex gap-5 sm:gap-4.5 lg:px-6">
      <span
        aria-hidden
        className={cx("grid size-13 shrink-0 place-items-center rounded-full", poor ? "bg-ink text-white" : "bg-fill-2 text-slate")}
      >
        <TriangleAlert className="size-6" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[19px] leading-snug font-semibold lg:text-[17px]">
          {alert.title} <RatingChip rating={alert.rating} />
        </h2>
        <p className="mt-1 text-[15px] text-muted lg:text-sm">{alert.where}</p>
        <p className="mt-2 text-[17px] leading-snug text-body lg:text-base">{alert.detail}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2.5">
          {alert.actions.map((a) => (
            <Link key={a.label} href={a.href} className={buttonClass(a.variant, "sm", "min-h-11 lg:min-h-9 lg:px-4")}>
              {a.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={onMute}
            className="min-h-11 cursor-pointer px-2 text-[15px] text-body underline underline-offset-4 hover:text-ink max-lg:mt-2 max-lg:basis-full max-lg:text-left lg:min-h-9 lg:text-sm"
          >
            Mute for 7 days
          </button>
        </div>
      </div>
    </Card>
  );
}

function ResolvedList({ items, title }: { items: ResolvedAlert[]; title?: string }) {
  return (
    <Card className="lg:px-6 lg:py-7">
      {title && <h2 className="text-[19px] font-semibold lg:text-[17px]">{title}</h2>}
      <ul className={title ? "mt-4" : undefined}>
        {items.map((r) => (
          <li key={r.title} className="flex items-start gap-4 border-t border-line py-4 first:border-t-0 lg:items-center lg:py-3.5">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-fill">
              <Check className="size-4" strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{r.title}</p>
              <p className="text-sm text-muted">{r.detail}</p>
            </div>
            <Chip tone="blue">Resolved</Chip>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const ICONS = { mail: Mail, tag: Tag, clock: Clock, info: Info };

function HowNotified() {
  return (
    <Card className="lg:px-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[19px] font-semibold lg:text-[17px]">How you&apos;re notified</h2>
        <Link href="/settings/notifications/" aria-label="Change how you're notified" className="grid size-10 place-items-center rounded-full bg-fill transition-colors hover:bg-ink hover:text-white">
          <Pencil aria-hidden className="size-4" strokeWidth={1.75} />
        </Link>
      </div>
      <ul className="mt-3">
        {notifySettings.map((s) => {
          const Icon = ICONS[s.icon];
          return (
            <li key={s.text} className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 text-[17px] lg:text-[15px]">
              <span aria-hidden className="grid size-9 place-items-center rounded-full bg-fill">
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              {s.text}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function BudgetsCard() {
  return (
    <Card className="lg:px-6">
      <h2 className="text-[19px] font-semibold lg:text-[17px]">Budgets</h2>
      <p className="mt-6 text-[40px] leading-none font-bold tracking-[-0.03em]">
        <CountUp value={`${budgets.broken} of ${budgets.total}`} />
      </p>
      <p className="mt-2 text-sm text-muted">speed budgets broken right now</p>
      <div aria-hidden className="mt-2 h-3 rounded-full bg-fill-2">
        <div className="motion-grow-w h-3 rounded-full bg-ink" style={{ width: `${(budgets.broken / budgets.total) * 100}%` }} />
      </div>
      <Link href="/projects/acme-shop/budgets/" className="mt-4 inline-flex items-center gap-2 text-[17px] font-medium text-blue hover:underline lg:text-[15px]">
        <ArrowRight aria-hidden className="size-4" />
        Manage budgets
      </Link>
    </Card>
  );
}

export function AlertsScreen() {
  const [tab, setTab] = useState<"open" | "resolved">("open");
  const [muted, setMuted] = useState<string[]>([]);
  const toast = useToast();
  const open = openAlerts.filter((a) => !muted.includes(a.id));
  const tabs = [
    { id: "open" as const, label: `Open (${open.length})` },
    { id: "resolved" as const, label: `Resolved (${resolvedAlerts.length})` },
  ];

  return (
    <>
      <div role="tablist" aria-label="Alerts" className="mt-6 inline-flex gap-1 rounded-full bg-white p-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cx(
              "min-h-11 cursor-pointer rounded-full px-5 text-[17px] font-medium transition-colors lg:min-h-10 lg:text-[15px]",
              tab === t.id ? "bg-ink text-white" : "text-ink-2 hover:bg-fill",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <div className="flex flex-col gap-5">
          {tab === "open" ? (
            <>
              {open.length === 0 && (
                <Card className="py-8 text-center">
                  <p className="text-[19px] font-semibold">No open alerts</p>
                  <p className="mt-1 text-body">Every page is inside its budget, or muted for now.</p>
                </Card>
              )}
              {open.map((a) => (
                <AlertCard
                  key={a.id}
                  alert={a}
                  onMute={() => {
                    setMuted((m) => [...m, a.id]);
                    toast.show({ title: "Muted for 7 days", detail: `We won't alert you about "${a.title.toLowerCase()}" until Thu 17 Dec.` });
                  }}
                />
              ))}
              <ResolvedList
                title="Recently resolved"
                items={[...recentlyResolved, { title: `${resolvedAlerts.length - recentlyResolved.length} older alerts`, detail: "October and earlier" }]}
              />
            </>
          ) : (
            <ResolvedList items={resolvedAlerts} />
          )}
        </div>
        <div className="flex flex-col gap-5">
          <HowNotified />
          <BudgetsCard />
        </div>
      </div>
    </>
  );
}
