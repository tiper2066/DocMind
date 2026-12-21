import { DeckView } from "@/components/views/DeckView";

export default async function DeckPage({
  params,
}: {
  params: Promise<{ versionId: string }>;
}) {
  const { versionId } = await params;
  return <DeckView versionId={versionId} />;
}
