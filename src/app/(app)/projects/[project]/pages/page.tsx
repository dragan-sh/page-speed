import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/coming-soon";
import { PagesCard, ProjectHeader } from "@/components/project";
import { getProject, projects } from "@/lib/data";

export function generateStaticParams() {
  return projects.map((p) => ({ project: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[project]/pages">): Promise<Metadata> {
  const { project } = await params;
  return { title: `Pages · ${getProject(project)?.name}` };
}

export default async function ProjectPagesPage({ params }: PageProps<"/projects/[project]/pages">) {
  const project = getProject((await params).project);
  if (!project) notFound();
  return (
    <>
      <ProjectHeader project={project} />
      <div className="mt-6">
        <PagesCard project={project} />
      </div>
      <ComingSoon
        title="The full pages screen"
        screen="N15"
        about="Filters, page groups and bulk actions for every page this project checks."
      />
    </>
  );
}
