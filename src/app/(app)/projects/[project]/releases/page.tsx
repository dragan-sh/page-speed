import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MobileActions, ProjectHeader } from "@/components/project";
import { ReleasesScreen } from "@/components/releases";
import { buttonClass } from "@/components/ui";
import { getProject, projects } from "@/lib/data";

export function generateStaticParams() {
  return projects.map((p) => ({ project: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[project]/releases">): Promise<Metadata> {
  const { project } = await params;
  return { title: `Releases · ${getProject(project)?.name}` };
}

export default async function ReleasesPage({ params }: PageProps<"/projects/[project]/releases">) {
  const project = getProject((await params).project);
  if (!project) notFound();

  const add = (cls: string) => (
    <a href="#add-release" className={buttonClass("white", "md", cls)}>
      <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
      Add release
    </a>
  );

  return (
    <>
      <ProjectHeader project={project} section="Releases" actions={add("")} />
      <ReleasesScreen releases={project.releases} projectSlug={project.slug} pageCount={project.pages.length} />
      <MobileActions>{add("w-full")}</MobileActions>
    </>
  );
}
