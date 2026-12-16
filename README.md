# PageSpeed Pilot

A clickable showcase of PageSpeed Pilot, a web app for measuring and tracking how page speed changes over time. It is a front-end prototype: every screen runs on sample data (acme-shop.com), with no back end, sign-in or API keys.

The screens follow the locked Option 3 designs (desktop and mobile, N0 to N29).

## Built so far

- App shell: sidebar and top bar on desktop, top bar and floating bottom bar on mobile
- **N1 Project overview** (`/projects/acme-shop/`): Core Web Vitals cards, an interactive loading-time chart with release markers and 7, 30 and 90 day ranges, scan history and the pages table
- **N2 Check result** (`/projects/acme-shop/pages/checkout/`): the summary, metric gauges, Lighthouse scores, what to fix first, what loads first and a filmstrip that plays in slow motion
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
