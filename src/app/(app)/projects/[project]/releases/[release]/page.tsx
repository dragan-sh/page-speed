import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShareButton } from "@/components/actions";
import { MobileActions, PageHeading } from "@/components/project";
import { ReleaseCompare } from "@/components/release-compare";
import { ButtonLink } from "@/components/ui";
import { getProject, projects } from "@/lib/data";
import { compareRelease, getRelease, releaseSlug } from "@/lib/releases";

type Props = PageProps<"/projects/[project]/releases/[release]">;

export function generateStaticParams() {
  return projects.flatMap((p) => p.releases.map((r) => ({ project: p.slug, release: releaseSlug(r.name) })));
}

export const dynamicParams = false;

async function load(params: Props["params"]) {
  const { project: projectSlug, release: slug } = await params;
  const project = getProject(projectSlug);
  const release = project && getRelease(project, slug);
  return { project, release };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project, release } = await load(params);
  return { title: project && release ? `${release.name} · ${project.name}` : undefined };
}

export default async function ReleaseComparePage({ params }: Props) {
  const { project, release } = await load(params);
  if (!project || !release) notFound();
  const comparison = compareRelease(project, release);
  const top = comparison.pages[0];
  const fixHref = comparison.fix
    ? `/projects/${project.slug}/pages/${comparison.fix.page}/issues/${comparison.fix.number}/`
    : `/projects/${project.slug}/pages/${top.slug}/`;
  const fixLabel = comparison.fix ? "See the fix" : "See the page";
  const lcpRatings = Object.fromEntries(project.pages.map((p) => [p.slug, p.lcpRating]));

  return (
    <>
      <PageHeading
        crumbs={[
          { label: "Overview", href: "/" },
          { label: project.name, href: `/projects/${project.slug}/` },
          { label: "Releases", href: `/projects/${project.slug}/releases/` },
          { label: release.name },
        ]}
        title={comparison.headline}
        description={comparison.subtitle}
        descriptionClassName="text-body lg:text-sm"
        actions={
          <>
            <ShareButton label="Share comparison" className="min-w-40" />
            <ButtonLink href={fixHref} variant="dark" className="min-w-40">
              {fixLabel}
            </ButtonLink>
          </>
        }
      />
      <Suspense>
        <ReleaseCompare comparison={comparison} projectSlug={project.slug} lcpRatings={lcpRatings} />
      </Suspense>
      <MobileActions>
        <div className="grid grid-cols-2 gap-2.5">
          <ShareButton label="Share comparison" className="px-3" />
          <ButtonLink href={fixHref} variant="dark">
            {fixLabel}
          </ButtonLink>
        </div>
      </MobileActions>
    </>
  );
}
