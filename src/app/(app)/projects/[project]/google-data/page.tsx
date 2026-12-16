import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GoogleData } from "@/components/google-data";
import { MobileActions, ProjectHeader } from "@/components/project";
import { ButtonLink } from "@/components/ui";
import { getProject, projects } from "@/lib/data";

export function generateStaticParams() {
  return projects.map((p) => ({ project: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[project]/google-data">): Promise<Metadata> {
  const { project } = await params;
  return { title: `Google data · ${getProject(project)?.name}` };
}

export default async function Page({ params }: PageProps<"/projects/[project]/google-data">) {
  const project = getProject((await params).project);
  if (!project) notFound();
  const action = (cls: string) => (
    <ButtonLink href={`/projects/${project.slug}/releases/#add-release`} variant="white" className={cls}>
      <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
      Add release
    </ButtonLink>
  );
  return (
    <>
      <ProjectHeader project={project} section="Google data" actions={action("")} />
      <GoogleData project={project} />
      <MobileActions>{action("w-full")}</MobileActions>
    </>
  );
}
