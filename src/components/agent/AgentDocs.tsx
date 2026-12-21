'use client';

import { useMemo } from 'react';

import { TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { FolderTabs } from '@/components/folders/FolderTabs';
import { useFolders } from '@/lib/folders/store';
import type { AgentEventMessage } from '@/demo/types';
import { ActivityFeed } from './ActivityFeed';
import { ApprovalActions } from './ApprovalActions';

export type DocVersion = {
    id: string;
    version: number;
    status: string;
    pending: { approvalId: string; runId: string; processing: boolean } | null;
    runId: string | null;
    dateLabel: string;
};

export type DocGroup = {
    documentId: string;
    title: string;
    versions: DocVersion[];
};

export function AgentDocs({
    documents,
    eventsByRun,
    highlightApprovalId,
}: {
    documents: DocGroup[];
    eventsByRun: Record<string, AgentEventMessage[]>;
    highlightApprovalId?: string | null;
}) {
    const { folders, folderOfDoc } = useFolders();

    // 문서함(폴더) → 소속 문서 그룹. 매핑 없는 실문서는 시드 문서함으로 귀속.
    const docsByFolder = useMemo(() => {
        const map = new Map<string, DocGroup[]>();
        for (const f of folders) map.set(f.id, []);
        for (const d of documents) {
            const fid = folderOfDoc(d.documentId);
            (map.get(fid) ?? map.set(fid, []).get(fid)!).push(d);
        }
        return map;
    }, [documents, folders, folderOfDoc]);

    // 기본 탭: 딥링크 승인 → 대기 보유 → 문서 보유 → 첫 문서함.
    const defaultTab = useMemo(() => {
        const hasPending = (g: DocGroup) => g.versions.some((v) => v.pending);
        const hasHighlight = (g: DocGroup) =>
            g.versions.some(
                (v) => v.pending?.approvalId === highlightApprovalId,
            );
        const pick = (test: (g: DocGroup) => boolean) =>
            folders.find((f) => (docsByFolder.get(f.id) ?? []).some(test))?.id;
        if (highlightApprovalId) {
            const h = pick(hasHighlight);
            if (h) return h;
        }
        return (
            pick(hasPending) ??
            folders.find((f) => (docsByFolder.get(f.id) ?? []).length > 0)?.id ??
            folders[0]?.id ??
            ''
        );
    }, [folders, docsByFolder, highlightApprovalId]);

    if (folders.length === 0) {
        return (
            <p className='rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground'>
                문서함이 없습니다.
            </p>
        );
    }

    return (
        <FolderTabs folders={folders} defaultValue={defaultTab}>
            {folders.map((f) => {
                const groups = docsByFolder.get(f.id) ?? [];
                return (
                    <TabsContent
                        key={f.id}
                        value={f.id}
                        className='mt-4 space-y-3'
                    >
                        {groups.length === 0 ? (
                            <p className='rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground'>
                                이 문서함에 문서가 없습니다.
                            </p>
                        ) : (
                            groups.flatMap((doc) =>
                                doc.versions.map((v) =>
                                    v.pending ? (
                                        <PendingCard
                                            key={v.id}
                                            title={doc.title}
                                            version={v.version}
                                            approvalId={v.pending.approvalId}
                                            processing={v.pending.processing}
                                            events={
                                                eventsByRun[v.pending.runId]
                                            }
                                            highlighted={
                                                v.pending.approvalId ===
                                                highlightApprovalId
                                            }
                                        />
                                    ) : (
                                        <HistoryCard
                                            key={v.id}
                                            title={doc.title}
                                            version={v.version}
                                            status={v.status}
                                            dateLabel={v.dateLabel}
                                            events={
                                                v.runId
                                                    ? eventsByRun[v.runId]
                                                    : undefined
                                            }
                                        />
                                    ),
                                ),
                            )
                        )}
                    </TabsContent>
                );
            })}
        </FolderTabs>
    );
}

// 발행 대기 카드: 대기 중에는 "감지" 이벤트만 있고, 발행 승인 시 나머지 단계
// (인식→판단→행동→학습) 이벤트가 데모 저장소에 차례로 추가되며 피드에 나타난다.
function PendingCard({
    title,
    version,
    approvalId,
    processing,
    events,
    highlighted,
}: {
    title: string;
    version: number;
    approvalId: string;
    processing: boolean;
    events: AgentEventMessage[] | undefined;
    highlighted: boolean;
}) {
    const feed = useMemo(() => [...(events ?? [])].reverse(), [events]);

    return (
        <details
            open
            className={`overflow-hidden rounded-xl border bg-canvas ${
                highlighted
                    ? 'border-primary ring-2 ring-primary/40'
                    : 'border-hairline'
            }`}
        >
            <summary className='flex cursor-pointer list-none items-center justify-between gap-2 px-5 py-4'>
                <span className='font-heading text-heading-5 text-ink'>
                    {title} v.{version}
                </span>
                <StatusBadge status='pending' />
            </summary>

            <div className='border-t border-hairline px-5 py-4'>
                <div className='max-h-72 overflow-y-auto'>
                    <ActivityFeed events={feed} />
                </div>

                <div className='mt-4 flex items-center justify-end'>
                    {processing ? (
                        <span className='text-xs text-muted-foreground'>
                            인식→판단→행동→학습 진행 중…
                        </span>
                    ) : (
                        <ApprovalActions approvalId={approvalId} />
                    )}
                </div>
            </div>
        </details>
    );
}

// 발행/거부된 버전 카드 — 타이틀바 클릭으로 펼침(기본 닫힘), 생성 run 의 활동 피드 표시.
// 인터뷰로 직접 생성된 버전(run 없음)은 안내 문구를 보여준다 (모든 카드 동작 일관).
function HistoryCard({
    title,
    version,
    status,
    dateLabel,
    events,
}: {
    title: string;
    version: number;
    status: string;
    dateLabel: string;
    events: AgentEventMessage[] | undefined;
}) {
    const feed = useMemo(() => [...(events ?? [])].reverse(), [events]);
    return (
        <details className='overflow-hidden rounded-xl border border-hairline bg-canvas'>
            <summary className='flex cursor-pointer list-none items-center justify-between gap-2 px-5 py-4'>
                <span className='font-heading text-heading-5 text-ink'>
                    {title} v.{version}
                </span>
                <div className='flex items-center gap-2.5'>
                    <span className='text-xs text-muted-foreground'>
                        {dateLabel}
                    </span>
                    <StatusBadge status={status} />
                </div>
            </summary>
            <div className='border-t border-hairline px-5 py-4'>
                {feed.length > 0 ? (
                    <div className='max-h-72 overflow-y-auto'>
                        <ActivityFeed events={feed} />
                    </div>
                ) : (
                    <p className='rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground'>
                        이 버전은 인터뷰로 직접 생성되어 에이전트 활동 기록이
                        없습니다.
                    </p>
                )}
            </div>
        </details>
    );
}

function StatusBadge({ status }: { status: string }) {
    if (status === 'published') {
        return (
            <Badge
                variant='outline'
                className='border-transparent bg-tint-sky text-link-blue'
            >
                발행
            </Badge>
        );
    }
    if (status === 'rejected') {
        return <Badge variant='destructive'>거부됨</Badge>;
    }
    return (
        <Badge
            variant='outline'
            className='border-transparent bg-tint-mint text-brand-green'
        >
            대기
        </Badge>
    );
}
