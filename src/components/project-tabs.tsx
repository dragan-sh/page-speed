import { PROJECT_TABS } from "@/lib/tabs";
import { TabNav } from "./tab-nav";

export function ProjectTabs({ slug }: { slug: string }) {
  const base = `/projects/${slug}`;
  const tabs = PROJECT_TABS.map((t) => ({ label: t.label, href: t.slug ? `${base}/${t.slug}` : base, exact: !t.slug }));
  return <TabNav tabs={tabs} label="Project sections" />;
}
