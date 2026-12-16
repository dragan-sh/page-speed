import type { Metadata } from "next";
import { AccountHeader } from "@/components/account-header";
import { SecurityScreen } from "@/components/security";

export const metadata: Metadata = { title: "Security" };

export default function Page() {
  return (
    <>
      <AccountHeader />
      <SecurityScreen />
    </>
  );
}
