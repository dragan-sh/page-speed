"use client";

import { Check } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { INTEGRATION_GROUPS, type Integration } from "@/lib/account";
import { useToast } from "./toast";
import { Button, Card, CardTitle, cx } from "./ui";

const ALL = INTEGRATION_GROUPS.flatMap((g) => g.items);
const NEXT_UP = ["github", "teams", "jira", "netlify", "looker", "snippet", "webhook"];
const WHY: Record<string, string> = {
  github: "Releases are added for you, so each slowdown comes with its likely cause.",
  teams: "Alerts and the weekly summary reach the people who fix things.",
  jira: "Any issue becomes a ticket with the fix steps filled in.",
  netlify: "Every production deploy becomes a release you can compare.",
  looker: "Speed sits next to your marketing numbers.",
  snippet: "Real visits power the Speed and sales view.",
  webhook: "Any other tool can add releases with one call.",
};

export function IntegrationsScreen() {
  const toast = useToast();
  const [connected, setConnected] = useState<Record<string, string>>(() =>
    Object.fromEntries(ALL.filter((i) => i.connectedAs).map((i) => [i.id, i.connectedAs!])),
  );
  const [busy, setBusy] = useState<string | null>(null);

  const count = Object.keys(connected).length;
  const next = ALL.find((i) => i.id === NEXT_UP.find((id) => !connected[id]));

  const connect = (item: Integration) => {
    setBusy(item.id);
    toast.show({ title: `Connecting ${item.name}`, progressMs: 1400, doneTitle: `${item.name} connected`, doneDetail: "Sample data in this showcase." });
    setTimeout(() => {
      setConnected((c) => ({ ...c, [item.id]: item.id === "teams" ? "#web-team" : item.id === "jira" ? "WEB project" : "acme-shop" }));
      setBusy(null);
    }, 1400);
  };

  const act = (item: Integration) => {
    if (item.action === "Connect") return connect(item);
    if (item.action === "Copy code for developer") {
      void navigator.clipboard?.writeText('<script src="https://rum.pagespeedpilot.example/v1.js" async></script>').catch(() => {});
      toast.show({ title: "Snippet copied", detail: "Send it to your developer. It goes before </head>." });
      setConnected((c) => ({ ...c, snippet: "waiting for first visit" }));
      return;
    }
    if (item.action === "Copy URL") {
      void navigator.clipboard?.writeText("https://hooks.pagespeedpilot.example/r/acme-7f3a").catch(() => {});
      toast.show({ title: "Webhook URL copied", detail: "One POST to it adds a release." });
      return;
    }
    toast.show({ title: "2 API keys active", detail: "Key management is not part of this showcase." });
  };

  return (
    <>
      <section className="motion-card blue-card on-blue mt-6 flex flex-col gap-5 rounded-3xl p-6 lg:flex-row lg:items-center">
        <div className="flex-1">
          <p className="text-lg font-semibold lg:text-base">
            <span key={count} className="motion-pop inline-block">{count}</span> of {ALL.length} connected
          </p>
          <p className="mt-1 text-[15px] opacity-85 lg:text-sm">
            {next ? (
              <>
                Connect {next.name} next. {WHY[next.id]}
              </>
            ) : (
              "Everything is connected. Results now reach every tool your team uses."
            )}
          </p>
        </div>
        {next && (
          <Button variant="white" className="max-lg:w-full" disabled={busy === next.id} onClick={() => act(next)}>
            {busy === next.id ? "Connecting..." : next.action === "Connect" ? `Connect ${next.name}` : next.action}
          </Button>
        )}
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {INTEGRATION_GROUPS.map((group) => (
          <Card key={group.title}>
            <CardTitle sub={group.sub}>{group.title}</CardTitle>
            <ul className="mt-2">
              {group.items.map((item, i) => {
                const on = connected[item.id];
                return (
                  <li
                    key={item.id}
                    style={{ "--i": i } as CSSProperties}
                    className="motion-fade flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line py-4 last:border-0 last:pb-0"
                  >
                    <span
                      aria-hidden
                      className={cx(
                        "grid size-12 shrink-0 place-items-center rounded-xl text-[15px] font-bold",
                        item.markClass ?? "bg-fill text-ink-2",
                      )}
                    >
                      {item.mark}
                    </span>
                    <div className="min-w-0 flex-1 basis-[200px]">
                      <p className="text-[17px] font-semibold lg:text-base">{item.name}</p>
                      <p className="text-[15px] leading-snug text-muted lg:text-sm">{item.about}</p>
                    </div>
                    {on && item.action !== "Manage keys" && item.action !== "Copy URL" ? (
                      <span className="motion-pop inline-flex items-center gap-1.5 rounded-full bg-blue-soft px-3 py-1.5 text-sm font-medium text-blue max-sm:ml-16">
                        <Check aria-hidden className="size-3.5" />
                        Connected, {on}
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        className="min-h-9 px-4 max-sm:w-full sm:min-w-[160px]"
                        disabled={busy === item.id}
                        onClick={() => act(item)}
                      >
                        {busy === item.id ? "Connecting..." : item.action}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}
