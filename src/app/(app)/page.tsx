import { ShareButton } from "@/components/actions";
import { LcpTrend } from "@/components/lcp-trend";
import { PagesByStatus, SitesCard } from "@/components/overview";
import { MobileActions, PageHeading, StatCard } from "@/components/project";
import { ButtonLink } from "@/components/ui";
import { account, getProject, overview, projects } from "@/lib/data";

export default function OverviewPage() {
  const shop = getProject("acme-shop")!;
  const passing = overview.sitesPassing;
  const alerts = projects.reduce((n, p) => n + p.openAlerts, 0);
  const { good, needsWork, poor } = overview.byStatus;
  const total = good + needsWork + poor;
  const review = (cls: string) => (
    <ButtonLink href="/projects/acme-shop/releases/v2-14/" variant="white" className={cls}>
      Review what changed
    </ButtonLink>
  );

  return (
    <>
      <PageHeading
        title={`Good morning, ${account.firstName}`}
        description={
          <>
            2 of your 3 sites pass Google&apos;s speed check. Checkout on acme-shop.com got slower after last
            Friday&apos;s release v2.14.
            <span className="mt-2 block text-[15px] text-muted-2 lg:text-sm">
              Mobile data from Google, last 28 days. Last checked {overview.lastChecked}.
            </span>
          </>
        }
        actions={
          <>
            {review("")}
            <ShareButton variant="dark" className="min-w-40" />
          </>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-4 lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <LcpTrend
          title="Loading time on mobile"
          subtitle="acme-shop.com, checkout page. Dashed lines are releases."
          pageName="Checkout"
          siteName={shop.name}
          releases={shop.releases}
          focusRelease={shop.focusRelease}
          trend={shop.trend}
          todayRating={shop.metrics.lcp.rating}
        />
        <PagesByStatus />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-5 lg:gap-5 xl:grid-cols-4">
        <StatCard
          title="Sites passing"
          tag="Google check"
          value={`${passing} of ${projects.length}`}
          chip={{ tone: "grey", label: "Needs work" }}
          note="acme-shop.com fails"
          segments={[{ pct: (passing / projects.length) * 100, color: "bg-blue" }]}
        />
        <StatCard
          title="Pages checked"
          tag="All sites"
          value={String(total)}
          chip={{ tone: "blue", label: `${good} good` }}
          note={`${needsWork + poor} need work`}
          segments={[
            { pct: (good / total) * 100, color: "bg-blue" },
            { pct: (needsWork / total) * 100, color: "bg-slate" },
            { pct: (poor / total) * 100, color: "bg-ink" },
          ]}
        />
        <StatCard
          title="Slowest loading"
          tag="LCP"
          value="3.1 s"
          chip={{ tone: "dark", label: "Poor" }}
          note="acme-shop.com checkout"
          segments={[
            { pct: 55, color: "bg-ink" },
            { pct: 22, color: "bg-ink" },
          ]}
        />
        <StatCard
          title="Open alerts"
          tag="This week"
          value={String(alerts)}
          chip={{ tone: "grey", label: "New" }}
          note="1 since v2.14"
          segments={[{ pct: 40, color: "bg-ink" }]}
        />
      </div>

      <div className="mt-4 lg:mt-5">
        <SitesCard />
      </div>

      <MobileActions>
        <div className="grid grid-cols-2 gap-2.5">
          {review("")}
          <ShareButton variant="dark" />
        </div>
      </MobileActions>
    </>
  );
}
