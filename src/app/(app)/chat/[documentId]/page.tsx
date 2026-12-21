import { ChatPageView } from "@/components/views/ChatPageView";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ documentId: string }>;
}) {
  const { documentId } = await params;
  return <ChatPageView documentId={documentId} />;
}
