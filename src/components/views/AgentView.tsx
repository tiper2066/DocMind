"use client";

import { useMemo } from "react";

import { AgentDocs, type DocGroup } from "@/components/agent/AgentDocs";
import { BulkApproveCard } from "@/components/agent/BulkApproveCard";
import { DetectButton } from "@/components/agent/DetectButton";
import { Badge } from "@/components/ui/badge";
import { pendingItems } from "@/demo/selectors";
import { useDemoState } from "@/demo/store";
import type { AgentEventMessage, DemoState } from "@/demo/types";
import { ViewSkeleton } from "./ViewSkeleton";

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-body-sm text-steel">{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}

function deriveAgent(state: DemoState) {
  const docTitle = new Map(state.documents.map((d) => [d.id, d.title]));
  const versionRows = [...state.versions]
    .filter((v) => docTitle.has(v.documentId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 50);

  const pendingByVersion = new Map<
    string,
    { approvalId: string; runId: string; processing: boolean }
  >();
  const runByVersion = new Map<string, string>();
  for (const a of state.approvals) {
    runByVersion.set(a.versionId, a.runId);
    if (a.status === "pending" || a.status === "processing") {
      pendingByVersion.set(a.versionId, {
        approvalId: a.id,
        runId: a.runId,
        processing: a.status === "processing",
      });
    }
  }

  const eventsByRun: Record<string, AgentEventMessage[]> = {};
  for (const e of [...state.events].sort((a, b) => a.ts.localeCompare(b.ts))) {
    (eventsByRun[e.runId] ??= []).push(e);
  }

  const order: string[] = [];
  const byDoc = new Map<string, DocGroup>();
  for (const v of versionRows) {
    let g = byDoc.get(v.documentId);
    if (!g) {
      g = { documentId: v.documentId, title: docTitle.get(v.documentId) ?? "문서", versions: [] };
      byDoc.set(v.documentId, g);
      order.push(v.documentId);
    }
    g.versions.push({
      id: v.id,
      version: v.version,
      status: v.status,
      pending: pendingByVersion.get(v.id) ?? null,
      runId: runByVersion.get(v.id) ?? null,
      dateLabel: new Date(v.createdAt).toLocaleDateString("ko-KR"),
    });
  }
  const documentGroups = order.map((id) => {
    const g = byDoc.get(id)!;
    return { ...g, versions: [...g.versions].sort((a, b) => b.version - a.version) };
  });

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  return {
    documentGroups,
    eventsByRun,
    runsToday: state.runs.filter((r) => r.startedAt >= since).length,
    publishedCount: state.versions.filter((v) => v.status === "published").length,
    monitored: state.sources.filter((s) => s.kind === "url" && s.origin === "user").length,
  };
}

export function AgentView({ highlightId }: { highlightId?: string }) {
  const state = useDemoState();
  const derived = useMemo(() => (state ? deriveAgent(state) : null), [state]);
  if (!state || !derived) return <ViewSkeleton />;

  const highlighted = highlightId
    ? state.approvals.find((a) => a.id === highlightId)
    : undefined;
  const decidedHighlight =
    highlighted && (highlighted.status === "approved" || highlighted.status === "rejected")
      ? {
          docTitle: state.documents.find((d) => d.id === highlighted.documentId)?.title ?? null,
          decision: highlighted.status === "approved" ? "approve" : "reject",
        }
      : null;

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8 flex items-center justify-between gap-6">
        <div>
          <h1 className="font-heading text-heading-3 text-ink">에이전트</h1>
          <p className="mt-1 text-body-sm text-steel">
            소스 변경을 감지하고 5단계(감지→인식→판단→행동→학습)로 문서를 갱신합니다.
          </p>
        </div>
        <div className="shrink-0">
          <DetectButton />
        </div>
      </div>

      {decidedHighlight && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-hairline bg-canvas px-5 py-3">
          <span className="text-body-sm text-ink">
            링크로 열린 승인 · {decidedHighlight.docTitle ?? "문서"}
          </span>
          <Badge
            variant={decidedHighlight.decision === "reject" ? "destructive" : "outline"}
            className={
              decidedHighlight.decision === "approve"
                ? "border-transparent bg-success text-on-primary"
                : undefined
            }
          >
            {decidedHighlight.decision === "approve" ? "발행 승인됨" : "거부됨"}
          </Badge>
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <AgentDocs
            documents={derived.documentGroups}
            eventsByRun={derived.eventsByRun}
            highlightApprovalId={highlightId}
          />
        </div>

        {/* 우측 카드 상단을 좌측 첫 문서 카드 상단과 정렬 */}
        <aside className="space-y-6 md:mt-15.5">
          <div className="rounded-xl border border-hairline bg-canvas p-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-body-sm text-steel">감지</span>
                <span
                  className={`font-medium ${
                    state.settings.monitorActive ? "text-link-blue" : "text-steel"
                  }`}
                >
                  {state.settings.monitorActive ? "Active" : "대기"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-body-sm text-steel">발행</span>
                <span className="font-medium text-brand-green">
                  {state.settings.publish === "auto" ? "자동" : "수동"}
                </span>
              </div>
            </div>

            <div className="my-4 border-t border-hairline" />

            <div className="space-y-2">
              <StatRow label="오늘 자동 실행 (최근 24h)" value={derived.runsToday} />
              <StatRow label="갱신 문서 (발행 완료)" value={derived.publishedCount} />
              <StatRow label="모니터링 (URL 소스)" value={derived.monitored} />
            </div>
          </div>

          <BulkApproveCard items={pendingItems(state)} />
        </aside>
      </div>
    </main>
  );
}
