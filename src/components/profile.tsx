"use client";

import { Clock, LogOut, Mail, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ROLES } from "@/lib/account";
import { account } from "@/lib/data";
import { AccountHeader } from "./account-header";
import { Field, SavedBanner, Select } from "./controls";
import { useToast } from "./toast";
import { Button, buttonClass, Card, CardTitle, cx } from "./ui";

const START = {
  first: "Jane",
  last: "Doe",
  email: account.email,
  phone: "+381 64 123 4567",
  role: "marketing",
  country: "Serbia",
  city: "Belgrade",
  street: "Knez Mihailova 10",
  postal: "11000",
};

const COUNTRIES = ["Serbia", "Croatia", "Germany", "Austria", "United Kingdom", "United States"];

export function ProfileScreen() {
  const toast = useToast();
  const [form, setForm] = useState(START);
  const [saved, setSaved] = useState(START);
  const [banner, setBanner] = useState(false);
  const [prefs, setPrefs] = useState({ zone: "English, Europe/Belgrade", email: "Alerts and weekly summary" });
  const [editing, setEditing] = useState<"zone" | "email" | null>(null);
  const [confirming, setConfirming] = useState(false);

  const set = (k: keyof typeof START) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const role = ROLES.find((r) => r.id === form.role)!;

  const save = (e?: FormEvent) => {
    e?.preventDefault();
    setSaved(form);
    setBanner(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const cancel = () => {
    setForm(saved);
    setBanner(false);
  };

  const buttons = (cancelVariant: "white" | "soft") => (
    <>
      <Button variant={cancelVariant} onClick={cancel} className="max-lg:flex-1">
        Cancel
      </Button>
      <Button variant="blue" onClick={() => save()} className="max-lg:flex-1">
        Save changes
      </Button>
    </>
  );

  return (
    <>
      <AccountHeader actions={buttons("white")} />
      {banner && (
        <SavedBanner>
          <strong className="font-semibold">Profile saved.</strong> Your results now open the {role.label.toLowerCase()} way.
        </SavedBanner>
      )}

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <Card>
          <form onSubmit={save}>
            <CardTitle>My profile</CardTitle>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4">
              <span aria-hidden className="motion-pop grid size-[72px] place-items-center rounded-full bg-blue text-[28px] font-bold text-white lg:size-[88px] lg:text-[30px]">
                {(form.first[0] ?? "") + (form.last[0] ?? "")}
              </span>
              <div className="min-w-0 flex-1 max-sm:order-3 max-sm:basis-full">
                <p className="text-xl font-semibold">
                  {form.first} {form.last}
                </p>
                <p className="text-sm text-muted">Super Admin, Acme Marketing</p>
              </div>
              <Button variant="soft" onClick={() => toast.show({ title: "Photo uploads are off in this showcase", detail: "Your initials are shown instead." })}>
                <RefreshCw aria-hidden className="size-4" />
                Change photo
              </Button>
            </div>

            <h3 className="mt-7 font-semibold">Personal info</h3>
            <div className="mt-3 grid gap-x-4 sm:grid-cols-2 sm:[&>div:nth-child(2)]:mt-0">
              <Field label="First name" value={form.first} onChange={set("first")} autoComplete="given-name" />
              <Field label="Last name" value={form.last} onChange={set("last")} autoComplete="family-name" />
              <Field label="Email address" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
              <Field label="Phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" />
            </div>

            <fieldset className="mt-5">
              <legend className="text-[15px] font-medium lg:text-sm">Your role</legend>
              <div className="mt-2 grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-4">
                {ROLES.map((r) => (
                  <label
                    key={r.id}
                    className={cx(
                      "cursor-pointer rounded-2xl px-4 py-3 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-blue",
                      form.role === r.id ? "bg-blue-soft ring-1 ring-blue ring-inset" : "bg-fill hover:bg-fill-2",
                    )}
                  >
                    <input type="radio" name="role" value={r.id} checked={form.role === r.id} onChange={set("role")} className="sr-only" />
                    <span className="block font-semibold">{r.label}</span>
                    <span className="block text-[13px] text-muted">{r.sub}</span>
                  </label>
                ))}
              </div>
              <p className="mt-2 text-[13px] text-muted">We use this to decide whether you see plain verdicts or technical detail first.</p>
            </fieldset>

            <h3 className="mt-7 font-semibold">Address</h3>
            <div className="mt-3 grid gap-x-4 sm:grid-cols-2 sm:[&>div:nth-child(2)]:mt-0">
              <Select label="Country" value={form.country} onChange={(v) => setForm((f) => ({ ...f, country: v }))}>
                {COUNTRIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
              <Field label="City" value={form.city} onChange={set("city")} autoComplete="address-level2" />
              <Field label="Street" value={form.street} onChange={set("street")} autoComplete="street-address" />
              <Field label="Postal code" value={form.postal} onChange={set("postal")} autoComplete="postal-code" />
            </div>
            <div className="mt-8 flex gap-2.5 lg:hidden">{buttons("soft")}</div>
          </form>
        </Card>

        <div className="grid gap-5">
          <section className="motion-card blue-card on-blue rounded-3xl p-6">
            <h2 className="font-semibold">What your role changes</h2>
            <p key={role.id} className="motion-fade mt-3 text-[15px] leading-relaxed opacity-90">
              {role.about}
            </p>
          </section>

          <Card>
            <CardTitle>Preferences</CardTitle>
            <ul className="mt-3">
              {(
                [
                  { id: "zone", icon: Clock, title: "Language and time zone", options: ["English, Europe/Belgrade", "English, Europe/Berlin", "English, Europe/London", "Deutsch, Europe/Berlin"] },
                  { id: "email", icon: Mail, title: "Email notifications", options: ["Alerts and weekly summary", "Alerts only", "Weekly summary only", "None"] },
                ] as const
              ).map((p) => (
                <li key={p.id} className="border-b border-line py-4 last:border-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-fill">
                      <p.icon className="size-[18px]" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{p.title}</p>
                      <p className="text-sm text-muted">{prefs[p.id]}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditing(editing === p.id ? null : p.id)}
                      aria-expanded={editing === p.id}
                      className="cursor-pointer font-medium text-blue hover:underline max-sm:ml-[60px] max-sm:basis-full max-sm:text-left"
                    >
                      {editing === p.id ? "Done" : "Change"}
                    </button>
                  </div>
                  {editing === p.id && (
                    <Select
                      label={p.title}
                      value={prefs[p.id]}
                      onChange={(v) => {
                        setPrefs((all) => ({ ...all, [p.id]: v }));
                        toast.show({ title: `${p.title} updated`, detail: v });
                      }}
                      className="motion-fade mt-3!"
                    >
                      {p.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </Select>
                  )}
                </li>
              ))}
            </ul>
            <Link href="/sign-in/" className={buttonClass("soft", "md", "mt-5 w-full")}>
              <LogOut aria-hidden className="size-4" />
              Sign out
            </Link>
          </Card>

          <Card>
            <CardTitle>Delete your account</CardTitle>
            <p className="mt-3 text-[15px] leading-snug text-body lg:text-sm">
              Your projects, scan history and reports stay with the Acme Marketing team. You&apos;ll lose access straight away.
            </p>
            {confirming ? (
              <div className="motion-fade mt-4 rounded-2xl bg-fill p-4">
                <p className="text-sm">Are you sure? This showcase won&apos;t delete anything.</p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <Button variant="white" size="sm" onClick={() => setConfirming(false)} className="max-sm:flex-1">
                    Keep my account
                  </Button>
                  <Button
                    size="sm"
                    className="max-sm:flex-1"
                    onClick={() => {
                      setConfirming(false);
                      toast.show({ title: "Nothing was deleted", detail: "Deleting is turned off in this showcase." });
                    }}
                  >
                    Delete account
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="soft" onClick={() => setConfirming(true)} className="mt-4 max-sm:w-full">
                <Trash2 aria-hidden className="size-4" />
                Delete account
              </Button>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
