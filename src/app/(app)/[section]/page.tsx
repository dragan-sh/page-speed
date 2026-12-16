import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/coming-soon";
import { PageHeading } from "@/components/project";
import { ButtonLink } from "@/components/ui";
import { SECTIONS } from "@/lib/sections";

export function generateStaticParams() {
  return Object.keys(SECTIONS).map((section) => ({ section }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[section]">): Promise<Metadata> {
  const { section } = await params;
  return { title: SECTIONS[section]?.title };
}

export default async function SectionPage({ params }: PageProps<"/[section]">) {
  const { section } = await params;
  const info = SECTIONS[section];
  if (!info) notFound();
  return (
    <>
      <PageHeading crumbs={[{ label: "Overview", href: "/" }, { label: info.title }]} title={info.title} description={info.about} />
      <ComingSoon {...info} />
      {section === "profile" && (
        <ButtonLink href="/sign-in/" variant="white" className="mt-4 w-full sm:w-auto">
          Sign out
        </ButtonLink>
      )}
    </>
  );
}
