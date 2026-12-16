"use client";

import { Check, Globe, Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { MobileActions, PageHeading } from "./project";
import { buttonClass, Card } from "./ui";

/** Shows the empty account (N28) when the URL has ?empty=1, so the showcase can open it. */
export function ProjectsGate({ children }: { children: ReactNode }) {
  const empty = useSearchParams().get("empty") === "1";
  return empty ? <EmptyProjects /> : <>{children}</>;
}

function EmptyProjects() {
  const buttons = (cls: string) => (
    <>
      <Link href="/test/" className={buttonClass("soft", "md", cls)}>
        Test a URL first
      </Link>
      <Link href="/add-site/" className={buttonClass("dark", "md", cls)}>
        <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
        Add site
      </Link>
    </>
  );
  return (
    <>
      <PageHeading title="Projects" description="Add a site to start checking its speed." />
      <Card className="mt-6 flex flex-col items-center px-6 py-16 text-center lg:min-h-[640px] lg:justify-center">
        <span aria-hidden className="motion-pop grid size-[120px] place-items-center rounded-full bg-blue-soft text-blue">
          <Globe className="size-12" strokeWidth={1.5} />
        </span>
        <h2 className="mt-10 text-[28px] leading-tight font-semibold tracking-[-0.02em] lg:text-[34px]">Add your first site</h2>
        <p className="mt-4 max-w-[480px] text-[17px] leading-snug text-muted lg:text-base">
          Enter your homepage and up to 4 key pages. We run the first check right away and then every Monday.
        </p>
        <div className="mt-7 flex gap-4 max-lg:hidden">{buttons("min-w-40")}</div>
        <ul className="mt-12 flex flex-col gap-3 text-[15px] text-muted sm:flex-row sm:gap-7 lg:text-sm">
          {["Free for one site", "No code needed", "Results in about 2 minutes"].map((t) => (
            <li key={t} className="flex items-center justify-center gap-2">
              <Check aria-hidden className="size-4" />
              {t}
            </li>
          ))}
        </ul>
      </Card>
      <MobileActions>{buttons("w-full")}</MobileActions>
    </>
  );
}
