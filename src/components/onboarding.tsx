"use client";

import { ArrowLeft, Check, Gauge, Globe, Tag, Zap, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { getProject } from "@/lib/data";
import { Avatar, Toggle } from "./controls";
import { useToast } from "./toast";
import { Button, buttonClass, Card, CardTitle, Chip, cx } from "./ui";

const STEPS = [
  { title: "Add your site", sub: "acme-shop.com, 4 key pages" },
  { title: "Connect your data", sub: "Google data and real visits" },
  { title: "Invite your team", sub: "Choose who gets alerts" },
];

type Source = { id: string; icon: LucideIcon; name: string; about: string; action: string };

const SOURCES: Source[] = [
  { id: "gsc", icon: Globe, name: "Google Search Console", about: "Real-user speed data from Google, by page group", action: "Connect" },
  { id: "ga4", icon: Gauge, name: "Google Analytics 4", about: "Links loading time to sales and sign-ups", action: "Connect" },
  { id: "snippet", icon: Zap, name: "Real-user snippet", about: "A 2 KB script that measures every visit", action: "Copy snippet" },
  { id: "release", icon: Tag, name: "Release source", about: "GitHub, Netlify or a webhook marks releases automatically", action: "Choose" },
];

const shop = getProject("acme-shop")!;

export function Onboarding() {
  const toast = useToast();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState<Record<string, string>>({ gsc: "Connected" });
  const [busy, setBusy] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [invites, setInvites] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [hear, setHear] = useState({ me: true, invited: true, slack: false });
  const [checked, setChecked] = useState(0);

  // The first check runs in the background while the person sets things up.
  useEffect(() => {
    if (checked >= shop.pages.length) return;
    const t = setTimeout(() => setChecked((c) => c + 1), 1600);
    return () => clearTimeout(t);
  }, [checked]);

  const act = (s: Source) => {
    if (s.id === "release") return setChoosing((c) => !c);
    if (s.id === "snippet") {
      void navigator.clipboard?.writeText('<script src="https://rum.pagespeedpilot.example/v1.js" async></script>').catch(() => {});
      setDone((d) => ({ ...d, snippet: "Copied" }));
      toast.show({ title: "Snippet copied", detail: "Send it to your developer. It goes before </head>." });
      return;
    }
    setBusy(s.id);
    setTimeout(() => {
      setDone((d) => ({ ...d, [s.id]: "Connected" }));
      setBusy(null);
    }, 1200);
  };

  const addInvite = () => {
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || invites.includes(v)) return;
    setInvites((all) => [...all, v]);
    setEmail("");
  };

  const finish = () => {
    toast.show({
      title: "acme-shop.com is set up",
      detail: invites.length ? `Invites sent to ${invites.length} ${invites.length === 1 ? "person" : "people"}.` : "You can invite your team later.",
    });
    router.push("/projects/acme-shop/");
  };

  const back = (
    <Button variant="soft" onClick={() => setStep((s) => s - 1)} disabled={step === 0} className="disabled:invisible max-lg:w-12 max-lg:px-0 lg:min-w-40">
      <ArrowLeft aria-hidden className="size-5 lg:hidden" />
      <span className="max-lg:sr-only">Back</span>
    </Button>
  );

  return (
    <>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
        <Card>
          <CardTitle sub="About 5 minutes">Set up in 3 steps</CardTitle>
          <div aria-hidden className="mt-5 grid grid-cols-3 gap-1.5">
            {STEPS.map((s, i) => (
              <span key={s.title} className="h-1.5 overflow-hidden rounded-full bg-fill-2">
                <span className={cx("block h-full rounded-full bg-blue transition-[width] duration-500 ease-out", i <= step ? "w-full" : "w-0")} />
              </span>
            ))}
          </div>
          <ol className="mt-5 grid gap-1">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => setStep(i)}
                  className={cx(
                    "flex w-full cursor-pointer items-center gap-4 rounded-2xl px-4 py-3 text-left transition-colors",
                    i === step ? "bg-blue-soft" : "hover:bg-fill",
                  )}
                >
                  <span
                    className={cx(
                      "grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors",
                      i < step ? "bg-blue text-white" : i === step ? "bg-ink text-white" : "bg-fill text-ink",
                    )}
                  >
                    {i < step ? <Check aria-label="Done" className="size-4" strokeWidth={2.5} /> : i + 1}
                  </span>
                  <span>
                    <span className="block font-semibold">{s.title}</span>
                    <span className="block text-sm text-muted">{s.sub}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </Card>

        <Card key={step} className="lg:p-6">
          {step === 0 && (
            <>
              <CardTitle sub="Your first check is running. You can carry on while it finishes.">acme-shop.com</CardTitle>
              <ul className="mt-5 grid gap-2.5">
                {shop.pages.map((p, i) => {
                  const ok = i < checked;
                  return (
                    <li key={p.slug} style={{ "--i": i } as CSSProperties} className="motion-fade flex items-center gap-4 rounded-2xl bg-fill px-4 py-3.5">
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{p.name}</span>
                        <span className="block text-sm text-muted">acme-shop.com{p.path}</span>
                      </span>
                      {ok ? <Chip tone="blue">Checked</Chip> : <span className="text-sm text-muted">{i === checked ? "Checking..." : "Waiting"}</span>}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 flex items-center justify-between gap-3">
                {back}
                <Button onClick={() => setStep(1)} className="max-lg:flex-1 lg:min-w-40">
                  Continue
                </Button>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <CardTitle sub="Connected data makes your results match what Google and your visitors see. You can skip this and add it later.">
                Connect your data
              </CardTitle>
              <ul className="mt-5 grid gap-3">
                {SOURCES.map((s, i) => {
                  const state = done[s.id];
                  return (
                    <li
                      key={s.id}
                      style={{ "--i": i } as CSSProperties}
                      className={cx(
                        "motion-fade rounded-2xl px-5 py-4 transition-colors",
                        state ? "bg-white ring-1 ring-blue ring-inset" : "bg-fill",
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-white">
                          <s.icon className="size-5" strokeWidth={1.75} />
                        </span>
                        <span className="min-w-0 flex-1 basis-[180px]">
                          <span className="block text-[17px] font-semibold lg:text-base">{s.name}</span>
                          <span className="block text-[15px] text-muted lg:text-sm">{s.about}</span>
                        </span>
                        {state ? (
                          <Chip tone="blue" className="motion-pop max-lg:ml-16">
                            {state}
                          </Chip>
                        ) : (
                          <Button variant="blue" disabled={busy === s.id} onClick={() => act(s)} className="max-lg:w-full lg:min-w-40">
                            {busy === s.id ? "Connecting..." : s.action}
                          </Button>
                        )}
                      </div>
                      {s.id === "release" && choosing && !state && (
                        <div className="motion-fade mt-4 grid gap-2 sm:grid-cols-3">
                          {["GitHub", "Netlify or Vercel", "Webhook"].map((name) => (
                            <Button
                              key={name}
                              variant="white"
                              size="sm"
                              onClick={() => {
                                setChoosing(false);
                                setDone((d) => ({ ...d, release: `${name.split(" ")[0]} connected` }));
                              }}
                            >
                              {name}
                            </Button>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 flex items-center justify-between gap-3">
                {back}
                <Button onClick={() => setStep(2)} className="max-lg:flex-1 lg:min-w-40">
                  Continue
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <CardTitle sub="They get alerts and the weekly summary for acme-shop.com. You can change this any time.">Invite your team</CardTitle>
              <form
                className="mt-5 flex flex-col gap-2.5 sm:flex-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  addInvite();
                }}
              >
                <label htmlFor="onboard-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="onboard-email"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-12 flex-1 rounded-2xl bg-white px-4 text-[16px] ring-1 ring-line ring-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-blue lg:text-[15px]"
                />
                <Button type="submit" variant="soft" className="lg:min-w-32">
                  Add
                </Button>
              </form>
              {invites.length > 0 && (
                <ul className="mt-4 grid gap-2">
                  {invites.map((v) => (
                    <li key={v} className="motion-fade flex items-center gap-3 rounded-2xl bg-fill px-4 py-2.5">
                      <Avatar initials={v.slice(0, 2).toUpperCase()} />
                      <span className="min-w-0 flex-1 truncate">{v}</span>
                      <button
                        type="button"
                        onClick={() => setInvites((all) => all.filter((x) => x !== v))}
                        className="cursor-pointer text-sm font-medium text-blue hover:underline"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <h3 className="mt-7 font-semibold">Who gets alerts</h3>
              <Toggle className="mt-4" checked={hear.me} onChange={(v) => setHear((h) => ({ ...h, me: v }))} label="You" sub="jane@acme-shop.com" />
              <Toggle
                className="mt-4 border-t border-line pt-4"
                checked={hear.invited}
                onChange={(v) => setHear((h) => ({ ...h, invited: v }))}
                label="People you invite"
                sub="Once they accept"
              />
              <Toggle
                className="mt-4 border-t border-line pt-4"
                checked={hear.slack}
                onChange={(v) => setHear((h) => ({ ...h, slack: v }))}
                label="A Slack channel"
                sub="Connect Slack in Integrations"
              />
              <div className="mt-6 flex items-center justify-between gap-3">
                {back}
                <Button variant="blue" onClick={finish} className="max-lg:flex-1 lg:min-w-40">
                  {invites.length ? "Send invites and finish" : "Finish setup"}
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
      <Link href="/" className={buttonClass("white", "md", "mt-8 w-full lg:hidden")}>
        Skip setup
      </Link>
    </>
  );
}
