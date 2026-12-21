"use client";

import { DeckViewer } from "@/components/deck/DeckViewer";
import { useDemoState } from "@/demo/store";
import { NotFoundNotice, ViewSkeleton } from "./ViewSkeleton";

export function DeckView({ versionId }: { versionId: string }) {
  const state = useDemoState();
  if (!state) return <ViewSkeleton rows={1} />;
  const version = state.versions.find((v) => v.id === versionId);
  if (!version) return <NotFoundNotice message="문서 버전을 찾을 수 없습니다." />;
  return (
    <main className="mx-auto max-w-6xl px-6 py-6">
      <DeckViewer deck={version.deck} versionId={versionId} />
    </main>
  );
}
