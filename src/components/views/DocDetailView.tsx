"use client";

import { Fragment, useMemo } from "react";
import Link from "next/link";

import { DOC_TYPE_LABELS } from "@/lib/interview/machine";
import { diffDecks, diffStats } from "@/lib/diff";
import { DeckSchema } from "@/lib/ppt/types";
import { Badge } from "@/components/ui/badge";
import { DocActions } from "@/components/docs/DocActions";
import { DocTitleEditor } from "@/components/docs/DocTitleEditor";
import { VersionCard } from "@/components/docs/VersionCard";
import {
  DiffRows,
  VersionCompare,
  VersionCompareText,
} from "@/components/docs/VersionCompare";
import { useDemoState } from "@/demo/store";
import { NotFoundNotice, ViewSkeleton } from "./ViewSkeleton";

function versionStatusBadge(status: string) {
  if (status === "published") return { variant: "secondary" as const, label: "발행됨" };
  if (status === "rejected") return { variant: "destructive" as const, label: "거부됨" };
  return { variant: "outline" as const, label: "초안" };
}

export function DocDetailView({
  id,
  baseParam,
  targetParam,
}: {
  id: string;
  baseParam?: string;
  targetParam?: string;
}) {
  const state = useDemoState();
  const doc = state?.documents.find((d) => d.id === id) ?? null;
  const versions = useMemo(
    () =>
      state
        ? state.versions
            .filter((v) => v.documentId === id)
            .sort((a, b) => b.version - a.version)
        : [],
    [state, id],
  );

  if (!state) return <ViewSkeleton rows={2} />;
  if (!doc) return <NotFoundNotice message="문서를 찾을 수 없습니다. 삭제되었거나 데모가 초기화되었을 수 있습니다." />;

  const latest = versions[0] ?? null;
  const target = versions.find((v) => v.id === targetParam) ?? latest;
  const base =
    versions.find((v) => v.id === baseParam) ??
    versions.find((v) => target && v.version === target.version - 1) ??
    null;

  const rows = base && target ? diffDecks(base.deck, target.deck) : [];
  const stats = diffStats(rows);

  const baseDeck = base ? DeckSchema.safeParse(base.deck) : null;
  const targetDeck = target ? DeckSchema.safeParse(target.deck) : null;

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <Link href="/docs" className="text-sm text-muted-foreground hover:underline">
        ← 문서함
      </Link>
      <div className="mt-2 mb-6">
        <div className="mb-2 flex items-center gap-2">
          <Badge variant="secondary">{DOC_TYPE_LABELS[doc.type] ?? doc.type}</Badge>
          <Badge variant={doc.status === "ready" ? "outline" : "ghost"}>
            {doc.status === "ready" ? "완료" : "초안"}
          </Badge>
        </div>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <DocTitleEditor docId={doc.id} title={doc.title} />
            <p className="mt-1 text-body-sm text-steel">
              {[
                doc.reader && `독자: ${doc.reader}`,
                doc.cta && `CTA: ${doc.cta}`,
                doc.objection && `반론: ${doc.objection}`,
                doc.lengthPages && `${doc.lengthPages}장`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <DocActions docId={doc.id} title={doc.title} redirectTo="/docs" />
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[280px_1fr]">
        <section>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">
            버전 타임라인
          </h2>
          <ol className="space-y-3">
            {versions.map((v) => {
              const b = versionStatusBadge(v.status);
              return (
                <Fragment key={v.id}>
                  <VersionCard
                    versionId={v.id}
                    versionLabel={`v${v.version}`}
                    statusVariant={b.variant}
                    statusLabel={b.label}
                    changeNote={v.changeNote}
                    createdAtLabel={new Date(v.createdAt).toLocaleString("ko-KR")}
                    previewHref={`/deck/${v.id}`}
                    compareHref={
                      latest && v.id !== latest.id
                        ? `/docs/${id}?base=${v.id}&target=${latest.id}`
                        : null
                    }
                    selected={target?.id === v.id || base?.id === v.id}
                    isLatest={latest?.id === v.id}
                  />
                  {/* 모바일: 비교 결과를 base(이전) 카드 바로 아래 인라인 표시 — 데스크톱은 우측 섹션 */}
                  {base && target && v.id === base.id && (
                    <li className="md:hidden">
                      <p className="mb-2 text-xs text-muted-foreground">
                        v{base.version} → v{target.version} 비교 ·{" "}
                        <span className="font-medium text-success">
                          +{stats.added}
                        </span>{" "}
                        <span className="font-medium text-error">
                          −{stats.removed}
                        </span>
                      </p>
                      {stats.added === 0 && stats.removed === 0 ? (
                        <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                          두 버전의 내용이 동일합니다.
                        </p>
                      ) : baseDeck?.success && targetDeck?.success ? (
                        <VersionCompareText
                          base={baseDeck.data}
                          target={targetDeck.data}
                        />
                      ) : (
                        <DiffRows rows={rows} />
                      )}
                    </li>
                  )}
                </Fragment>
              );
            })}
          </ol>
          {(!base || !target) && (
            <p className="mt-3 rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground md:hidden">
              비교할 이전 버전이 없습니다.
            </p>
          )}
        </section>

        <section className="hidden md:block">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-muted-foreground">
              버전 비교
            </h2>
            {base && target && (
              <span className="text-xs text-muted-foreground">
                v{base.version} → v{target.version} ·{" "}
                <span className="font-medium text-success">+{stats.added}</span>{" "}
                <span className="font-medium text-error">−{stats.removed}</span>
              </span>
            )}
          </div>

          {!base || !target ? (
            <p className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
              비교할 이전 버전이 없습니다.
            </p>
          ) : stats.added === 0 && stats.removed === 0 ? (
            <p className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
              두 버전의 내용이 동일합니다.
            </p>
          ) : baseDeck?.success && targetDeck?.success ? (
            <VersionCompare
              base={baseDeck.data}
              target={targetDeck.data}
              baseVersion={base.version}
              targetVersion={target.version}
            />
          ) : (
            <DiffRows rows={rows} />
          )}
        </section>
      </div>
    </main>
  );
}
