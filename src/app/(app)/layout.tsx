import { TopNav } from "@/components/nav/TopNav";
import { DemoBanner } from "@/components/DemoBanner";
import { Toaster } from "@/components/ui/sonner";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col">
      <DemoBanner />
      <TopNav />
      <div className="flex-1">{children}</div>
      <Toaster />
    </div>
  );
}
