import type { Metadata } from "next";
import { Suspense } from "react";
import { TestResult } from "@/components/test-result";

export const metadata: Metadata = { title: "Test result" };

export default function TestResultPage() {
  return (
    <Suspense>
      <TestResult />
    </Suspense>
  );
}
