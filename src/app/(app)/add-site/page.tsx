import type { Metadata } from "next";
import { AddSiteWizard } from "@/components/add-site";
import { Breadcrumbs } from "@/components/ui";

export const metadata: Metadata = { title: "Add site" };

export default function AddSitePage() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Overview", href: "/" }, { label: "Add site" }]} />
      <h1 className="mt-4 text-[32px] leading-[1.05] font-bold tracking-[-0.03em] sm:text-[40px] lg:mt-5">Add your site</h1>
      <AddSiteWizard />
    </>
  );
}
