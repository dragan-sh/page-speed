"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useToast } from "./toast";
import { Button, buttonClass } from "./ui";

/**
 * When today's check could not finish (N29, opened with ?check=failed), a dark banner explains why
 * and the numbers under it are greyed out, because they come from the last good check.
 */
export function CheckFailedArea({
  site,
  pagePath,
  pageHref,
  lastCheck,
  children,
}: {
  site: string;
  pagePath: string;
  pageHref: string;
  lastCheck: string;
  children: ReactNode;
}) {
  const failed = useSearchParams().get("check") === "failed";
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [retrying, setRetrying] = useState(false);

  if (!failed) return <>{children}</>;

  const retry = () => {
    setRetrying(true);
    toast.show({
      title: `Checking ${site}${pagePath} again`,
      detail: "From Frankfurt, on a 4G connection",
      progressMs: 3600,
      doneTitle: "Check finished",
      doneDetail: "The page answered this time. The numbers are up to date.",
    });
    setTimeout(() => {
      setRetrying(false);
      router.replace(pathname, { scroll: false });
    }, 3600);
  };

  return (
    <>
      <section
        role="alert"
        className="motion-card mt-6 flex flex-col gap-5 rounded-3xl bg-ink p-5 text-white sm:p-6 lg:flex-row lg:items-center"
      >
        <div className="flex flex-1 gap-4">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-white/10">
            <AlertTriangle className="size-5" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="text-lg font-semibold lg:text-base">Today&apos;s check didn&apos;t finish</h2>
            <p className="mt-1 text-[15px] leading-snug text-white/80 lg:text-sm">
              {site}
              {pagePath} returned error 503 three times in a row, so we couldn&apos;t measure it. The numbers below are from the last check on{" "}
              {lastCheck}.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 lg:flex lg:gap-3">
          <Link href={pageHref} className={buttonClass("blue", "md", "lg:min-w-40")}>
            See details
          </Link>
          <Button variant="white" onClick={retry} disabled={retrying} className="lg:min-w-40">
            {retrying ? "Checking..." : "Try again"}
          </Button>
        </div>
      </section>
      <div data-stale className="[&_.segment-bar]:opacity-25 [&_.segment-bar]:grayscale [&_.stat-value]:text-muted-2/50">
        {children}
      </div>
    </>
  );
}
