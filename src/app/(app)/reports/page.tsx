import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { MobileActions, PageHeading } from "@/components/project";
import { ReportsScreen } from "@/components/reports";
import { buttonClass } from "@/components/ui";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  const all = (cls: string) => (
    <a href="#earlier-reports" className={buttonClass("white", "md", cls)}>
      <BookOpen aria-hidden className="size-[18px]" strokeWidth={1.75} />
      All reports
    </a>
  );
  return (
    <>
      <PageHeading
        title="Reports"
        description="Share a plain summary of your site speed with people who don't use PageSpeedPilot."
        actions={all("")}
      />
      <ReportsScreen />
      <MobileActions>{all("w-full")}</MobileActions>
    </>
  );
}
