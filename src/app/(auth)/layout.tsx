import { AuthShowcase } from "@/components/auth";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh gap-6 bg-canvas lg:p-6">
      <div className="flex min-h-dvh flex-1 flex-col bg-white px-5 pt-6 pb-8 sm:px-10 lg:min-h-0 lg:rounded-[28px] lg:px-16 lg:pt-12">
        {children}
      </div>
      <AuthShowcase />
    </div>
  );
}
