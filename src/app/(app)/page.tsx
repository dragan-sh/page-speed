import { ComingSoon } from "@/components/coming-soon";
import { PageHeading } from "@/components/project";

export default function OverviewPage() {
  return (
    <>
      <PageHeading crumbs={[{ label: "Overview" }]} title="Good morning, Jamie" description="All your sites at a glance." />
      <ComingSoon
        title="The overview"
        screen="N0"
        about="Every site you track, the alerts that need you today and the weekly trend, on one screen."
      />
    </>
  );
}
