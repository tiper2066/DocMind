import { AgentView } from "@/components/views/AgentView";

export default async function AgentPage({
  searchParams,
}: {
  searchParams: Promise<{ approval?: string }>;
}) {
  const { approval } = await searchParams;
  return <AgentView highlightId={approval} />;
}
