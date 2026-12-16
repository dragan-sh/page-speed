"use client";

import { AlertTriangle, Bell, FileText, Mail, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { buttonClass, cx } from "./ui";

type Note = {
  id: string;
  kind: "alert" | "message";
  icon: LucideIcon;
  strong?: boolean;
  title: string;
  detail: string;
  when: string;
  href: string;
  unread: boolean;
};

const START: Note[] = [
  {
    id: "checkout",
    kind: "alert",
    icon: AlertTriangle,
    strong: true,
    title: "Checkout is failing",
    detail: "Loading rose to 3.1 s after release v2.14 on acme-shop.com.",
    when: "2 h",
    href: "/alerts/",
    unread: true,
  },
  {
    id: "acme-de",
    kind: "alert",
    icon: AlertTriangle,
    title: "acme.de needs work",
    detail: "The cookie banner moves the layout on /produkte.",
    when: "Mon",
    href: "/projects/acme-de/",
    unread: true,
  },
  {
    id: "report",
    kind: "alert",
    icon: FileText,
    title: "Weekly report is ready",
    detail: "Your report for 8 to 14 Dec was sent to 3 people.",
    when: "Mon",
    href: "/reports/",
    unread: true,
  },
  {
    id: "marko",
    kind: "message",
    icon: Users,
    title: "Marko joined your team",
    detail: "Marko now gets alerts for acme-shop.com.",
    when: "Fri",
    href: "/settings/team/",
    unread: false,
  },
];

type Tab = "alert" | "message" | "all";

const roundClass =
  "relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-ink transition-colors hover:bg-ink hover:text-white lg:size-12";

/** The envelope and bell in the top bar, and the notifications panel they open (N25). */
export function NotificationsMenu() {
  const pathname = usePathname();
  const router = useRouter();
  const [notes, setNotes] = useState(START);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("alert");
  const [lastPath, setLastPath] = useState(pathname);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);

  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        bellRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const unread = notes.filter((n) => n.unread).length;
  const count = (k: Tab) => (k === "all" ? notes.length : notes.filter((n) => n.kind === k).length);
  const shown = notes.filter((n) => tab === "all" || n.kind === tab);

  const show = (t: Tab) => {
    setTab(t);
    setOpen((o) => !(o && tab === t));
  };

  const go = (n: Note) => {
    setNotes((all) => all.map((x) => (x.id === n.id ? { ...x, unread: false } : x)));
    setOpen(false);
    router.push(n.href);
  };

  return (
    <div className="relative flex items-center gap-2.5">
      <button type="button" aria-label="Messages" aria-expanded={open && tab === "message"} onClick={() => show("message")} className={cx(roundClass, "max-lg:hidden")}>
        <Mail aria-hidden className="size-5" strokeWidth={1.75} />
      </button>
      <button
        ref={bellRef}
        type="button"
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={open && tab !== "message"}
        aria-controls="notifications-panel"
        onClick={() => show("alert")}
        className={roundClass}
      >
        <Bell aria-hidden className="size-5" strokeWidth={1.75} />
        {unread > 0 && (
          <span
            key={unread}
            className="motion-pop absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-white ring-2 ring-canvas lg:top-1.5 lg:right-2"
          >
            {unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div aria-hidden onClick={() => setOpen(false)} className="motion-fade fixed inset-0 z-40 bg-ink/25 [--i:0]" />
          <section
            id="notifications-panel"
            role="dialog"
            aria-labelledby="notifications-title"
            className="motion-sheet fixed inset-x-3 top-[64px] z-50 max-h-[calc(100dvh-80px)] overflow-y-auto rounded-[28px] bg-white p-5 shadow-[0_24px_64px_rgba(2,6,24,0.18)] lg:absolute lg:inset-x-auto lg:top-[calc(100%+14px)] lg:right-[-60px] lg:w-[460px] lg:p-6"
          >
            <div className="flex items-center gap-3">
              <h2 id="notifications-title" ref={headingRef} tabIndex={-1} className="flex-1 text-lg font-semibold outline-none">
                Notifications
              </h2>
              <button
                type="button"
                disabled={!unread}
                onClick={() => setNotes((all) => all.map((n) => ({ ...n, unread: false })))}
                className={buttonClass("soft", "sm", "disabled:cursor-default disabled:opacity-50")}
              >
                Mark all as read
              </button>
            </div>

            <div role="tablist" aria-label="Notification types" className="mt-4 inline-flex gap-1 rounded-full bg-fill p-1">
              {(
                [
                  ["alert", "Alerts"],
                  ["message", "Messages"],
                  ["all", "All"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={cx(
                    "min-h-9 cursor-pointer rounded-full px-4 text-sm font-medium transition-colors",
                    tab === id ? "bg-ink text-white" : "text-ink-2 hover:bg-fill-2",
                  )}
                >
                  {label}
                  {id !== "all" && ` ${count(id)}`}
                </button>
              ))}
            </div>

            <ul className="mt-4 grid gap-2">
              {shown.map((n, i) => (
                <li key={n.id} style={{ "--i": i } as CSSProperties} className="motion-fade">
                  <button
                    type="button"
                    onClick={() => go(n)}
                    className={cx(
                      "flex w-full cursor-pointer gap-3.5 rounded-2xl p-3.5 text-left transition-colors",
                      n.unread ? "bg-fill hover:bg-fill-2" : "hover:bg-fill",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cx("grid size-10 shrink-0 place-items-center rounded-full", n.strong ? "bg-ink text-white" : "bg-white text-ink")}
                    >
                      <n.icon className="size-[18px]" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{n.title}</span>
                      <span className="block text-sm leading-snug text-muted">{n.detail}</span>
                    </span>
                    <span className="flex shrink-0 items-start gap-2 text-xs text-muted">
                      {n.when}
                      <span aria-hidden className={cx("mt-1 size-2 rounded-full", n.unread ? "bg-blue" : "bg-transparent")} />
                      {n.unread && <span className="sr-only">Unread</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link href="/settings/notifications/" className={buttonClass("soft")}>
                Settings
              </Link>
              <Link href="/alerts/" className={buttonClass("dark")}>
                Open alerts
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
