import type { Metadata } from "next";
import { AccountHeader } from "@/components/account-header";
import { TeamScreen } from "@/components/team";

export const metadata: Metadata = { title: "Team" };

export default function Page() {
  return (
    <>
      <AccountHeader />
      <TeamScreen />
    </>
  );
}
