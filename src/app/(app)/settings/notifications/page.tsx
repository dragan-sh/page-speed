import type { Metadata } from "next";
import { AccountHeader } from "@/components/account-header";
import { NotificationSettings } from "@/components/notification-settings";

export const metadata: Metadata = { title: "Notification settings" };

export default function Page() {
  return (
    <>
      <AccountHeader />
      <NotificationSettings />
    </>
  );
}
