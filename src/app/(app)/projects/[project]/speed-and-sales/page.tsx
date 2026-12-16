import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpeedSales } from "@/components/speed-sales";
import { MobileActions, ProjectHeader } from "@/components/project";
import { ButtonLink } from "@/components/ui";
import { getProject, projects } from "@/lib/data";

export function generateStaticParams() {
  return projects.map((p) => ({ project: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[project]/speed-and-sales">): Promise<Metadata> {
  const { project } = await params;
  return { title: `Speed and sales · ${getProject(project)?.name}` };
}

export default async function Page({ params }: PageProps<"/projects/[project]/speed-and-sales">) {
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
      <ProjectHeader project={project} section="Speed and sales" actions={action("")} />
      <SpeedSales project={project} />
      <MobileActions>{action("w-full")}</MobileActions>
    </>
  );
}
