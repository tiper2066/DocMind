import { reviseDeck } from "@/lib/ppt/generate";
import type {
  AgentEventMessage,
  DemoApproval,
  DemoState,
  DemoVersion,
} from "./types";

// 순수 상태 변환(타이머·저장소 없음). actions.ts 의 시뮬레이션과 seed·복원이 공유한다.

export function nid(prefix: string): string {
  const raw =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${raw}`;
}

export function fakeHash(input: string): string {
  let out = "";
  let h = 2166136261;
  for (let round = 0; round < 5; round++) {
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i) + round;
      h = Math.imul(h, 16777619);
    }
    out += (h >>> 0).toString(16).padStart(8, "0");
  }
  return out;
}

export function changeRatioOf(seed: string): number {
  const n = parseInt(fakeHash(seed).slice(0, 4), 16);
  return Math.round((0.06 + (n / 0xffff) * 0.2) * 100) / 100;
}

export const REPLAY_PHASES = ["perceive", "reason", "act", "learn"] as const;
export type ReplayPhase = (typeof REPLAY_PHASES)[number];

const PHASE_TYPE: Record<ReplayPhase, string> = {
  perceive: "source.perceived",
  reason: "source.impact-ready",
  act: "source.acted",
  learn: "source.learned",
};

export function detectEvents(
  runId: string,
  startMs: number,
  payload: Record<string, unknown>,
): AgentEventMessage[] {
  return [
    {
      id: `${runId}-detect-0`,
      runId,
      phase: "detect",
      type: "source.changed",
      ts: new Date(startMs).toISOString(),
      payload,
    },
    {
      id: `${runId}-detect-1`,
      runId,
      phase: "detect",
      type: "approval.requested",
      ts: new Date(startMs + 1200).toISOString(),
      payload,
    },
  ];
}

export function phaseEvent(
  runId: string,
  phase: ReplayPhase,
  tsMs: number,
): AgentEventMessage {
  return {
    id: `${runId}-${phase}`,
    runId,
    phase,
    type: PHASE_TYPE[phase],
    ts: new Date(tsMs).toISOString(),
    payload: null,
  };
}

function latestVersion(state: DemoState, documentId: string): DemoVersion | null {
  return (
    state.versions
      .filter((v) => v.documentId === documentId && v.status !== "rejected")
      .sort((a, b) => b.version - a.version)[0] ?? null
  );
}

export function pendingApprovals(state: DemoState): DemoApproval[] {
  return state.approvals
    .filter((a) => a.status === "pending")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type DetectResult =
  | { ok: true; state: DemoState; approvalId: string; docTitle: string }
  | { ok: false; reason: string };

// 감지: 소스 변경 → 영향 문서의 갱신 초안 버전 + 승인 대기 카드 생성.
export function startDetection(
  state: DemoState,
  opts: { sourceId?: string; nowMs: number },
): DetectResult {
  const candidates = state.sources.filter(
    (s) => s.origin === "user" && s.status === "ready",
  );
  const source = opts.sourceId
    ? candidates.find((s) => s.id === opts.sourceId)
    : candidates
        .filter((s) => s.kind === "url")
        .sort((a, b) => (a.lastCrawledAt ?? "").localeCompare(b.lastCrawledAt ?? ""))[0];
  if (!source) return { ok: false, reason: "감지할 수 있는 소스가 없습니다." };

  const busy = new Set(
    state.approvals
      .filter((a) => a.status === "pending" || a.status === "processing")
      .map((a) => a.documentId),
  );
  // 소스 태그·제목 단어가 문서 제목에 많이 겹칠수록 영향 문서로 우선, 동률이면 오래된 문서부터.
  const keywords = [...(source.tags ?? []), ...(source.title ?? "").split(/\s+/)]
    .map((k) => k.toLowerCase())
    .filter((k) => k.length >= 3);
  const relevance = (title: string) =>
    keywords.filter((k) => title.toLowerCase().includes(k)).length;
  const doc = state.documents
    .filter(
      (d) =>
        d.status === "ready" &&
        !busy.has(d.id) &&
        state.versions.some((v) => v.documentId === d.id && v.status === "published"),
    )
    .sort(
      (a, b) =>
        relevance(b.title) - relevance(a.title) || a.updatedAt.localeCompare(b.updatedAt),
    )[0];
  if (!doc) {
    return { ok: false, reason: "갱신할 문서가 없습니다. 대기 중인 승인을 먼저 처리하세요." };
  }

  const base = latestVersion(state, doc.id);
  if (!base) return { ok: false, reason: "갱신할 문서가 없습니다." };

  const now = new Date(opts.nowMs).toISOString();
  const runId = nid("run");
  const versionId = nid("ver");
  const approvalId = nid("apr");
  const sourceTitle = source.title ?? source.url ?? source.fileName ?? "소스";
  const changeRatio = changeRatioOf(`${source.id}-${now}`);
  const nextNo = Math.max(...state.versions.filter((v) => v.documentId === doc.id).map((v) => v.version)) + 1;

  const version: DemoVersion = {
    id: versionId,
    documentId: doc.id,
    version: nextNo,
    status: "draft",
    deck: reviseDeck(base.deck, nextNo - 1, sourceTitle, now.slice(0, 10)),
    changeNote: `소스 변경 반영: ${sourceTitle}`,
    createdAt: now,
  };

  return {
    ok: true,
    approvalId,
    docTitle: doc.title,
    state: {
      ...state,
      sources: state.sources.map((s) =>
        s.id === source.id
          ? { ...s, lastCrawledAt: now, contentHash: fakeHash(`${s.id}-${now}`) }
          : s,
      ),
      versions: [...state.versions, version],
      runs: [
        ...state.runs,
        {
          id: runId,
          trigger: opts.sourceId ? "source" : "manual",
          status: "awaiting",
          sourceId: source.id,
          documentId: doc.id,
          startedAt: now,
        },
      ],
      events: [
        ...state.events,
        ...detectEvents(runId, opts.nowMs, { sourceId: source.id, sourceTitle, changeRatio }),
      ],
      approvals: [
        ...state.approvals,
        {
          id: approvalId,
          runId,
          documentId: doc.id,
          versionId,
          sourceTitle,
          changeRatio,
          status: "pending",
          createdAt: now,
          decidedAt: null,
        },
      ],
    },
  };
}

export function markProcessing(state: DemoState, approvalId: string): DemoState {
  return {
    ...state,
    approvals: state.approvals.map((a) =>
      a.id === approvalId && a.status === "pending" ? { ...a, status: "processing" } : a,
    ),
  };
}

export function appendPhase(
  state: DemoState,
  approvalId: string,
  phase: ReplayPhase,
  nowMs: number,
): DemoState {
  const ap = state.approvals.find((a) => a.id === approvalId);
  if (!ap) return state;
  const ev = phaseEvent(ap.runId, phase, nowMs);
  if (state.events.some((e) => e.id === ev.id)) return state;
  return { ...state, events: [...state.events, ev] };
}

export function finishApproval(
  state: DemoState,
  approvalId: string,
  nowMs: number,
): DemoState {
  const ap = state.approvals.find((a) => a.id === approvalId);
  if (!ap) return state;
  let next = state;
  for (const [i, ph] of REPLAY_PHASES.entries()) {
    next = appendPhase(next, approvalId, ph, nowMs - (REPLAY_PHASES.length - i) * 10);
  }
  const now = new Date(nowMs).toISOString();
  return {
    ...next,
    approvals: next.approvals.map((a) =>
      a.id === approvalId ? { ...a, status: "approved", decidedAt: now } : a,
    ),
    versions: next.versions.map((v) =>
      v.id === ap.versionId ? { ...v, status: "published" } : v,
    ),
    runs: next.runs.map((r) => (r.id === ap.runId ? { ...r, status: "succeeded" } : r)),
    documents: next.documents.map((d) =>
      d.id === ap.documentId ? { ...d, updatedAt: now } : d,
    ),
  };
}

export function rejectApproval(
  state: DemoState,
  approvalId: string,
  nowMs: number,
): DemoState {
  const ap = state.approvals.find((a) => a.id === approvalId);
  if (!ap) return state;
  const now = new Date(nowMs).toISOString();
  return {
    ...state,
    approvals: state.approvals.map((a) =>
      a.id === approvalId ? { ...a, status: "rejected", decidedAt: now } : a,
    ),
    versions: state.versions.map((v) =>
      v.id === ap.versionId ? { ...v, status: "rejected" } : v,
    ),
    runs: state.runs.map((r) => (r.id === ap.runId ? { ...r, status: "rejected" } : r)),
  };
}

export function completeCrawl(state: DemoState, sourceId: string, nowMs: number): DemoState {
  const now = new Date(nowMs).toISOString();
  return {
    ...state,
    sources: state.sources.map((s) =>
      s.id === sourceId && s.status === "crawling"
        ? {
            ...s,
            status: "ready",
            title: s.pending?.title ?? s.title,
            summary: s.pending?.summary ?? s.summary,
            tags: s.pending?.tags ?? s.tags,
            chunkCount: s.pending?.chunkCount ?? s.chunkCount,
            lastCrawledAt: now,
            contentHash: fakeHash(`${s.id}-${now}`),
            pending: null,
          }
        : s,
    ),
  };
}

// 새로고침 등으로 타이머가 끊긴 진행 중 상태를 완료 상태로 정리.
export function settleTransient(state: DemoState, nowMs: number): DemoState {
  let next = state;
  for (const s of state.sources) {
    if (s.status === "crawling") next = completeCrawl(next, s.id, nowMs);
  }
  for (const a of state.approvals) {
    if (a.status === "processing") next = finishApproval(next, a.id, nowMs);
  }
  return next;
}
