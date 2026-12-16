import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { PageStatus, Rating } from "@/lib/metrics";

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export type Tone = "dark" | "grey" | "blue";

const TONES: Record<Tone, string> = {
  dark: "bg-ink text-white",
  grey: "bg-warn text-slate",
  blue: "bg-blue-soft text-blue",
};

const STATUS: Record<PageStatus, { tone: Tone; label: string }> = {
  failing: { tone: "dark", label: "Failing" },
  "needs-work": { tone: "grey", label: "Needs work" },
  passing: { tone: "blue", label: "Passing" },
};

const RATING: Record<Rating, { tone: Tone; label: string }> = {
  poor: { tone: "dark", label: "Poor" },
  "needs-work": { tone: "grey", label: "Needs work" },
  good: { tone: "blue", label: "Good" },
};

export function Chip({
  tone,
  children,
  size = "sm",
  dot = true,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  size?: "sm" | "lg";
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full font-bold",
        size === "sm" ? "px-2.5 py-1 text-[13px] leading-none" : "px-3.5 py-1.5 text-base leading-tight",
        TONES[tone],
        className,
      )}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function StatusChip({ status, size }: { status: PageStatus; size?: "sm" | "lg" }) {
  const s = STATUS[status];
  return (
    <Chip tone={s.tone} size={size}>
      {s.label}
    </Chip>
  );
}

export function RatingChip({ rating, children }: { rating: Rating; children?: ReactNode }) {
  const r = RATING[rating];
  return <Chip tone={r.tone}>{children ?? r.label}</Chip>;
}

export function ratingLabel(rating: Rating) {
  return RATING[rating].label;
}

export function Card({ className, children, ...rest }: ComponentProps<"section">) {
  return (
    <section className={cx("motion-card rounded-3xl bg-white p-5 sm:p-6", className)} {...rest}>
      {children}
    </section>
  );
}

export function CardTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div>
      <h2 className="text-base font-semibold">{children}</h2>
      {sub && <p className="mt-1 text-sm text-muted-2">{sub}</p>}
    </div>
  );
}

type Variant = "blue" | "dark" | "white" | "soft" | "outline";

const VARIANTS: Record<Variant, string> = {
  blue: "bg-blue text-white hover:bg-ink",
  dark: "bg-ink text-white hover:bg-blue",
  white: "bg-white text-ink hover:bg-ink hover:text-white",
  soft: "bg-fill text-ink hover:bg-ink hover:text-white",
  outline: "bg-white text-ink ring-1 ring-inset ring-outline hover:bg-ink hover:text-white hover:ring-ink",
};

export function buttonClass(variant: Variant = "dark", size: "md" | "sm" = "md", className?: string) {
  return cx(
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97]",
    size === "md" ? "min-h-12 px-6 text-[15px]" : "min-h-10 px-5 text-sm",
    VARIANTS[variant],
    className,
  );
}

export function Button({
  variant,
  size,
  className,
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: "md" | "sm" }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: "md" | "sm" }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[15px] lg:text-sm">
      <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-2.5">
            {i > 0 && (
              <span aria-hidden className="text-muted">
                /
              </span>
            )}
            {item.href ? (
              <Link href={item.href} className="text-muted hover:text-ink hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
