import type { Metadata } from "next";
import { PageHeading } from "@/components/project";
import { TestUrl } from "@/components/test-url";

export const metadata: Metadata = { title: "Test a URL" };

export default function TestUrlPage() {
  return (
    <>
      <PageHeading title="Test a URL" description="Check any page once, without adding it to a project." />
      <TestUrl />
    </>
  );
}
