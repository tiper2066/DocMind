import { KbView, type KbSearchParams } from "@/components/views/KbView";

export default async function KbPage({
  searchParams,
}: {
  searchParams: Promise<KbSearchParams>;
}) {
  return <KbView sp={await searchParams} />;
}
