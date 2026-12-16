import type { Metadata } from "next";
import { IntegrationsScreen } from "@/components/integrations";
import { PageHeading } from "@/components/project";

export const metadata: Metadata = { title: "Integrations" };

export default function IntegrationsPage() {
  return (
    <>
      <PageHeading title="Integrations" description="Bring in Google and sales data, and send results to where your team works." />
      <IntegrationsScreen />
    </>
  );
}
