import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cx } from "./ui";

const glass = "border border-white/45 bg-white/15 backdrop-blur-md shadow-[0_20px_40px_-24px_rgba(7,20,80,.55)]";

/** The blue panel beside the sign-in and sign-up forms, with a few floating cards from the product. */
export function AuthShowcase() {
  const bars = [
    { h: 88, c: "bg-blue" },
    { h: 84, c: "bg-blue" },
    { h: 76, c: "bg-blue" },
    { h: 68, c: "bg-blue" },
    { h: 52, c: "bg-[#9EB8FA]" },
    { h: 44, c: "bg-[#9EB8FA]" },
    { h: 36, c: "bg-ink" },
    { h: 26, c: "bg-ink" },
  ];
  return (
    <aside
      aria-hidden
      className="relative hidden flex-1 overflow-hidden rounded-[28px] text-white lg:block"
      style={{
        background:
          "radial-gradient(90% 70% at 85% 5%, #9db9ff 0%, rgba(157,185,255,0) 60%), linear-gradient(170deg, #4b7cf2 0%, #2453e4 45%, #1e44d2 100%)",
      }}
    >
      <div className="absolute inset-x-[6%] top-[8%] h-[56%]">
        {/* Conversion by loading time */}
        <div className="absolute top-[4%] left-[3%] w-[54%] -rotate-3 rounded-[22px] bg-white p-5 text-ink shadow-[0_30px_60px_-30px_rgba(7,20,80,.6)]">
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-semibold">Conversion by loading time</span>
            <span className="rounded-full bg-blue-soft px-2 py-0.5 text-xs font-bold text-blue">● Live</span>
          </div>
          <div className="mt-4 flex h-36 items-end gap-[3%]">
            {bars.map((b, i) => (
              <span key={i} className="relative h-full flex-1 rounded-full bg-[#EEF0F5]">
                <span className={cx("motion-grow-h absolute inset-x-0 bottom-0 rounded-full", b.c)} style={{ height: `${b.h}%`, "--i": i } as CSSProperties} />
              </span>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted">
            <span>1 s</span>
            <span>5 s+</span>
          </div>
        </div>

        {/* Speed score */}
        <div className={cx("absolute top-[2%] right-[2%] flex w-[30%] rotate-3 items-center gap-3 rounded-[22px] p-4", glass)}>
          <svg viewBox="0 0 48 48" className="size-14 shrink-0">
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="5" />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="#fff"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${0.91 * 125.6} 125.6`}
              transform="rotate(-90 24 24)"
            />
            <text x="24" y="29" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">
              91
            </text>
          </svg>
          <div className="min-w-0 text-sm leading-tight">
            <p className="text-white/80">Speed score</p>
            <p className="truncate font-bold">acme-blog.com</p>
            <p className="text-xs text-white/80">+3 this week</p>
          </div>
        </div>

        {/* Failing alert */}
        <div className="absolute top-[38%] right-[4%] flex w-auto max-w-[36%] -rotate-2 items-center gap-3 rounded-[22px] bg-white p-4 text-ink shadow-[0_24px_50px_-28px_rgba(7,20,80,.6)]">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white">
            <TriangleAlert className="size-5" strokeWidth={1.75} />
          </span>
          <span className="leading-tight">
            <span className="block font-bold whitespace-nowrap">Checkout is failing</span>
            <span className="text-xs text-muted">+1.5 s since v2.14</span>
          </span>
        </div>

        {/* Loading time */}
        <div className={cx("absolute top-[66%] left-[10%] w-[44%] rotate-1 rounded-[22px] p-5", glass)}>
          <div className="flex items-baseline justify-between">
            <span className="font-semibold">Loading time</span>
            <span className="text-xl font-bold">1.9 s</span>
          </div>
          <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="mt-4 h-12 w-full">
            <path d="M0,4 C20,6 30,8 50,12 S80,16 100,18 L100,24 L0,24 Z" fill="rgba(255,255,255,.18)" />
            <path d="M0,4 C20,6 30,8 50,12 S80,16 100,18" fill="none" stroke="#fff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        {/* Weekly report */}
        <div className={cx("absolute top-[78%] right-[4%] flex items-center gap-3 rounded-full py-2 pr-5 pl-2", glass)}>
          <span className="flex -space-x-2">
            {["JD", "MK", "AL"].map((i, n) => (
              <span
                key={i}
                className={cx(
                  "grid size-8 place-items-center rounded-full text-[10px] font-bold ring-2 ring-white/70",
                  n === 0 ? "bg-ink text-white" : "bg-white text-blue",
                )}
              >
                {i}
              </span>
            ))}
          </span>
          <span className="text-sm font-medium">Weekly report sent to 3 people</span>
        </div>
      </div>

      <div className="absolute inset-x-[6%] bottom-[6%]">
        <p className="max-w-[16ch] text-[44px] leading-[1.08] font-bold tracking-[-0.03em] xl:text-5xl">
          Know when your site gets slower, and why.
        </p>
        <p className="mt-6 max-w-[46ch] text-lg text-white/90">
          PageSpeed Pilot checks your key pages every week, ties every change to a release and tells you what to fix first.
        </p>
      </div>
    </aside>
  );
}

export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <Link href="/" aria-label="PageSpeed Pilot home" className="self-start">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.svg" alt="" width={186} height={61} className="h-auto w-[150px] lg:w-[186px]" />
      </Link>
      <main className="motion-card mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-8 lg:py-12">{children}</main>
      <p className="text-center text-sm">
        © 2026 PageSpeed Pilot.{" "}
        <Link href="/help/" className="text-blue hover:underline">
          Privacy
        </Link>{" "}
        and{" "}
        <Link href="/help/" className="text-blue hover:underline">
          Terms
        </Link>
      </p>
    </>
  );
}

export function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        d="M20.5 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.8a4.2 4.2 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.6-3.9 2.6-6.5ZM12 21c2.4 0 4.4-.8 5.9-2.2l-2.9-2.2c-.8.5-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H4v2.3A9 9 0 0 0 12 21ZM7 13.8a5.4 5.4 0 0 1 0-3.5V8H4a9 9 0 0 0 0 8.1l3-2.3ZM12 6.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6A9 9 0 0 0 4 8l3 2.3c.7-2.1 2.7-3.7 5-3.7Z"
      />
    </svg>
  );
}
