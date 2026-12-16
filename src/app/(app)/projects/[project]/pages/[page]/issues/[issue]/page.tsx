import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HandOffCard, IssueBody, IssueStatus } from "@/components/issue";
import { Breadcrumbs, Chip } from "@/components/ui";
import { getPage, getProject, projects } from "@/lib/data";
import { getIssue } from "@/lib/issues";
import { getRelease, releaseHref, releaseSlug } from "@/lib/releases";

type Props = PageProps<"/projects/[project]/pages/[page]/issues/[issue]">;

export function generateStaticParams() {
  return projects.flatMap((p) =>
    p.pages.flatMap((page) =>
      page.result.issues.map((_, i) => ({ project: p.slug, page: page.slug, issue: String(i + 1) })),
    ),
  );
}

export const dynamicParams = false;

async function load(params: Props["params"]) {
  const { project: projectSlug, page: pageSlug, issue: n } = await params;
  const project = getProject(projectSlug);
  const page = project && getPage(project, pageSlug);
  const issue = page && getIssue(page, Number(n));
  return { project, page, issue };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { issue, page } = await load(params);
  return { title: issue && page ? `${issue.title} · ${page.name}` : undefined };
}

export default async function IssuePage({ params }: Props) {
  const { project, page, issue } = await load(params);
  if (!project || !page || !issue) notFound();
  const release = issue.release ? getRelease(project, releaseSlug(issue.release)) : undefined;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Overview", href: "/" },
          { label: project.name, href: `/projects/${project.slug}/` },
          { label: page.name, href: `/projects/${project.slug}/pages/${page.slug}/` },
          { label: "Issue" },
        ]}
      />
      <ul className="mt-5 flex flex-wrap items-center gap-2" aria-label="About this issue">
        <li>
          <Chip tone="grey">{issue.category}</Chip>
        </li>
        <li>
          <Chip tone={issue.impact.startsWith("High") ? "dark" : "grey"}>{issue.impact}</Chip>
        </li>
        {issue.release && (
          <li>
            <Chip tone="blue" className="bg-transparent px-1">
              New since {issue.release}
            </Chip>
          </li>
        )}
      </ul>
      <h1 className="mt-3 text-[32px] leading-[1.1] font-bold tracking-[-0.03em] sm:text-[40px] lg:mt-4">{issue.title}</h1>

      <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_512px]">
        <IssueBody issue={issue} projectSlug={project.slug} />
        <div className="flex flex-col gap-5">
          <HandOffCard issue={issue} pageName={page.name} />
          <IssueStatus releaseHref={release && releaseHref(project, release.name)} />
        </div>
      </div>
    </>
  );
}
