"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { PROJECT_TABS } from "@/lib/tabs";
import { cx } from "./ui";

/**
 * Desktop: a white pill bar with the current tab filled in.
 * Mobile: underlined tabs that scroll sideways, with no fade (locked mobile rule).
 */
export function ProjectTabs({ slug }: { slug: string }) {
  const pathname = usePathname().replace(/\/$/, "");
  const base = `/projects/${slug}`;
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname]);

  return (
    <nav aria-label="Project sections" className="-mx-4 mt-6 sm:-mx-6 lg:mx-0">
      <ul className="no-scrollbar flex gap-0 overflow-x-auto border-b border-line px-4 sm:px-6 lg:inline-flex lg:max-w-full lg:gap-1 lg:rounded-full lg:border-0 lg:bg-white lg:p-1.5">
        {PROJECT_TABS.map((tab, i) => {
          const href = tab.slug ? `${base}/${tab.slug}` : base;
          const active = tab.slug ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href;
          return (
            <li key={tab.slug} className="shrink-0">
              <Link
                ref={active ? activeRef : undefined}
                href={`${href}/`}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "relative flex min-h-12 items-center px-[11px] text-[17px] whitespace-nowrap transition-colors lg:min-h-10 lg:rounded-full lg:px-[18px] lg:text-[15px]",
                  i === 0 && "pl-0 after:left-0! lg:pl-[18px]",
                  active
                    ? "font-semibold text-ink after:absolute after:inset-x-[11px] after:bottom-[-1px] after:h-[3px] after:rounded-full after:bg-blue lg:bg-ink lg:text-white lg:after:hidden"
                    : "font-medium text-muted hover:text-ink lg:text-ink-2 lg:hover:bg-fill",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
