"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Card, cx } from "./ui";

/** Labelled native select with the design's rounded field. */
export function Select({
  label,
  value,
  onChange,
  children,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cx("mt-4 first:mt-0", className)}>
      <label htmlFor={id} className="text-[15px] font-medium lg:text-sm">
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-12 w-full cursor-pointer appearance-none rounded-2xl bg-white pr-10 pl-4 text-[16px] ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-blue lg:text-[15px]"
        >
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2" />
      </div>
    </div>
  );
}

/** A switch with its label and an optional line under it. */
export function Toggle({
  checked,
  onChange,
  label,
  sub,
  className,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cx("flex items-center gap-4", className)}>
      <div className="flex-1">
        <p id={id} className="font-semibold">
          {label}
        </p>
        {sub && <p className="text-[13px] text-muted">{sub}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={() => onChange(!checked)}
        className={cx("relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors", checked ? "bg-blue" : "bg-track")}
      >
        <span className={cx("absolute top-1 size-5 rounded-full bg-white shadow transition-[left]", checked ? "left-6" : "left-1")} />
      </button>
    </div>
  );
}

const fieldClass =
  "mt-2 w-full rounded-2xl bg-white px-4 py-3 text-[16px] ring-1 ring-line ring-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-blue lg:text-[15px]";

/** Labelled text input. */
export function Field({ label, className, ...rest }: ComponentProps<"input"> & { label: string }) {
  const id = useId();
  return (
    <div className={cx("mt-4 first:mt-0", className)}>
      <label htmlFor={id} className="text-[15px] font-medium lg:text-sm">
        {label}
      </label>
      <input id={id} className={fieldClass} {...rest} />
    </div>
  );
}

/** The "Saved" banner that appears at the top of a settings screen. */
export function SavedBanner({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <Card role="status" className="mt-6 flex items-center gap-5 py-5 lg:px-6">
      <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-soft text-blue">
        <Check className="size-5" strokeWidth={2} />
      </span>
      <p className="flex-1 text-[19px] leading-snug lg:text-[17px]">{children}</p>
      {action}
    </Card>
  );
}

/** Pill filter buttons such as All (6) / Failing (3). */
export function FilterPills<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cx("flex flex-wrap gap-2", className)}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cx(
            "min-h-10 cursor-pointer rounded-full px-4 text-[15px] font-medium whitespace-nowrap transition-colors lg:min-h-9 lg:text-sm",
            value === o.id ? "bg-ink text-white" : "bg-fill text-ink-2 hover:bg-fill-2",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Round initials, as used for people in the design. */
export function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span aria-hidden className={cx("grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-bold text-white", className)}>
      {initials}
    </span>
  );
}
