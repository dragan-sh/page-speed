import type { Rating } from "./metrics";

export type Alert = {
  id: string;
  title: string;
  rating: Rating;
  where: string;
  detail: string;
  actions: { label: string; href: string; variant: "dark" | "blue" }[];
};

export type ResolvedAlert = { title: string; detail: string };

export const openAlerts: Alert[] = [
  {
    id: "checkout-loading",
    title: "Checkout is over its loading budget",
    rating: "poor",
    where: "acme-shop.com, since Fri 4 Dec at 14:00",
    detail: "The main content appears after 3.4 s, but your budget is 2.5 s. It started right after release v2.14.",
    actions: [
      { label: "Compare before and after v2.14", href: "/projects/acme-shop/releases/v2-14/?page=checkout", variant: "dark" },
      { label: "See the likely cause", href: "/projects/acme-shop/pages/checkout/issues/1/", variant: "blue" },
    ],
  },
  {
    id: "product-close",
    title: "Product page is close to its budget",
    rating: "needs-work",
    where: "acme-shop.com, since Fri 4 Dec",
    detail: "Loading is 3.0 s, within 10% of the 2.7 s warning line. Same release, smaller effect.",
    actions: [{ label: "Open page result", href: "/projects/acme-shop/pages/product-page/", variant: "dark" }],
  },
];

export const recentlyResolved: ResolvedAlert[] = [
  { title: "Blog posts are back within budget", detail: "Stability fixed by release v1.3, resolved 2 Dec" },
  { title: "Product page loading is back under 2.5 s", detail: "After release v2.13 (image CDN), resolved 25 Nov" },
];

/** Everything on the Resolved tab, newest first. */
export const resolvedAlerts: ResolvedAlert[] = [
  ...recentlyResolved,
  { title: "Checkout reacts to taps quickly again", detail: "acme-shop.com, resolved 28 Oct" },
  { title: "Kontakt page is back within budget", detail: "acme.de, resolved 22 Oct" },
  { title: "Category page loading is back under 2.5 s", detail: "After release v2.11 (faster search), resolved 21 Oct" },
];

export const notifySettings = [
  { icon: "mail", text: "Email to Jane and Marek" },
  { icon: "tag", text: "Slack, #web-team" },
  { icon: "clock", text: "Weekly summary on Mondays" },
  { icon: "info", text: "Repeat alerts are grouped" },
] as const;

export const budgets = { broken: 2, total: 6 };
