import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BudgetsScreen } from "@/components/budgets-screen";
import { getProject, projects } from "@/lib/data";

export function generateStaticParams() {
  return projects.map((p) => ({ project: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[project]/budgets">): Promise<Metadata> {
  const { project } = await params;
  return { title: `Budgets · ${getProject(project)?.name}` };
}

export default async function BudgetsPage({ params }: PageProps<"/projects/[project]/budgets">) {
  const project = getProject((await params).project);
  if (!project) notFound();
  return <BudgetsScreen project={project} />;
}
