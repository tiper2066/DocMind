import { DocDetailView } from "@/components/views/DocDetailView";

export default async function DocDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ base?: string; target?: string }>;
}) {
  const { id } = await params;
  const { base, target } = await searchParams;
  return <DocDetailView id={id} baseParam={base} targetParam={target} />;
}
