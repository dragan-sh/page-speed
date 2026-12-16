"use client";

import { Check, Download, Info, Pencil } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { INVOICES, PLANS } from "@/lib/account";
import { account } from "@/lib/data";
import { CountUp } from "./count-up";
import { useToast } from "./toast";
import { Button, Card, CardTitle, cx } from "./ui";

export function BillingScreen() {
  const toast = useToast();
  const [plan, setPlan] = useState("pro");
  const [confirm, setConfirm] = useState<string | null>(null);
  const { used, limit } = account.plan;
  const pct = Math.round((used / limit) * 100);

  const switchTo = (id: string) => {
    const p = PLANS.find((x) => x.id === id)!;
    setPlan(id);
    setConfirm(null);
    toast.show({ title: `You're on ${p.name} now`, detail: "Sample billing: no card was charged." });
  };

  return (
    <>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 2xl:grid-cols-4">
        {PLANS.map((p) => {
          const current = p.id === plan;
          const asking = confirm === p.id;
          const cur = PLANS.find((x) => x.id === plan)!;
          return (
            <section
              key={p.id}
              aria-current={current ? "true" : undefined}
              className={cx(
                "motion-card motion-lift flex flex-col rounded-3xl p-6",
                current ? "blue-card on-blue" : "bg-white",
              )}
            >
              <h2 className="text-lg font-semibold">{p.name}</h2>
              <p className="mt-4">
                <span className="text-[40px] leading-none font-bold tracking-[-0.03em]">€{p.price}</span>
                <span className={cx("ml-1 text-[15px]", current ? "opacity-85" : "text-muted")}>per month</span>
              </p>
              <p className={cx("mt-2 text-[15px]", current ? "opacity-85" : "text-muted")}>{p.scans}</p>
              <ul className="mt-3 space-y-1.5 text-[15px]">
                {p.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5">
                    <Check aria-hidden className={cx("size-4 shrink-0", current ? "" : "text-blue")} strokeWidth={2} />
                    {perk}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-5">
                {current ? (
                  <p className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-white text-[15px] font-semibold text-ink">
                    <Check aria-hidden className="size-4" />
                    Your plan
                  </p>
                ) : asking ? (
                  <div className="motion-fade rounded-2xl bg-fill p-3 text-sm">
                    <p>
                      {p.price > cur.price
                        ? `You pay €${((p.price - cur.price) / 2).toFixed(2)} today for the rest of the month.`
                        : `${p.scans.split(",")[0]}. The difference comes off your next invoice.`}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Button variant="white" size="sm" className="flex-1 px-3" onClick={() => setConfirm(null)}>
                        Cancel
                      </Button>
                      <Button size="sm" className="flex-1 px-3" onClick={() => switchTo(p.id)}>
                        Switch
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button className="w-full" onClick={() => setConfirm(p.id)}>
                    Switch to {p.name}
                  </Button>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <Card>
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h2 className="text-base font-semibold">
                Billing history<span className="font-normal max-sm:hidden">: Paid with Visa ending 4242</span>
              </h2>
              <p className="mt-1 text-sm text-muted-2 sm:hidden">Paid with Visa ending 4242</p>
            </div>
            <button
              type="button"
              aria-label="Change payment card"
              onClick={() => toast.show({ title: "Card changes are off in this showcase", detail: "In the app this opens the secure payment page." })}
              className="grid size-10 cursor-pointer place-items-center rounded-full bg-fill transition-colors hover:bg-ink hover:text-white"
            >
              <Pencil aria-hidden className="size-4" strokeWidth={1.75} />
            </button>
          </div>
          <table className="mt-4 w-full text-left text-[15px] max-md:hidden">
            <thead>
              <tr className="border-b border-line text-[13px] text-muted">
                <th className="px-3 py-2 font-normal">Invoice</th>
                <th className="py-2 font-normal">Date</th>
                <th className="py-2 font-normal">Amount</th>
                <th className="py-2 font-normal">Plan</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv, i) => (
                <tr key={inv.id} style={{ "--i": i } as CSSProperties} className="motion-fade border-b border-line last:border-0">
                  <td className="px-3 py-4 font-medium text-blue-dark">Invoice {inv.id}</td>
                  <td className="py-4">{inv.date}</td>
                  <td className="py-4 font-semibold">{inv.amount}</td>
                  <td className="py-4">{inv.plan}</td>
                  <td className="py-4 pr-3 text-right">
                    <DownloadButton id={inv.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="mt-4 grid gap-3 md:hidden">
            {INVOICES.map((inv) => (
              <li key={inv.id} className="rounded-2xl p-4 ring-1 ring-line ring-inset">
                <p className="font-semibold text-blue-dark">Invoice {inv.id}</p>
                <dl className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
                  <dt className="text-muted">Date</dt>
                  <dd className="text-right">{inv.date}</dd>
                  <dt className="text-muted">Amount</dt>
                  <dd className="text-right font-semibold">{inv.amount}</dd>
                  <dt className="text-muted">Plan</dt>
                  <dd className="text-right">{inv.plan}</dd>
                </dl>
                <DownloadButton id={inv.id} className="mt-4 w-full" />
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardTitle>This week</CardTitle>
          <p className="mt-6 text-[40px] leading-none font-bold tracking-[-0.03em]">
            <CountUp value={used} /> of {limit}
          </p>
          <p className="mt-2 text-sm text-blue">scans used this week ({pct}%)</p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-fill">
            <div className="motion-grow-w h-full rounded-full bg-blue" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-4 text-[15px]">At this pace you&apos;ll use about 420 this week, so your plan is enough.</p>
          <p className="mt-4 flex gap-3 rounded-2xl bg-blue-soft p-4 text-sm">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
            If you switch plans, the price difference is charged pro rata today.
          </p>
        </Card>
      </div>
    </>
  );
}

function DownloadButton({ id, className }: { id: string; className?: string }) {
  const toast = useToast();
  return (
    <Button
      variant="soft"
      size="sm"
      className={cx("min-h-9 px-4", className)}
      aria-label={`Download invoice ${id} as PDF`}
      onClick={() => toast.show({ title: `Preparing invoice ${id}`, progressMs: 1200, doneTitle: "Invoice ready", doneDetail: "Sample invoice: no file in this showcase." })}
    >
      Download PDF
      <Download aria-hidden className="size-4" />
    </Button>
  );
}
