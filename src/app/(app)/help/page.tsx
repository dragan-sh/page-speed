import type { Metadata } from "next";
import { HelpScreen } from "@/components/help";
import { PageHeading } from "@/components/project";

export const metadata: Metadata = { title: "Help" };

export default function HelpPage() {
  return (
    <>
      <PageHeading title="Help" description="Guides, answers and a way to reach us." />
      <HelpScreen />
    </>
  );
}
