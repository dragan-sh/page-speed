import { ArrowRight } from "lucide-react";
import { ButtonLink, Card } from "./ui";

export function ComingSoon({ title, screen, about }: { title: string; screen: string; about: string }) {
  return (
    <Card className="mt-6 flex flex-col items-start gap-3 py-10 sm:px-10">
      <span className="rounded-full bg-blue-soft px-3 py-1 text-[13px] font-bold text-blue">Screen {screen}</span>
      <h2 className="text-2xl font-bold tracking-tight">{title} is on its way</h2>
      <p className="max-w-[56ch] text-body">{about}</p>
      <ButtonLink href="/projects/acme-shop/" variant="dark" className="mt-3 w-full sm:w-auto">
        Open acme-shop.com
        <ArrowRight aria-hidden className="size-4" />
      </ButtonLink>
    </Card>
  );
}
