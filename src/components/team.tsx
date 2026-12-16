"use client";

import { Check, Link2, Minus, Pencil, Trash2 } from "lucide-react";
import { useId, useState, type CSSProperties, type FormEvent } from "react";
import { ACCESS_MATRIX, ACCESS_TYPES, MEMBERS, TEAMS, type Access, type Member } from "@/lib/account";
import { Avatar, Field, SavedBanner, Select } from "./controls";
import { useToast } from "./toast";
import { Button, Card, CardTitle, Chip, cx } from "./ui";

const START: Member[] = [
  ...MEMBERS,
  { id: "iv", initials: "IV", name: "ivan@agency.example", email: "ivan@agency.example", team: "Acme Germany", access: "Member", pending: true },
];

export function TeamScreen() {
  const toast = useToast();
  const messageId = useId();
  const [members, setMembers] = useState(START);
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [access, setAccess] = useState<Access>("Member");
  const [team, setTeam] = useState(TEAMS[0]);
  const [message, setMessage] = useState("Join us on PageSpeed Pilot to see how fast our pages are.");
  const [error, setError] = useState("");

  const waiting = members.filter((m) => m.pending).length;

  const invite = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setError("Enter an email address like name@company.com.");
    if (members.some((m) => m.email === value)) return setError("This person is already on the team.");
    setError("");
    setMembers((all) => [
      ...all,
      { id: value, initials: value.slice(0, 2).toUpperCase(), name: value, email: value, team, access, pending: true },
    ]);
    setSent(value);
    setEmail("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const update = (id: string, patch: Partial<Member>) => setMembers((all) => all.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  const remove = (m: Member) => {
    setMembers((all) => all.filter((x) => x.id !== m.id));
    setRemoving(null);
    toast.show({ title: m.pending ? "Invite cancelled" : `${m.name} removed`, detail: "Sample data: reload the page to bring them back." });
  };

  return (
    <>
      {sent && (
        <SavedBanner>
          <strong className="font-semibold">Invite sent to {sent}.</strong> They show as Pending until they accept.
        </SavedBanner>
      )}

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <div className="grid gap-5">
          <Card>
            <CardTitle sub={`${members.length} people, ${waiting} invite${waiting === 1 ? "" : "s"} waiting`}>Team members</CardTitle>
            <ul className="mt-3">
              <li aria-hidden className="hidden grid-cols-[minmax(0,2.2fr)_1fr_1fr_1fr_96px] gap-4 border-b border-line px-3 pb-2 text-[13px] text-muted lg:grid">
                <span>Name</span>
                <span>Team</span>
                <span>Access</span>
                <span>Status</span>
                <span />
              </li>
              {members.map((m, i) => (
                <li
                  key={m.id}
                  style={{ "--i": i } as CSSProperties}
                  className="motion-fade border-b border-line py-4 last:border-0 lg:px-3"
                >
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 lg:grid-cols-[minmax(0,2.2fr)_1fr_1fr_1fr_96px]">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar initials={m.initials} className="size-10" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-blue-dark">{m.name}</p>
                        <p className="truncate text-[13px] text-muted">{m.email}</p>
                      </div>
                    </div>
                    <span className="text-[15px] max-lg:col-start-1 max-lg:text-sm max-lg:text-muted max-lg:pl-[52px]">
                      <span className="lg:hidden">{m.access}, </span>
                      {m.team}
                    </span>
                    <span className="text-[15px] max-lg:hidden">{m.access}</span>
                    <span className="max-lg:col-start-2 max-lg:row-start-1">
                      {m.pending ? <Chip tone="grey">Pending</Chip> : <Chip tone="blue">Active</Chip>}
                    </span>
                    <div className="flex justify-end gap-2 max-lg:col-span-2 max-lg:pl-[52px] max-lg:justify-start">
                      <button
                        type="button"
                        aria-label={`Edit ${m.name}`}
                        aria-expanded={editing === m.id}
                        onClick={() => {
                          setEditing(editing === m.id ? null : m.id);
                          setRemoving(null);
                        }}
                        className="grid size-10 cursor-pointer place-items-center rounded-full bg-fill transition-colors hover:bg-ink hover:text-white"
                      >
                        <Pencil aria-hidden className="size-4" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${m.name}`}
                        disabled={m.id === "jd"}
                        title={m.id === "jd" ? "You can't remove yourself" : undefined}
                        onClick={() => {
                          setRemoving(removing === m.id ? null : m.id);
                          setEditing(null);
                        }}
                        className="grid size-10 cursor-pointer place-items-center rounded-full bg-fill transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-fill disabled:hover:text-ink"
                      >
                        <Trash2 aria-hidden className="size-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                  {editing === m.id && (
                    <div className="motion-fade mt-4 grid gap-x-4 rounded-2xl bg-fill p-4 sm:grid-cols-2 lg:ml-[52px]">
                      <Select label="Access" value={m.access} onChange={(v) => update(m.id, { access: v as Access })} className="mt-0">
                        {ACCESS_TYPES.map((a) => (
                          <option key={a.id}>{a.id}</option>
                        ))}
                      </Select>
                      <Select label="Team" value={m.team} onChange={(v) => update(m.id, { team: v })} className="max-sm:mt-4! sm:mt-0">
                        {TEAMS.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </Select>
                      <Button
                        size="sm"
                        className="mt-4 sm:col-span-2 sm:justify-self-start max-sm:w-full"
                        onClick={() => {
                          setEditing(null);
                          toast.show({ title: `${m.name} updated`, detail: `${m.access}, ${m.team}` });
                        }}
                      >
                        Done
                      </Button>
                    </div>
                  )}
                  {removing === m.id && (
                    <div className="motion-fade mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-fill p-4 lg:ml-[52px]">
                      <p className="flex-1 basis-[220px] text-sm">
                        {m.pending ? `Cancel the invite to ${m.email}?` : `Remove ${m.name}? They lose access straight away.`}
                      </p>
                      <Button variant="white" size="sm" onClick={() => setRemoving(null)} className="max-sm:flex-1">
                        Keep
                      </Button>
                      <Button size="sm" onClick={() => remove(m)} className="max-sm:flex-1">
                        {m.pending ? "Cancel invite" : "Remove"}
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle>What can each access type do?</CardTitle>
            <table className="mt-4 w-full text-left text-[15px]">
              <thead>
                <tr className="border-b border-line text-[13px] text-muted">
                  <th className="py-2 font-normal lg:px-2">Can...</th>
                  {ACCESS_TYPES.map((a) => (
                    <th key={a.id} className="w-[72px] py-2 text-center font-normal sm:w-[120px]">
                      {a.id}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ACCESS_MATRIX.map((row) => (
                  <tr key={row.can} className="border-b border-line last:border-0">
                    <td className="py-3 pr-2 lg:px-2">{row.can}</td>
                    {ACCESS_TYPES.map((a) => (
                      <td key={a.id} className="py-3 text-center">
                        {row.allowed.includes(a.id) ? (
                          <Check aria-label="Yes" className="motion-pop inline size-4 text-blue" strokeWidth={2} />
                        ) : (
                          <Minus aria-label="No" className="inline size-3.5 text-muted" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        <Card id="invite">
          <form onSubmit={invite} noValidate>
            <CardTitle sub="They'll get an email. Until they accept, they show as Pending.">Invite a team member</CardTitle>
            <Field
              label="Email address"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "invite-error" : undefined}
              className="mt-5!"
            />
            {error && (
              <p id="invite-error" role="alert" className="mt-2 text-sm font-medium text-ink">
                {error}
              </p>
            )}
            <fieldset className="mt-5">
              <legend className="text-[15px] font-medium lg:text-sm">Access type</legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {ACCESS_TYPES.map((a) => (
                  <label
                    key={a.id}
                    className={cx(
                      "cursor-pointer rounded-2xl px-3.5 py-3 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-blue",
                      access === a.id ? "bg-blue-soft ring-1 ring-blue ring-inset" : "bg-fill transition-colors hover:bg-ink hover:text-white",
                    )}
                  >
                    <input type="radio" name="access" checked={access === a.id} onChange={() => setAccess(a.id)} className="sr-only" />
                    <span className="block font-semibold">{a.id}</span>
                    <span className="block text-[13px] text-muted">{a.sub}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Select label="Team" value={team} onChange={setTeam} className="mt-5!">
              {TEAMS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
            <div className="mt-5">
              <label htmlFor={messageId} className="text-[15px] font-medium lg:text-sm">
                Message (optional)
              </label>
              <textarea
                id={messageId}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-2 w-full rounded-2xl bg-white px-4 py-3 text-[16px] ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-blue lg:text-[15px]"
              />
            </div>
            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row">
              <Button
                variant="soft"
                onClick={() => {
                  void navigator.clipboard?.writeText("https://pagespeedpilot.example/join/acme-4k2p").catch(() => {});
                  toast.show({ title: "Invite link copied", detail: `Anyone with it joins ${team} as ${access}.` });
                }}
              >
                <Link2 aria-hidden className="size-4" />
                Copy invite link
              </Button>
              <Button type="submit" variant="blue" className="sm:min-w-[160px]">
                Send invite
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
