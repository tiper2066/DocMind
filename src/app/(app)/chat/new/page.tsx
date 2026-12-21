import { NewChatView } from "@/components/views/NewChatView";

export default async function NewChatPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; folder?: string }>;
}) {
  const { type, folder } = await searchParams;
  return <NewChatView type={type} folder={folder} />;
}
