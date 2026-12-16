import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/coming-soon";
import { ProjectHeader } from "@/components/project";
import { getProject, projects } from "@/lib/data";
import { TAB_SCREENS } from "@/lib/sections";
import { PROJECT_TABS } from "@/lib/tabs";

export function generateStaticParams() {
  return projects.flatMap((p) =>
    Object.keys(TAB_SCREENS)
      .filter((tab) => tab !== "pages" && tab !== "releases")
      .map((tab) => ({ project: p.slug, tab })),
  );
}

export const dynamicParams = false;

function tabLabel(tab: string) {
  return PROJECT_TABS.find((t) => t.slug === tab)?.label ?? tab;
}

export async function generateMetadata({ params }: PageProps<"/projects/[project]/[tab]">): Promise<Metadata> {
  const { project, tab } = await params;
  return { title: `${tabLabel(tab)} · ${getProject(project)?.name}` };
}

export default async function ProjectTabPage({ params }: PageProps<"/projects/[project]/[tab]">) {
  const { project: slug, tab } = await params;
  const project = getProject(slug);
  const info = TAB_SCREENS[tab];
  if (!project || !info) notFound();
  return (
    <>
      <ProjectHeader project={project} />
      <ComingSoon title={tabLabel(tab)} {...info} />
    </>
  );
}
