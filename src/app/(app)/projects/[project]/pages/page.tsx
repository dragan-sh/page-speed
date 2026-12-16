import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PagesScreen } from "@/components/pages-screen";
import { ProjectHeader } from "@/components/project";
import { buttonClass } from "@/components/ui";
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
      <ProjectHeader
        project={project}
        section="Pages"
        actions={
          <a href="#add-page" className={buttonClass("white")}>
            <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
            Add page
          </a>
        }
      />
      <PagesScreen project={project} />
    </>
  );
}
