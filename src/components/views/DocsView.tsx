"use client";

import { useMemo } from "react";

import { DocsFolderView, type DocCard } from "@/components/docs/DocsFolderView";
import { DOC_TYPE_LABELS } from "@/lib/interview/machine";
import { useDemoState } from "@/demo/store";
import type { DemoState } from "@/demo/types";
import { ViewSkeleton } from "./ViewSkeleton";

function deriveCards(state: DemoState): DocCard[] {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  return state.documents
    .filter((d) => d.status !== "draft")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((d) => {
      const vs = state.versions.filter((v) => v.documentId === d.id);
      const latest = vs.length ? Math.max(...vs.map((v) => v.version)) : null;
      return {
        id: d.id,
        title: d.title,
        type: d.type,
        status: d.status,
        updatedAt: d.updatedAt,
        latest,
        count: vs.length,
        isNew: d.createdAt > since,
        isUpdated: d.updatedAt > since && vs.length > 1,
      };
    });
}

export function DocsView() {
  const state = useDemoState();
  const cards = useMemo(() => (state ? deriveCards(state) : null), [state]);
  if (!cards) return <ViewSkeleton />;
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <DocsFolderView docs={cards} typeLabels={DOC_TYPE_LABELS} />
    </main>
  );
}
