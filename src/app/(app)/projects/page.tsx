import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectsGate } from "@/components/empty-projects";
import { MobileActions, PageHeading } from "@/components/project";
import { ProjectsBrowser } from "@/components/projects-list";
import { ButtonLink } from "@/components/ui";
import { projects } from "@/lib/data";

export const metadata: Metadata = { title: "Projects" };

const SITES_LIMIT = 5;

export default function ProjectsPage() {
  const pages = projects.reduce((n, p) => n + p.pages.length, 0);
  const actions = (cls: string) => (
    <>
      <ButtonLink href="/integrations/" variant="white" className={cls}>
        Import from Search Console
      </ButtonLink>
      <ButtonLink href="/add-site/" variant="dark" className={cls}>
        <Plus aria-hidden className="size-[18px]" strokeWidth={1.75} />
        Add site
      </ButtonLink>
    </>
  );
  const list = (
    <>
      <PageHeading
        title="Projects"
        description={`${projects.length} sites, ${pages} pages checked on mobile every Monday.`}
        actions={actions("")}
      />
      <ProjectsBrowser sitesLeft={SITES_LIMIT - projects.length} sitesLimit={SITES_LIMIT} />
      <MobileActions>{actions("w-full")}</MobileActions>
    </>
  );
  return (
    <Suspense fallback={list}>
      <ProjectsGate>{list}</ProjectsGate>
    </Suspense>
  );
}
