"use client";

import { Button } from "./ui";
import { useToast } from "./toast";

type Size = { className?: string };

export function RunCheckButton({
  label = "Run check now",
  pages,
  variant = "dark",
  className,
}: Size & { label?: string; pages: number; variant?: "dark" | "soft" }) {
  const toast = useToast();
  return (
    <Button
      variant={variant}
      className={className}
      onClick={() =>
        toast.show({
          title: pages > 1 ? `Checking ${pages} pages on mobile` : "Checking this page on mobile",
          detail: "From Frankfurt, on a 4G connection",
          progressMs: 4200,
          doneTitle: "Check finished",
          doneDetail: "Nothing changed since this morning. The results below are up to date.",
        })
      }
    >
      {label}
    </Button>
  );
}

export function ShareButton({
  label = "Share report",
  variant = "blue",
  className,
}: Size & { label?: string; variant?: "blue" | "dark" }) {
  const toast = useToast();
  return (
    <Button
      variant={variant}
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          toast.show({ title: "Link copied", detail: "Anyone with the link can view this report." });
        } catch {
          toast.show({ title: "Share link", detail: window.location.href });
        }
      }}
    >
      {label}
    </Button>
  );
}

export function SendToDeveloperButton({ className }: Size) {
  const toast = useToast();
  return (
    <Button
      variant="dark"
      size="sm"
      className={className}
      onClick={() =>
        toast.show({
          title: "Sent to the developer",
          detail: "We emailed the top three fixes with the technical details.",
        })
      }
    >
      Send to developer
    </Button>
  );
}
