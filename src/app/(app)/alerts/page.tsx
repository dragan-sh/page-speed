import { Clock } from "lucide-react";
import type { Metadata } from "next";
import { AlertsScreen } from "@/components/alerts";
import { MobileActions, PageHeading } from "@/components/project";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Alerts" };

export default function AlertsPage() {
  const settings = (cls: string) => (
    <ButtonLink href="/projects/acme-shop/budgets/" variant="white" className={cls}>
      <Clock aria-hidden className="size-[18px]" strokeWidth={1.75} />
      Budgets and notifications
    </ButtonLink>
  );
  return (
    <>
      <PageHeading
        title="Alerts"
        description="2 open alerts across your sites. We let you know when a page goes over its speed budget."
        actions={settings("")}
      />
      <AlertsScreen />
      <MobileActions>{settings("w-full")}</MobileActions>
    </>
  );
}
