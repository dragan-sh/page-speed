import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RunCheckButton, ShareButton } from "@/components/actions";
import { Suspense } from "react";
import { CheckFailedArea } from "@/components/check-failed";
import { LcpTrend } from "@/components/lcp-trend";
import { MetricSummaryCard, MobileActions, PagesCard, ProjectHeader, ScanHistory } from "@/components/project";
import { ButtonLink } from "@/components/ui";
import { getProject, projects } from "@/lib/data";

export function generateStaticParams() {
  return projects.map((p) => ({ project: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[project]">): Promise<Metadata> {
  const { project } = await params;
  return { title: getProject(project)?.name };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[project]">) {
  const project = getProject((await params).project);
  if (!project) notFound();
  const { metrics } = project;
  const focusPage = project.pages.find((p) => p.slug === project.trendPage) ?? project.pages[0];

  const addRelease = (cls: string) => (
    <ButtonLink href={`/projects/${project.slug}/releases/#add-release`} variant="white" className={cls}>
      <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
      Add release
    </ButtonLink>
  );

  const metricCards = (
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">
        <MetricSummaryCard kind="lcp" title="Loading" tag="LCP" {...metrics.lcp} />
        <MetricSummaryCard kind="inp" title="Responsiveness" tag="INP" {...metrics.inp} />
        <MetricSummaryCard kind="cls" title="Stability" tag="CLS" {...metrics.cls} />
        <MetricSummaryCard kind="score" title="Performance score" tag="Lighthouse" {...metrics.score} />
      </div>
  );

  return (
    <>
      <ProjectHeader
        project={project}
        actions={
          <>
            {addRelease("")}
            <ShareButton className="min-w-40" />
            <RunCheckButton pages={project.pages.length} className="min-w-40" />
          </>
        }
      />

      <Suspense fallback={metricCards}>
        <CheckFailedArea
          site={project.name}
          pagePath={focusPage.path}
          pageHref={`/projects/${project.slug}/pages/${focusPage.slug}/`}
          lastCheck={project.scans[1]?.title ?? "Monday"}
        >
          {metricCards}
        </CheckFailedArea>
      </Suspense>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-5 lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <LcpTrend
          pageName={focusPage.name}
          siteName={project.name}
          releases={project.releases}
          focusRelease={project.focusRelease}
          trend={project.trend}
          todayRating={metrics.lcp.rating}
        />
        <ScanHistory project={project} />
      </div>

      <div className="mt-4 lg:mt-5">
        <PagesCard project={project} />
      </div>

      <MobileActions>
        {addRelease("w-full")}
        <div className="grid grid-cols-2 gap-2.5">
          <ShareButton />
          <RunCheckButton pages={project.pages.length} />
        </div>
      </MobileActions>
    </>
  );
}
