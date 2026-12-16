/** Sample data for the account settings screens (N12 to N14) and integrations (N10). */

export const ACCOUNT_TABS = [
  { label: "My profile", href: "/settings", exact: true },
  { label: "Security", href: "/settings/security" },
  { label: "Team", href: "/settings/team" },
  { label: "Notifications", href: "/settings/notifications" },
  { label: "Billing", href: "/settings/billing" },
];

export type Access = "Member" | "Admin" | "Super Admin";

export type Member = {
  id: string;
  initials: string;
  name: string;
  email: string;
  team: string;
  access: Access;
  pending?: boolean;
};

export const MEMBERS: Member[] = [
  { id: "jd", initials: "JD", name: "Jane Doe", email: "jane@acme-shop.com", team: "Acme Marketing", access: "Super Admin" },
  { id: "mk", initials: "MK", name: "Marek Kovač", email: "marek@acme-shop.com", team: "Acme Marketing", access: "Admin" },
  { id: "al", initials: "AL", name: "Ana Lukić", email: "ana@acme-shop.com", team: "Acme Germany", access: "Member" },
];

export const ACCESS_TYPES: { id: Access; sub: string }[] = [
  { id: "Member", sub: "View and scan" },
  { id: "Admin", sub: "Plus settings" },
  { id: "Super Admin", sub: "Plus billing" },
];

export const ACCESS_MATRIX: { can: string; allowed: Access[] }[] = [
  { can: "See results and run scans", allowed: ["Member", "Admin", "Super Admin"] },
  { can: "Change budgets, alerts and projects", allowed: ["Admin", "Super Admin"] },
  { can: "Invite people and manage billing", allowed: ["Super Admin"] },
];

export const TEAMS = ["Acme Marketing", "Acme Germany"];

export type Plan = { id: string; name: string; price: number; scans: string; perks: string[] };

export const PLANS: Plan[] = [
  { id: "free", name: "Free", price: 0, scans: "10 weekly scans, 1 project", perks: ["1 user", "5 pages per project", "Basic alerts"] },
  { id: "freelancer", name: "Freelancer", price: 10, scans: "100 weekly scans, 3 projects", perks: ["1 user", "10 pages per project", "Reports kept 6 months"] },
  { id: "pro", name: "Pro", price: 49, scans: "500 weekly scans, 5 projects", perks: ["5 users", "Google data, competitors, tags", "Speed and sales"] },
  { id: "agency", name: "Agency", price: 149, scans: "3,000 weekly scans, 25 projects", perks: ["Unlimited users", "Client workspaces", "White-label reports"] },
];

export const INVOICES = [
  { id: "12/26", date: "1 Dec 2026", amount: "€49.00", plan: "Pro" },
  { id: "11/26", date: "1 Nov 2026", amount: "€49.00", plan: "Pro" },
  { id: "10/26", date: "1 Oct 2026", amount: "€10.00", plan: "Freelancer" },
];

export const ROLES = [
  { id: "marketing", label: "Marketing or SEO lead", sub: "Plain verdicts first", about: "As a marketing or SEO lead, every result opens with a plain verdict and what it means for ranking and sales. Technical detail is one click away." },
  { id: "developer", label: "Developer", sub: "Technical detail first", about: "As a developer, every result opens with the waterfall, the exact files and the fix steps. The plain verdict sits on top in one line." },
  { id: "agency", label: "Agency", sub: "Client view first", about: "As an agency, results open in the client view you can share as is, with your own logo on reports." },
  { id: "founder", label: "Founder or owner", sub: "Money and risk first", about: "As a founder or owner, every result opens with what speed costs in sales and what to fix first. Detail is one click away." },
];

export type Integration = {
  id: string;
  mark: string;
  name: string;
  about: string;
  connectedAs?: string;
  action: "Connect" | "Copy code for developer" | "Copy URL" | "Manage keys";
  markClass?: string;
};

export const INTEGRATION_GROUPS: { title: string; sub: string; items: Integration[] }[] = [
  {
    title: "Data sources",
    sub: "Real data from Google and your visitors.",
    items: [
      { id: "gsc", mark: "GSC", name: "Google Search Console", about: "Page groups and the data Google ranks on.", connectedAs: "acme-shop.com", action: "Connect", markClass: "bg-blue-soft text-blue" },
      { id: "ga4", mark: "GA4", name: "Google Analytics 4", about: "Conversions and bounce rate for the Speed and sales view.", connectedAs: "purchase event", action: "Connect" },
      { id: "snippet", mark: "</>", name: "Real-user snippet", about: "One line of code that measures every real visit. Needed for Speed and sales.", action: "Copy code for developer" },
    ],
  },
  {
    title: "Alerts and hand-off",
    sub: "Send alerts and fixes to where your team works.",
    items: [
      { id: "slack", mark: "S", name: "Slack", about: "Alerts and weekly summary in a channel.", connectedAs: "#web-team", action: "Connect", markClass: "bg-[#f3e8ff] text-[#7e22ce]" },
      { id: "teams", mark: "T", name: "Microsoft Teams", about: "Alerts and weekly summary in a channel.", action: "Connect", markClass: "bg-blue-soft text-blue" },
      { id: "jira", mark: "J", name: "Jira", about: "Create a ticket from any issue, with the fix steps filled in.", action: "Connect", markClass: "bg-blue-soft text-blue" },
    ],
  },
  {
    title: "Releases",
    sub: "Add releases automatically, so every slowdown has a cause.",
    items: [
      { id: "github", mark: "GH", name: "GitHub", about: "Add a release for every deploy or tag.", action: "Connect", markClass: "bg-ink text-white" },
      { id: "netlify", mark: "N", name: "Netlify or Vercel", about: "Add a release when a production deploy finishes.", action: "Connect", markClass: "bg-blue-soft text-blue" },
      { id: "webhook", mark: "W", name: "Webhook", about: "For any other tool: one call adds a release.", action: "Copy URL" },
    ],
  },
  {
    title: "Reporting",
    sub: "Use speed data in your own dashboards.",
    items: [
      { id: "looker", mark: "LS", name: "Looker Studio", about: "Put speed data next to your marketing dashboards.", action: "Connect", markClass: "bg-blue-soft text-blue" },
      { id: "api", mark: "API", name: "CSV and API", about: "Export any table, or pull data with an API key.", connectedAs: "2 keys", action: "Manage keys" },
    ],
  },
];
