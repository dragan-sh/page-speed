# PageSpeed Pilot

A clickable showcase of PageSpeed Pilot, a web app for measuring and tracking how page speed changes over time. It is a front-end prototype: every screen runs on sample data (acme-shop.com), with no back end, sign-in or API keys.

The screens follow the locked Option 3 designs (desktop and mobile, N0 to N29).

## Built so far

- App shell: sidebar and top bar on desktop, top bar and floating bottom bar on mobile
- **N0 Overview** (`/`): loading-time chart, pages by status, summary cards and every site with its 28-day trend
- **N1 Project overview** (`/projects/acme-shop/`, also `acme-blog` and `acme-de`): Core Web Vitals cards, an interactive loading-time chart with release markers and 7, 30 and 90 day ranges, scan history and the pages table
- **N2 Check result** (`/projects/acme-shop/pages/checkout/` and every other page): the summary, metric gauges, Lighthouse scores, what to fix first, what loads first and a filmstrip that plays in slow motion
- **N3 Issue** (`/projects/acme-shop/pages/checkout/issues/1/`, linked from every "Fix these first" item): what's wrong, why it matters, how to fix it, hand-off actions and a status you can change
- **N5 Releases** (`/projects/acme-shop/releases/`): every release with its effect, and a form that adds a new one
- **N6 Release compare** (`/projects/acme-shop/releases/v2-14/`, and every other release): before and after for each page, the change in one number, side-by-side filmstrips and what the release added
- **N4 Alerts** (`/alerts/`): open and resolved alerts, mute for 7 days, how you're notified and budgets
- **N7 Reports** (`/reports/`): a live preview that follows the report settings, earlier reports, sharing and a weekly schedule
- **N21 Projects** (`/projects/`): filter, search and sort the sites
- **N9 Add site** (`/add-site/`): a three-step wizard that ends with a simulated first check
- **N8 Test a URL** (`/test/`): run a one-off test of any address and open its result
- **N22 Sign in** and **N23 Sign up** (`/sign-in/`, `/sign-up/`): any details sign you in
- Screens not built yet show a short "on its way" card, so every link goes somewhere

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
```

## Deploy

The site is a static export (`output: "export"`), so it deploys to Vercel with no settings: import the repo and press Deploy. Any static host works too; upload the `out` folder.

## Where things live

- `src/lib/data.ts`: all sample data
- `src/lib/series.ts`: the daily loading-time series behind the chart
- `src/components/`: the shell, cards, chart and result sections
- `src/app/(app)/`: the routes
- `public/brand/`: the logo from the locked brand files

## Motion

Every screen uses the same small set of motion rules, defined in `src/app/globals.css`:

- Cards rise into place one after another when a screen opens, and the old screen fades out quickly when you navigate (React view transitions).
- Bars grow from zero, chart lines draw from left to right, release markers fade in and big numbers count up (`src/components/count-up.tsx`).
- Buttons press in slightly, and clickable cards lift under the pointer.
- With the system's reduced-motion setting on, everything appears without animation.
