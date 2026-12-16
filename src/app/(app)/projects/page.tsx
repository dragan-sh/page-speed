import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";
import { PageHeading } from "@/components/project";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <>
      <PageHeading crumbs={[{ label: "Overview", href: "/" }, { label: "Projects" }]} title="Projects" description="Every site you track." />
      <ComingSoon title="The projects list" screen="N21" about="All your projects with their status, score and trend." />
    </>
  );
}
