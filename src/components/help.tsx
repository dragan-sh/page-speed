"use client";

import { AlertTriangle, BookOpen, ChevronDown, ChevronRight, Gauge, MessageSquare, Search, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { useToast } from "./toast";
import { Button, buttonClass, Card, cx } from "./ui";

type Faq = { id: string; q: string; a: string };

const FAQS: Faq[] = [
  {
    id: "different",
    q: "Why is my score different from PageSpeed Insights?",
    a: "We test from the same region every time and average three runs, so the number moves less. Google field data from Search Console is shown separately.",
  },
  {
    id: "how-often",
    q: "How often are my pages checked?",
    a: "Every week on Monday at 06:00 by default, and after every release. You can check daily in project settings, or run a check any time with Run check.",
  },
  {
    id: "release",
    q: "What counts as a release?",
    a: "Any deploy you tell us about: from GitHub, Netlify or Vercel, a webhook, or one you add by hand. We check your pages right after it, so a slowdown comes with its likely cause.",
  },
  {
    id: "share",
    q: "Can I share results with people who have no account?",
    a: "Yes. Every report has a share link that works without signing in, and you can send the weekly summary to any email address.",
  },
  {
    id: "cwv",
    q: "What do loading, responsiveness and stability mean?",
    a: "They are Google's Core Web Vitals. Loading (LCP) is when the main content appears. Responsiveness (INP) is how fast the page reacts to a tap. Stability (CLS) is how much the layout jumps while it loads.",
  },
  {
    id: "scores-change",
    q: "Why do scores change when I changed nothing?",
    a: "Third-party scripts, ads and the network all vary a little. Changes within about 5 points are normal. We flag a change only when it holds over several runs.",
  },
  {
    id: "ratings",
    q: "What do good, needs work and poor mean?",
    a: "They are Google's limits. Loading is good under 2.5 s and poor over 4 s. Responsiveness is good under 200 ms and poor over 500 ms. Stability is good under 0.1 and poor over 0.25.",
  },
];

type TopicLink = { label: string; href?: string; faq?: string };

const TOPICS: { icon: LucideIcon; title: string; about: string; links: TopicLink[] }[] = [
  {
    icon: BookOpen,
    title: "Getting started",
    about: "Add a site, connect Google data and read your first check.",
    links: [
      { label: "Add your first site", href: "/projects/?empty=1" },
      { label: "Connect Search Console", href: "/integrations/" },
      { label: "Read the Overview", href: "/" },
    ],
  },
  {
    icon: Gauge,
    title: "Understanding scores",
    about: "What loading, responsiveness and stability mean, in plain words.",
    links: [
      { label: "Core Web Vitals explained", faq: "cwv" },
      { label: "Why scores change", faq: "scores-change" },
      { label: "Good, needs work and poor", faq: "ratings" },
    ],
  },
  {
    icon: AlertTriangle,
    title: "Alerts and reports",
    about: "Decide who hears about what, and when.",
    links: [
      { label: "Set up alerts", href: "/settings/notifications/" },
      { label: "Weekly reports", href: "/reports/" },
      { label: "Budgets", href: "/projects/acme-shop/budgets/" },
    ],
  },
];

export function HelpScreen() {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string[]>(["different"]);
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState("");

  const words = query.trim().toLowerCase();
  const faqs = words ? FAQS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(words)) : FAQS.slice(0, 4);
  const topics = words
    ? TOPICS.map((t) => ({ ...t, links: t.links.filter((l) => `${t.title} ${l.label}`.toLowerCase().includes(words)) })).filter((t) => t.links.length)
    : TOPICS;

  const toggle = (id: string) => setOpen((all) => (all.includes(id) ? all.filter((x) => x !== id) : [...all, id]));
  const openFaq = (id: string) => {
    setQuery("");
    setOpen((all) => (all.includes(id) ? all : [...all, id]));
    requestAnimationFrame(() => document.getElementById(`faq-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  return (
    <>
      <div className="mt-6 flex h-14 max-w-[720px] items-center gap-3 rounded-full bg-white px-5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-blue lg:h-[60px]">
        <Search aria-hidden className="size-5 text-muted" strokeWidth={1.75} />
        <label htmlFor="help-search" className="sr-only">
          Search help
        </label>
        <input
          id="help-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search help, for example “LCP”"
          className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted"
        />
      </div>

      {topics.length > 0 && (
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {topics.map((t) => (
            <Card key={t.title} className="motion-lift">
              <span aria-hidden className="grid size-12 place-items-center rounded-full bg-fill">
                <t.icon className="size-5" strokeWidth={1.75} />
              </span>
              <h2 className="mt-5 text-lg font-semibold">{t.title}</h2>
              <p className="mt-1 text-[15px] text-muted">{t.about}</p>
              <ul className="mt-3">
                {t.links.map((l) => (
                  <li key={l.label}>
                    {l.href ? (
                      <Link href={l.href} className="flex min-h-10 items-center justify-between gap-3 text-[15px] hover:text-blue lg:min-h-[26px]">
                        {l.label}
                        <ChevronRight aria-hidden className="size-4" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openFaq(l.faq!)}
                        className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 text-left text-[15px] hover:text-blue lg:min-h-[26px]"
                      >
                        {l.label}
                        <ChevronRight aria-hidden className="size-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-5 grid items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <Card>
          <h2 className="text-base font-semibold">{words ? `Questions about “${query.trim()}”` : "Common questions"}</h2>
          {faqs.length === 0 ? (
            <p className="mt-4 text-muted">No answers match yet. Write to us and a person will help.</p>
          ) : (
            <ul className="mt-3">
              {(words ? faqs : [...faqs, ...FAQS.slice(4).filter((f) => open.includes(f.id))]).map((f, i) => {
                const isOpen = open.includes(f.id);
                return (
                  <li key={f.id} id={`faq-${f.id}`} style={{ "--i": i } as CSSProperties} className="motion-fade border-b border-line last:border-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${f.id}`}
                      onClick={() => toggle(f.id)}
                      className="flex min-h-[72px] w-full cursor-pointer items-center gap-4 py-4 text-left text-[17px] font-medium lg:px-1 lg:text-base"
                    >
                      <span className="flex-1">{f.q}</span>
                      <ChevronDown aria-hidden className={cx("size-5 shrink-0 transition-transform duration-200", isOpen && "rotate-180")} />
                    </button>
                    <div
                      id={`faq-a-${f.id}`}
                      className={cx("grid transition-[grid-template-rows] duration-300 ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                    >
                      <p className="max-w-[80ch] overflow-hidden text-[15px] leading-relaxed text-muted lg:px-1">
                        <span className="block pb-5">{f.a}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <section className="motion-card blue-card on-blue flex flex-col rounded-3xl p-6">
          <span aria-hidden className="grid size-12 place-items-center rounded-full bg-white/15">
            <MessageSquare className="size-5" strokeWidth={1.75} />
          </span>
          <h2 className="mt-5 text-lg font-semibold">Still stuck?</h2>
          <p className="mt-2 text-[15px] leading-relaxed opacity-90">
            Write to us and a person replies within one working day. Include the page URL if you can.
          </p>
          {writing ? (
            <form
              className="motion-fade mt-6"
              onSubmit={(e) => {
                e.preventDefault();
                setWriting(false);
                setMessage("");
                toast.show({ title: "Message sent to support", detail: "Sample: nothing was sent. In the app a person replies within one working day." });
              }}
            >
              <label htmlFor="support-message" className="text-sm font-medium">
                Your question
              </label>
              <textarea
                id="support-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="acme-shop.com/checkout got slower after v2.14..."
                className="mt-2 w-full rounded-2xl bg-white px-4 py-3 text-[16px] text-ink outline-none placeholder:text-muted focus:ring-2 focus:ring-white/60 lg:text-[15px]"
              />
              <div className="mt-3 flex gap-2.5">
                <Button variant="soft" className="flex-1 bg-white/15 text-white hover:bg-white/25" onClick={() => setWriting(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="white" className="flex-1">
                  Send
                </Button>
              </div>
            </form>
          ) : (
            <button type="button" onClick={() => setWriting(true)} className={buttonClass("white", "md", "mt-8 self-start max-sm:w-full xl:mt-auto")}>
              Contact support
            </button>
          )}
        </section>
      </div>
    </>
  );
}
