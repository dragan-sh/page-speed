import type { Metadata } from "next";
import { AccountHeader } from "@/components/account-header";
import { BillingScreen } from "@/components/billing";

export const metadata: Metadata = { title: "Billing" };

export default function Page() {
  return (
    <>
      <AccountHeader />
      <BillingScreen />
    </>
  );
}
