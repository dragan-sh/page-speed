import type { ReactNode } from "react";
import { ACCOUNT_TABS } from "@/lib/account";
import { PageHeading } from "./project";
import { TabNav } from "./tab-nav";

/** Title and tabs shared by the account settings screens (N12 to N14). */
export function AccountHeader({ actions }: { actions?: ReactNode }) {
  return (
    <>
      <PageHeading title="Account settings" description="Your profile, team, plan and notifications." actions={actions} />
      <TabNav tabs={ACCOUNT_TABS} label="Account sections" />
    </>
  );
}
