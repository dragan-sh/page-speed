"use client";

import { BookOpen, Copy, Mail, Tag, Ticket } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { IssueDetail } from "@/lib/issues";
import { Card, cx } from "./ui";
import { useToast } from "./toast";

/** Code sample with the key word picked out, as in the design. */
function Code({ code }: { code: string }) {
  const parts = code.split(/(\bdefer\b|\bsrcset\b|\bpreload\b|\baspect-ratio\b)/);
  return (
    <pre className="mt-4 overflow-x-auto rounded-2xl bg-ink px-5 py-4 font-mono text-[15px] leading-relaxed whitespace-pre-wrap text-white [overflow-wrap:anywhere]">
      <code>
        {parts.map((p, i) =>
          i % 2 === 1 ? (
            <span key={i} className="font-bold text-blue-tint">
              {p}
            </span>
          ) : (
            p
          ),
        )}
      </code>
    </pre>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-8 first:mt-0 lg:mt-6">
      <h2 className="text-[20px] font-semibold lg:text-[18px]">{title}</h2>
      {children}
    </div>
  );
}

export function IssueBody({ issue, projectSlug }: { issue: IssueDetail; projectSlug: string }) {
  return (
    <Card className="lg:px-6 lg:py-7">
      <Section title="What's wrong">
        <p className="mt-1.5 max-w-[78ch] text-[17px] leading-relaxed text-body lg:text-base">{issue.whatsWrong}</p>
      </Section>
      <Section title="Why it matters">
        <p className="mt-1.5 max-w-[78ch] text-[17px] leading-relaxed text-body lg:text-base">{issue.whyItMatters}</p>
      </Section>
      <Section title="How to fix it">
        <p className="mt-1.5 max-w-[78ch] text-[17px] leading-relaxed text-body lg:text-base">{issue.howToFix}</p>
        {issue.code && <Code code={issue.code} />}
        <Link href="/help/" className="mt-3 inline-flex items-center gap-2 text-[17px] font-medium text-blue hover:underline lg:text-[15px]">
          <BookOpen aria-hidden className="size-4" strokeWidth={1.75} />
          Read the full guide
        </Link>
      </Section>
      <Section title="Where it happens">
        <ul className="mt-2">
          {issue.where.map((w) => (
            <li key={w.page} className="flex items-center justify-between gap-4 border-t border-line py-4 first:border-t-0 lg:py-3.5">
              {w.slug ? (
                <Link href={`/projects/${projectSlug}/pages/${w.slug}/`} className="font-medium hover:underline">
                  {w.page}
                </Link>
              ) : (
                <span className="font-medium">{w.page}</span>
              )}
              <span className="font-semibold tabular-nums">{w.change}</span>
            </li>
          ))}
        </ul>
      </Section>
    </Card>
  );
}

export function HandOffCard({ issue, pageName }: { issue: IssueDetail; pageName: string }) {
  const toast = useToast();
  const actions = [
    {
      label: "Copy for developer",
      icon: Copy,
      run: async () => {
        const text = [issue.title, "", issue.whatsWrong, "", `Fix: ${issue.howToFix}`, issue.code ?? ""].join("\n");
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          /* The toast still confirms in browsers that block the clipboard. */
        }
        toast.show({ title: "Copied for your developer", detail: "The problem, the fix and the code sample are on your clipboard." });
      },
    },
    {
      label: "Create Jira ticket",
      icon: Ticket,
      run: () =>
        toast.show({
          title: "Creating Jira ticket",
          progressMs: 1600,
          doneTitle: "Jira ticket SHOP-482 created",
          doneDetail: `"${issue.title}" was added to the Web team board.`,
        }),
    },
    {
      label: "Send by email",
      icon: Mail,
      run: () => toast.show({ title: "Email sent", detail: `We sent the ${pageName} fix to dev@acme-shop.com.` }),
    },
  ];
  return (
    <section className="motion-card blue-card on-blue rounded-3xl p-6">
      <h2 className="text-[20px] font-semibold lg:text-[17px]">Hand this to your developer</h2>
      <p className="mt-1 text-[15px] text-white/80 lg:text-sm">{issue.effort}</p>
      <div className="mt-5 flex flex-col gap-2.5 lg:mt-4">
        {actions.map(({ label, icon: Icon, run }) => (
          <button
            key={label}
            type="button"
            onClick={run}
            className="group flex min-h-14 cursor-pointer items-center justify-center gap-3 rounded-full bg-white pr-2 pl-4 text-[17px] font-medium text-ink transition-colors hover:bg-ink hover:text-white lg:min-h-12 lg:justify-between lg:text-[15px]"
          >
            {label}
            <span aria-hidden className="grid size-9 place-items-center rounded-full bg-ink text-white transition-colors group-hover:bg-blue lg:size-8">
              <Icon className="size-4" strokeWidth={1.75} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

const STATUSES = ["Open", "In progress", "Fixed, check on next scan"] as const;

export function IssueStatus({ releaseHref }: { releaseHref?: string }) {
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("Open");
  const toast = useToast();
  return (
    <Card className="lg:px-6">
      <fieldset>
        <legend className="text-[20px] font-semibold lg:text-[17px]">Status</legend>
        <div className="mt-4 flex flex-col gap-2.5 lg:mt-2">
          {STATUSES.map((s) => (
            <label
              key={s}
              className={cx(
                "flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl px-5 text-[17px] lg:min-h-12 lg:text-[15px]",
                status === s ? "bg-blue-soft ring-1 ring-blue ring-inset" : "bg-fill hover:bg-fill-2",
              )}
            >
              <input
                type="radio"
                name="issue-status"
                value={s}
                checked={status === s}
                onChange={() => {
                  setStatus(s);
                  toast.show({
                    title: `Marked as ${s.split(",")[0].toLowerCase()}`,
                    detail: s.startsWith("Fixed") ? "We will confirm it on Monday's check." : undefined,
                  });
                }}
                className="size-5"
              />
              {s}
            </label>
          ))}
        </div>
      </fieldset>
      {releaseHref && (
        <Link href={releaseHref} className="mt-5 inline-flex items-center gap-2 text-[17px] font-medium text-blue hover:underline lg:text-[15px]">
          <Tag aria-hidden className="size-4" strokeWidth={1.75} />
          See the release that introduced it
        </Link>
      )}
    </Card>
  );
}
