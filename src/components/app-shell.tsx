"use client";

import {
  CircleHelp,
  ClipboardList,
  Folder,
  LayoutGrid,
  Menu,
  Plus,
  ScanLine,
  Search,
  Settings,
  TriangleAlert,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, ViewTransition, type ReactNode } from "react";
import { account } from "@/lib/data";
import { NotificationsMenu } from "./notifications-menu";
import { ToastProvider } from "./toast";
import { buttonClass, cx } from "./ui";

type NavItem = { label: string; short?: string; href: string; icon: LucideIcon; badge?: number };

const MAIN_NAV: NavItem[] = [
  { label: "Overview", href: "/", icon: LayoutGrid },
  { label: "Projects", href: "/projects/", icon: Folder },
  { label: "Test a URL", short: "Test", href: "/test/", icon: ScanLine },
  { label: "Alerts", href: "/alerts/", icon: TriangleAlert, badge: account.openAlerts },
  { label: "Reports", href: "/reports/", icon: ClipboardList },
  { label: "Integrations", href: "/integrations/", icon: Settings },
];

const FOOT_NAV: NavItem[] = [
  { label: "Help", href: "/help/", icon: CircleHelp },
  { label: "Settings", href: "/settings/", icon: Settings },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/add-site") || pathname.startsWith("/welcome");
  return pathname.startsWith(href) || `${pathname}/`.startsWith(href);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <ToastProvider>
      <a
        href="#main"
        className="fixed top-[-60px] left-6 z-50 rounded-xl bg-ink px-4 py-2.5 text-white focus:top-3"
      >
        Skip to content
      </a>
      <div className="lg:flex">
        <Sidebar pathname={pathname} />
        <div className="min-w-0 flex-1 px-4 pt-3 pb-32 sm:px-6 lg:pt-[22px] lg:pr-[22px] lg:pb-12 lg:pl-7">
          <TopBar />
          <main id="main" className="mx-auto mt-5 max-w-[1640px] lg:mt-6">
            {/* A new key per screen, so its cards rise in and the old screen fades out. */}
            <ViewTransition key={pathname} exit="page-exit" enter="none" default="none">
              <div className="page-stagger">{children}</div>
            </ViewTransition>
          </main>
        </div>
      </div>
      <BottomNav pathname={pathname} />
    </ToastProvider>
  );
}

function Sidebar({ pathname }: { pathname: string }) {
  const { used, limit, nextScan } = account.plan;
  return (
    <aside className="sticky top-0 hidden h-dvh shrink-0 py-[22px] pl-[22px] lg:block">
      <div className="flex h-full w-[248px] flex-col overflow-y-auto rounded-[28px] bg-white px-3.5 pt-7 pb-3.5">
        <Link href="/" className="self-start px-3.5" aria-label="PageSpeed Pilot home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo.svg" alt="" width={150} height={49} />
        </Link>
        <nav aria-label="Main" className="mt-11 flex flex-col gap-0.5">
          {MAIN_NAV.map((item) => (
            <SideLink key={item.href} item={item} active={isActive(pathname, item.href)} />
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 rounded-[20px] bg-canvas p-4 text-[13px]">
          <div className="flex items-baseline justify-between">
            <strong className="text-[15px] font-semibold">Weekly scans</strong>
            <span>
              {used} of {limit}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Weekly scans used"
            aria-valuenow={used}
            aria-valuemin={0}
            aria-valuemax={limit}
            className="h-2 rounded-full bg-white"
          >
            <div className="h-full rounded-full bg-blue" style={{ width: `${(used / limit) * 100}%` }} />
          </div>
          <p className="text-muted-2">{nextScan}</p>
          <Link href="/settings/billing/" className={buttonClass("dark", "sm", "mt-1 w-full")}>
            Manage plan
          </Link>
        </div>
        <nav aria-label="Account" className="mt-3 flex flex-col gap-0.5 border-t border-line pt-2">
          {FOOT_NAV.map((item) => (
            <SideLink key={item.href} item={item} active={isActive(pathname, item.href)} />
          ))}
        </nav>
      </div>
    </aside>
  );
}

function SideLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex min-h-12 items-center gap-3 rounded-full px-3.5 text-[15px] font-semibold transition-colors",
        active ? "bg-ink text-white" : "text-ink-2 hover:text-blue",
      )}
    >
      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
      {item.label}
      {item.badge ? (
        <span
          className={cx(
            "ml-auto grid min-w-5 place-items-center rounded-full px-1.5 text-xs font-bold",
            active ? "bg-white text-ink" : "bg-ink text-white",
          )}
        >
          <span className="sr-only">, </span>
          {item.badge}
          <span className="sr-only"> open</span>
        </span>
      ) : null}
    </Link>
  );
}

function RoundButton({
  label,
  href,
  icon: Icon,
  badge,
  className,
}: {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={badge ? `${label}, ${badge} unread` : label}
      className={cx(
        "relative grid size-10 shrink-0 place-items-center rounded-full bg-white text-ink transition-colors hover:bg-ink hover:text-white lg:size-12",
        className,
      )}
    >
      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
      {badge ? (
        <span className="absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-white ring-2 ring-canvas lg:top-1.5 lg:right-2">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

function TopBar() {
  const router = useRouter();
  return (
    <header className="flex items-center gap-3 lg:gap-4">
      <Link href="/" aria-label="PageSpeed Pilot home" className="lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-symbol.svg" alt="" width={26} height={40} />
      </Link>
      <form
        role="search"
        action="/search/"
        onSubmit={(e) => {
          e.preventDefault();
          const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
          router.push(`/search/?q=${encodeURIComponent(q)}`);
        }}
        className="hidden h-12 max-w-[440px] flex-1 items-center gap-2.5 rounded-full bg-white px-5 text-muted focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-blue lg:flex"
      >
        <Search aria-hidden className="size-[18px]" strokeWidth={1.75} />
        <label htmlFor="global-search" className="sr-only">
          Search
        </label>
        <input
          id="global-search"
          name="q"
          placeholder="Search scans, projects, URLs..."
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
        />
      </form>
      <div className="ml-auto flex items-center gap-2.5">
        <Link href="/add-site/" className={buttonClass("white", "md", "pr-5 pl-4 max-lg:hidden")}>
          <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
          Add site
        </Link>
        <RoundButton label="Search" href="/search/" icon={Search} className="lg:hidden" />
        <NotificationsMenu />
        <RoundButton label="Team" href="/settings/team/" icon={Users} className="max-lg:hidden" />
        <Link
          href="/settings/"
          aria-label={`Your profile, ${account.name}`}
          className="grid size-10 place-items-center rounded-full bg-ink text-sm font-bold text-white transition-colors hover:bg-blue lg:size-12"
        >
          {account.initials}
        </Link>
      </div>
    </header>
  );
}

const MORE_NAV: NavItem[] = [
  { label: "Reports", href: "/reports/", icon: ClipboardList },
  { label: "Integrations", href: "/integrations/", icon: Settings },
  { label: "Team", href: "/settings/team/", icon: Users },
  { label: "Billing", href: "/settings/billing/", icon: LayoutGrid },
  { label: "Help", href: "/help/", icon: CircleHelp },
  { label: "Settings", href: "/settings/", icon: Settings },
];

function BottomNav({ pathname }: { pathname: string }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    // Close the More sheet after navigating.
    setLastPath(pathname);
    setMoreOpen(false);
  }

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  const items = MAIN_NAV.slice(0, 4);
  const moreActive = !items.some((i) => isActive(pathname, i.href));

  return (
    <div className="lg:hidden">
      {moreOpen && (
        <div className="fixed inset-0 z-40 bg-ink/30 [animation:fade-in_200ms_ease-out]" onClick={() => setMoreOpen(false)} aria-hidden />
      )}
      {moreOpen && (
        <div
          id="more-sheet"
          role="dialog"
          aria-label="More"
          className="motion-sheet fixed inset-x-3 bottom-[104px] z-50 rounded-[28px] bg-white p-3 shadow-[0_24px_60px_-28px_rgba(2,6,24,.5)]"
        >
          <div className="flex items-center justify-between px-3 pt-1 pb-2">
            <h2 className="text-base font-semibold">More</h2>
            <button
              type="button"
              onClick={() => setMoreOpen(false)}
              aria-label="Close"
              className="grid size-10 cursor-pointer place-items-center rounded-full bg-fill"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <ul className="grid grid-cols-2 gap-1">
            {MORE_NAV.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex min-h-12 items-center gap-3 rounded-2xl px-3 font-semibold hover:bg-fill"
                >
                  <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <nav
        aria-label="Main"
        className="fixed inset-x-3 bottom-3 z-50 grid grid-cols-5 gap-1 rounded-[28px] bg-white p-2.5 shadow-[0_16px_40px_-20px_rgba(2,6,24,.35)]"
      >
        {items.map((item) => (
          <TabLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
        <button
          type="button"
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
          aria-controls="more-sheet"
          className={cx(
            "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs",
            moreActive && !moreOpen ? "bg-ink text-white" : moreOpen ? "bg-fill text-ink" : "text-muted",
          )}
        >
          <Menu aria-hidden className="size-6" strokeWidth={1.6} />
          More
        </button>
      </nav>
    </div>
  );
}

function TabLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs",
        active ? "bg-ink text-white" : "text-muted hover:text-ink",
      )}
    >
      <span className="relative">
        <Icon aria-hidden className="size-6" strokeWidth={1.6} />
        {item.badge ? (
          <span className="absolute -top-2 -right-2.5 grid size-[18px] place-items-center rounded-full bg-ink text-[10px] font-bold text-white ring-2 ring-white">
            {item.badge}
          </span>
        ) : null}
      </span>
      {item.short ?? item.label}
      {item.badge ? <span className="sr-only">, {item.badge} open</span> : null}
    </Link>
  );
}
