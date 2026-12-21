import { pendingApprovals } from "./transforms";
import type { DemoState } from "./types";

export type PendingItem = { id: string; title: string; version: number | null };

export function pendingItems(state: DemoState): PendingItem[] {
  return pendingApprovals(state).map((a) => ({
    id: a.id,
    title: state.documents.find((d) => d.id === a.documentId)?.title ?? "문서",
    version: state.versions.find((v) => v.id === a.versionId)?.version ?? null,
  }));
}
