import type { Metadata } from "next";
import { Onboarding } from "@/components/onboarding";
import { PageHeading } from "@/components/project";
import { ButtonLink } from "@/components/ui";
import { account } from "@/lib/data";

export const metadata: Metadata = { title: "Welcome" };

export default function WelcomePage() {
  return (
    <>
      <PageHeading
        title={`Welcome, ${account.firstName}`}
        description="Let's get acme-shop.com ready. Your first check is already running."
        actions={
          <ButtonLink href="/" variant="white" className="min-w-40">
            Skip setup
          </ButtonLink>
        }
      />
      <Onboarding />
    </>
  );
}
