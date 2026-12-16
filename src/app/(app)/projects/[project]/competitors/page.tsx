import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Competitors } from "@/components/competitors";
import { MobileActions, ProjectHeader } from "@/components/project";
import { buttonClass } from "@/components/ui";
import { getProject, projects } from "@/lib/data";

export function generateStaticParams() {
  return projects.map((p) => ({ project: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[project]/competitors">): Promise<Metadata> {
  const { project } = await params;
  return { title: `Competitors · ${getProject(project)?.name}` };
}

export default async function Page({ params }: PageProps<"/projects/[project]/competitors">) {
  const project = getProject((await params).project);
  if (!project) notFound();
  const action = (cls: string) => (
    <a href="#add-competitor" className={buttonClass("white", "md", cls)}>
      <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
      Add competitor
    </a>
  );
  return (
    <>
      <ProjectHeader project={project} section="Competitors" actions={action("")} />
      <Competitors project={project} />
      <MobileActions>{action("w-full")}</MobileActions>
    </>
  );
}
