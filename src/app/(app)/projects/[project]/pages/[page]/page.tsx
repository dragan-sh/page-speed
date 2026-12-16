import { ArrowRightLeft } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RunCheckButton, ShareButton } from "@/components/actions";
import { Filmstrip } from "@/components/filmstrip";
import { MobileActions, PageHeading } from "@/components/project";
import { FixList, InShort, LighthouseScores, MetricGauge, WhatLoadsFirst } from "@/components/result";
import { ButtonLink } from "@/components/ui";
import { getPage, getProject, projects } from "@/lib/data";

export function generateStaticParams() {
  return projects.flatMap((p) => p.pages.map((page) => ({ project: p.slug, page: page.slug })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[project]/pages/[page]">): Promise<Metadata> {
  const { project: projectSlug, page: pageSlug } = await params;
  const project = getProject(projectSlug);
  const page = project && getPage(project, pageSlug);
  return { title: page && project ? `${page.name} · ${project.name}` : undefined };
}

export default async function CheckResultPage({ params }: PageProps<"/projects/[project]/pages/[page]">) {
  const { project: projectSlug, page: pageSlug } = await params;
  const project = getProject(projectSlug);
  const page = project && getPage(project, pageSlug);
  if (!project || !page) notFound();
  const { result } = page;
  const site = project.name.replace(/\/$/, "");

  const compare = (cls: string) => (
    <ButtonLink href={`/projects/${project.slug}/releases/`} variant="white" className={cls}>
      <ArrowRightLeft aria-hidden className="size-[18px]" strokeWidth={1.75} />
      Compare with last week
    </ButtonLink>
  );

  return (
    <>
      <PageHeading
        crumbs={[
          { label: "Overview", href: "/" },
          { label: project.name, href: `/projects/${project.slug}/` },
          { label: page.name },
        ]}
        title={page.name}
        status={page.status}
        description={`${site}${page.path === "/" ? "" : page.path}, ${result.checkedAt}`}
        descriptionClassName="text-muted lg:text-sm"
        actions={
          <>
            {compare("")}
            <ShareButton label="Share" className="min-w-40" />
            <RunCheckButton label="Check again" pages={1} className="min-w-40" />
          </>
        }
      />

      <div className="mt-6 flex flex-col gap-4 lg:gap-5">
        <InShort text={result.summary} />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
          <MetricGauge metric="lcp" value={page.lcp} rating={page.lcpRating} />
          <MetricGauge metric="inp" value={page.inp} />
          <MetricGauge metric="cls" value={page.cls} />
        </div>

        <LighthouseScores scores={result.scores} />

        <div className="grid grid-cols-1 gap-4 lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
          <FixList issues={result.issues} alsoWorthDoing={result.alsoWorthDoing} />
          <WhatLoadsFirst files={result.files} />
        </div>

        <Filmstrip frames={result.frames} />
      </div>

      <MobileActions>
        {compare("w-full")}
        <div className="grid grid-cols-2 gap-2.5">
          <ShareButton label="Share" />
          <RunCheckButton label="Check again" pages={1} />
        </div>
      </MobileActions>
    </>
  );
}
