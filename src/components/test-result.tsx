"use client";

import { useSearchParams } from "next/navigation";
import { adHocTest, type ProfileValue } from "@/lib/adhoc";
import { RunCheckButton, ShareButton } from "./actions";
import { CheckResultBody } from "./check-result-body";
import { MobileActions, PageHeading } from "./project";

/** The result of a one-off test, read from the address so any tested URL can be opened. */
export function TestResult() {
  const params = useSearchParams();
  const test = adHocTest(params.get("id") ?? params.get("url") ?? "", (params.get("as") as ProfileValue) ?? "mobile");
  const { page } = test;
  return (
    <>
      <PageHeading
        crumbs={[
          { label: "Overview", href: "/" },
          { label: "Test a URL", href: "/test/" },
          { label: "Result" },
        ]}
        title={test.url}
        titleClassName="text-[24px] sm:text-[32px] lg:text-[36px]"
        status={test.status}
        description={`One-off test, ${page.result.checkedAt}`}
        descriptionClassName="text-muted lg:text-sm"
        actions={
          <>
            <ShareButton label="Share" className="min-w-40" />
            <RunCheckButton label="Test again" pages={1} className="min-w-40" />
          </>
        }
      />
      <CheckResultBody page={page} />
      <MobileActions>
        <div className="grid grid-cols-2 gap-2.5">
          <ShareButton label="Share" />
          <RunCheckButton label="Test again" pages={1} />
        </div>
      </MobileActions>
    </>
  );
}
