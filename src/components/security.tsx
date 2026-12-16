"use client";

import { KeyRound, Laptop, Smartphone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Field, SavedBanner, Toggle } from "./controls";
import { useToast } from "./toast";
import { Button, Card, CardTitle } from "./ui";

const SESSIONS = [
  { id: "mac", icon: Laptop, device: "Chrome on Mac", where: "Belgrade, Serbia", when: "This device", current: true },
  { id: "phone", icon: Smartphone, device: "Safari on iPhone", where: "Belgrade, Serbia", when: "2 hours ago" },
  { id: "win", icon: Laptop, device: "Edge on Windows", where: "Berlin, Germany", when: "3 days ago" },
];

export function SecurityScreen() {
  const toast = useToast();
  const [twoStep, setTwoStep] = useState(true);
  const [alertsOnSignIn, setAlertsOnSignIn] = useState(true);
  const [sessions, setSessions] = useState(SESSIONS);
  const [pw, setPw] = useState({ current: "", next: "" });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const change = (e: FormEvent) => {
    e.preventDefault();
    if (!pw.current) return setError("Enter your current password.");
    if (pw.next.length < 10) return setError("Use at least 10 characters for the new password.");
    setError("");
    setPw({ current: "", next: "" });
    setSaved(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {saved && (
        <SavedBanner>
          <strong className="font-semibold">Password changed.</strong> Other devices stay signed in until you sign them out.
        </SavedBanner>
      )}
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <div className="grid gap-5">
          <Card>
            <form onSubmit={change} noValidate>
              <CardTitle sub="Last changed 4 months ago.">Password</CardTitle>
              <div className="mt-5 grid gap-x-4 sm:grid-cols-2 sm:[&>div:nth-child(2)]:mt-0">
                <Field
                  label="Current password"
                  type="password"
                  autoComplete="current-password"
                  value={pw.current}
                  onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
                />
                <Field
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  value={pw.next}
                  onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
                />
              </div>
              <p className="mt-2 text-[13px] text-muted">At least 10 characters. A short sentence is easy to remember and hard to guess.</p>
              {error && (
                <p role="alert" className="mt-3 text-sm font-medium">
                  {error}
                </p>
              )}
              <Button type="submit" variant="blue" className="mt-5 max-sm:w-full">
                <KeyRound aria-hidden className="size-4" />
                Change password
              </Button>
            </form>
          </Card>

          <Card>
            <CardTitle sub="Where you're signed in right now.">Devices</CardTitle>
            <ul className="mt-3">
              {sessions.map((s) => (
                <li key={s.id} className="motion-fade flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line py-4 last:border-0 last:pb-0">
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-fill">
                    <s.icon className="size-[18px]" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{s.device}</p>
                    <p className="text-sm text-muted">
                      {s.where}, {s.when}
                    </p>
                  </div>
                  {s.current ? (
                    <span className="text-sm font-medium text-blue">You&apos;re here</span>
                  ) : (
                    <Button
                      variant="soft"
                      size="sm"
                      className="min-h-9 px-4 max-sm:ml-[60px]"
                      onClick={() => {
                        setSessions((all) => all.filter((x) => x.id !== s.id));
                        toast.show({ title: `Signed out of ${s.device}` });
                      }}
                    >
                      Sign out
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card>
          <CardTitle>Sign-in protection</CardTitle>
          <Toggle
            className="mt-5"
            checked={twoStep}
            onChange={(v) => {
              setTwoStep(v);
              toast.show({ title: v ? "Two-step sign-in is on" : "Two-step sign-in is off" });
            }}
            label="Two-step sign-in"
            sub="A code from your phone app each time you sign in on a new device."
          />
          <Toggle
            className="mt-5 border-t border-line pt-5"
            checked={alertsOnSignIn}
            onChange={setAlertsOnSignIn}
            label="Email me about new sign-ins"
            sub="So you know if someone else uses your account."
          />
          <p className="mt-6 rounded-2xl bg-blue-soft p-4 text-sm text-blue-dark">
            Your team requires two-step sign-in for Admins and Super Admins.
          </p>
        </Card>
      </div>
    </>
  );
}
