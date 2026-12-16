/** Screens that are designed but not built yet, keyed by URL. */
export const SECTIONS: Record<string, { title: string; screen: string; about: string }> = {
  test: { title: "Test a URL", screen: "N8", about: "Check any page once, without adding it to a project." },
  alerts: { title: "Alerts", screen: "N4", about: "Every time a page gets slower than its budget, it shows up here." },
  reports: { title: "Reports", screen: "N7", about: "Weekly and monthly speed reports to share with your team or clients." },
  integrations: { title: "Integrations", screen: "N10", about: "Connect Slack, GitHub, Google Search Console and more." },
  help: { title: "Help", screen: "N27", about: "Plain-language guides to Core Web Vitals and how to fix common issues." },
  settings: { title: "Settings", screen: "N11", about: "Your workspace, check schedule and notification settings." },
  billing: { title: "Billing", screen: "N13", about: "Your plan, weekly scan limit and invoices." },
  search: { title: "Search", screen: "N26", about: "Find any scan, project or URL." },
  notifications: { title: "Notifications", screen: "N25", about: "Finished checks, new alerts and team activity." },
  team: { title: "Team", screen: "N12", about: "Invite people and choose what each of them can change." },
  profile: { title: "Profile", screen: "N14", about: "Your name, email, password and personal preferences." },
  "add-site": { title: "Add site", screen: "N9", about: "Add a website, pick its key pages and set how often to check them." },
};

export const TAB_SCREENS: Record<string, { screen: string; about: string }> = {
  pages: { screen: "N15", about: "Every page this project checks, with its scores and what to fix first." },
  releases: { screen: "N5", about: "Each release with its speed before and after, so you see which one made things slower." },
  budgets: { screen: "N16", about: "Set limits for loading time, page weight and scores, and get an alert when a page goes over." },
  "google-data": { screen: "N17", about: "What real Chrome visitors experienced over the last 28 days." },
  competitors: { screen: "N18", about: "How your pages compare with the competitors you track." },
  tags: { screen: "N19", about: "Which third-party scripts slow your pages down and by how much." },
  "speed-and-sales": { screen: "N20", about: "How loading speed lines up with conversions and revenue." },
  settings: { screen: "N11", about: "Project name, check schedule, devices and locations." },
};
