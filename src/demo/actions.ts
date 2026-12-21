import { toast } from "sonner";

import { generateDeck, parseLengthPages } from "@/lib/ppt/generate";
import type { Deck } from "@/lib/ppt/types";
import {
  ANSWERABLE_STEPS,
  DOC_TYPE_LABELS,
  STEPS,
  isAnswerable,
  isLastAnswerable,
  nextStep,
  type AnswerableStep,
  type Answers,
  type Step,
} from "@/lib/interview/machine";
import { CANNED_QUESTIONS, TREND_POOL } from "./content";
import { getDemoState, setDemoState } from "./store";
import {
  appendPhase,
  completeCrawl,
  finishApproval,
  markProcessing,
  nid,
  rejectApproval,
  REPLAY_PHASES,
  startDetection,
} from "./transforms";
import type {
  DemoSchedule,
  DemoSettings,
  DemoSource,
  DemoState,
  SecurityLevel,
} from "./types";

// 화면 동작(원래 API 라우트·Inngest 워커가 하던 일)을 브라우저 안에서 흉내 낸다.

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const PHASE_STEP_MS = 1400;
const CRAWL_MS = 2600;

// ---------- 인터뷰 ----------

export type QuestionView = {
  aiMessage: string;
  quickReplies: string[];
  insight?: string;
  matches: Array<{ sourceId: string; title: string | null; text: string; sim: number }>;
};

const SIMS = [0.84, 0.79, 0.73];

export function questionFor(state: DemoState, step: AnswerableStep): QuestionView {
  const q = CANNED_QUESTIONS[step];
  const ready = state.sources.filter((s) => s.status === "ready" && s.summary);
  const offset = ANSWERABLE_STEPS.indexOf(step);
  const picked = ready.length
    ? [0, 1, 2]
        .map((k) => ready[(offset + k) % ready.length])
        .filter((s, i, arr) => arr.findIndex((x) => x.id === s.id) === i)
    : [];
  return {
    aiMessage: q.aiMessage,
    quickReplies: q.quickReplies,
    insight: q.insight,
    matches: picked.map((s, i) => ({
      sourceId: s.id,
      title: s.title,
      text: s.summary ?? "",
      sim: SIMS[i] - offset * 0.01,
    })),
  };
}

export function createDraftDocument(type: string): string {
  const docType = DOC_TYPE_LABELS[type] ? type : "sales";
  const id = nid("doc");
  const now = new Date().toISOString();
  setDemoState((s) => ({
    ...s,
    documents: [
      ...s.documents,
      {
        id,
        type: docType,
        title: `${DOC_TYPE_LABELS[docType]} 초안`,
        titleManual: false,
        status: "draft",
        reader: null,
        cta: null,
        objection: null,
        keyMessage: null,
        lengthPages: null,
        securityLevel: 1,
        createdAt: now,
        updatedAt: now,
      },
    ],
    interviews: {
      ...s.interviews,
      [id]: { documentId: id, currentStep: "reader", answers: {} },
    },
  }));
  return id;
}

export async function answerInterview(
  documentId: string,
  step: AnswerableStep,
  answer: string,
): Promise<{ step: Step; answers: Answers; question?: QuestionView; done: boolean }> {
  await wait(700);
  const session = getDemoState().interviews[documentId];
  if (!session) throw new Error("인터뷰를 찾을 수 없습니다.");
  const answers: Answers = { ...session.answers, [step]: answer.slice(0, 500) };
  const advanced: Step = isLastAnswerable(step) ? "generate" : (nextStep(step) ?? "generate");
  setDemoState((s) => ({
    ...s,
    interviews: {
      ...s.interviews,
      [documentId]: { ...session, answers, currentStep: advanced },
    },
  }));
  if (!isAnswerable(advanced)) return { step: advanced, answers, done: true };
  return { step: advanced, answers, question: questionFor(getDemoState(), advanced), done: false };
}

export async function gotoInterviewStep(
  documentId: string,
  step: AnswerableStep,
): Promise<{ step: AnswerableStep; answers: Answers; question: QuestionView; previousAnswer: string }> {
  await wait(300);
  const session = getDemoState().interviews[documentId];
  if (!session) throw new Error("인터뷰를 찾을 수 없습니다.");
  const reachable =
    session.answers[step] != null || STEPS.indexOf(step) <= STEPS.indexOf(session.currentStep);
  if (!reachable) throw new Error("아직 진행하지 않은 단계입니다.");
  setDemoState((s) => ({
    ...s,
    interviews: { ...s.interviews, [documentId]: { ...session, currentStep: step } },
  }));
  return {
    step,
    answers: session.answers,
    question: questionFor(getDemoState(), step),
    previousAnswer: session.answers[step] ?? "",
  };
}

export async function finalizeInterview(
  documentId: string,
  securityLevel: SecurityLevel,
): Promise<{ versionId: string }> {
  await wait(1800);
  const state = getDemoState();
  const doc = state.documents.find((d) => d.id === documentId);
  const session = state.interviews[documentId];
  if (!doc || !session) throw new Error("문서를 찾을 수 없습니다.");
  const a = session.answers;
  const missing = ANSWERABLE_STEPS.filter((s) => !a[s]);
  if (missing.length > 0) throw new Error("답변하지 않은 질문이 있습니다.");

  const lengthPages = parseLengthPages(a.length ?? "");
  const deck = generateDeck({
    documentType: doc.type,
    documentTitle: doc.title,
    answers: {
      reader: a.reader!,
      cta: a.cta!,
      objection: a.objection!,
      keyMessage: a.keyMessage!,
      length: a.length!,
    },
    lengthPages,
    securityLevel,
    forcedTitle: doc.titleManual ? doc.title : undefined,
  });

  const now = new Date().toISOString();
  const prev = state.versions.filter((v) => v.documentId === documentId);
  const versionNo = prev.length ? Math.max(...prev.map((v) => v.version)) + 1 : 1;
  const versionId = nid("ver");

  setDemoState((s) => ({
    ...s,
    documents: s.documents.map((d) =>
      d.id === documentId
        ? {
            ...d,
            status: "ready",
            title: d.titleManual ? d.title : deck.meta.title,
            reader: a.reader ?? null,
            cta: a.cta ?? null,
            objection: a.objection ?? null,
            keyMessage: a.keyMessage ?? null,
            lengthPages,
            securityLevel,
            updatedAt: now,
          }
        : d,
    ),
    versions: [
      ...s.versions,
      {
        id: versionId,
        documentId,
        version: versionNo,
        status: "published",
        deck,
        changeNote: versionNo === 1 ? "initial generation" : "regenerate",
        createdAt: now,
      },
    ],
    interviews: {
      ...s.interviews,
      [documentId]: { ...session, currentStep: "generate" },
    },
  }));
  return { versionId };
}

// ---------- 에이전트 (감지 → 승인 → 인식·판단·행동·학습) ----------

export function runDetection(sourceId?: string): boolean {
  const res = startDetection(getDemoState(), { sourceId, nowMs: Date.now() });
  if (!res.ok) {
    toast.info(res.reason);
    return false;
  }
  setDemoState(() => res.state);
  if (getDemoState().settings.publish === "auto") {
    toast.success(`변경 감지 — ${res.docTitle} 자동 발행을 진행합니다`);
    startPublish(res.approvalId);
  } else {
    toast.success(`변경 감지 — ${res.docTitle} 발행 승인 대기`);
  }
  return true;
}

function startPublish(approvalId: string) {
  setDemoState((s) => markProcessing(s, approvalId));
  REPLAY_PHASES.forEach((ph, i) => {
    setTimeout(() => {
      setDemoState((s) => appendPhase(s, approvalId, ph, Date.now()));
    }, (i + 1) * PHASE_STEP_MS);
  });
  setTimeout(() => {
    const state = getDemoState();
    const ap = state.approvals.find((a) => a.id === approvalId);
    if (!ap || ap.status !== "processing") return;
    const doc = state.documents.find((d) => d.id === ap.documentId);
    setDemoState((s) => finishApproval(s, approvalId, Date.now()));
    toast.success(
      `발행 완료 · ${doc?.title ?? "문서"} — Slack ${state.settings.notifyChannel || "#docmind-demo"} 알림 발송(데모)`,
    );
  }, (REPLAY_PHASES.length + 1) * PHASE_STEP_MS);
}

export function decideApproval(approvalId: string, decision: "approve" | "reject") {
  const ap = getDemoState().approvals.find((a) => a.id === approvalId);
  if (!ap || ap.status !== "pending") return;
  if (decision === "reject") {
    setDemoState((s) => rejectApproval(s, approvalId, Date.now()));
    toast.success("승인 거부됨 — 문서를 갱신하지 않습니다");
    return;
  }
  toast.success("발행 승인됨 — 인식→판단→행동→학습 단계를 진행합니다");
  startPublish(approvalId);
}

export function approveAll(ids: string[]) {
  const pending = ids.filter((id) =>
    getDemoState().approvals.some((a) => a.id === id && a.status === "pending"),
  );
  if (pending.length === 0) return;
  toast.success(`${pending.length}건 발행 승인됨 — 갱신을 진행합니다`);
  for (const id of pending) startPublish(id);
}

// ---------- 지식 베이스 ----------

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function scheduleCrawl(sourceId: string) {
  setTimeout(() => {
    const before = getDemoState().sources.find((s) => s.id === sourceId);
    if (!before || before.status !== "crawling") return;
    setDemoState((s) => completeCrawl(s, sourceId, Date.now()));
    toast.success(`학습 완료: ${before.pending?.title ?? before.title ?? "소스"}`);
  }, CRAWL_MS);
}

export function addUrlSource(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    toast.error("올바른 URL 형식이 아닙니다.");
    return false;
  }
  const state = getDemoState();
  if (state.sources.some((s) => s.url === parsed.href)) {
    toast.info("이미 등록된 URL 입니다.");
    return false;
  }
  const host = hostOf(parsed.href);
  const id = nid("src");
  const source: DemoSource = {
    id,
    kind: "url",
    origin: "user",
    url: parsed.href,
    fileName: null,
    title: null,
    summary: null,
    tags: null,
    status: "crawling",
    chunkCount: 0,
    lastCrawledAt: null,
    contentHash: null,
    createdAt: new Date().toISOString(),
    pending: {
      title: `${host} 페이지`,
      summary:
        "등록한 URL 의 본문을 수집해 요약한 데모 데이터입니다. 데모 버전에서는 실제 크롤링·임베딩을 수행하지 않습니다.",
      tags: host.split(".").filter((p) => p.length > 2).slice(0, 3),
      chunkCount: 6,
    },
  };
  setDemoState((s) => ({ ...s, sources: [source, ...s.sources] }));
  toast.success("URL 등록 완료, 크롤링을 시작합니다");
  scheduleCrawl(id);
  return true;
}

export function addFileSource(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "file";
  const id = nid("src");
  const source: DemoSource = {
    id,
    kind: "file",
    origin: "user",
    url: null,
    fileName,
    title: null,
    summary: null,
    tags: null,
    status: "crawling",
    chunkCount: 0,
    lastCrawledAt: null,
    contentHash: null,
    createdAt: new Date().toISOString(),
    pending: {
      title: fileName.replace(/\.[^.]+$/, ""),
      summary:
        "업로드한 파일의 텍스트를 추출해 요약한 데모 데이터입니다. 데모 버전에서는 파일이 서버로 전송되지 않습니다.",
      tags: [ext, "업로드"],
      chunkCount: 12,
    },
  };
  setDemoState((s) => ({ ...s, sources: [source, ...s.sources] }));
  scheduleCrawl(id);
}

export function deleteSource(sourceId: string) {
  setDemoState((s) => ({ ...s, sources: s.sources.filter((x) => x.id !== sourceId) }));
}

export function replaceFileSource(sourceId: string, fileName: string) {
  setDemoState((s) => ({
    ...s,
    sources: s.sources.map((x) =>
      x.id === sourceId
        ? {
            ...x,
            fileName,
            status: "crawling",
            pending: {
              title: x.title ?? fileName,
              summary: x.summary ?? "",
              tags: x.tags ?? [],
              chunkCount: x.chunkCount,
            },
          }
        : x,
    ),
  }));
  toast.success("자료를 교체했습니다. 변경 감지를 시작합니다.");
  setTimeout(() => {
    setDemoState((s) => completeCrawl(s, sourceId, Date.now()));
    runDetection(sourceId);
  }, CRAWL_MS);
}

export function redetectSource(sourceId: string) {
  toast.success("변경 감지를 시작했습니다.");
  setTimeout(() => runDetection(sourceId), 1200);
}

export function setTrendEnabled(enabled: boolean) {
  setDemoState((s) => ({ ...s, settings: { ...s.settings, trendEnabled: enabled } }));
  if (!enabled) {
    toast.success("최신 동향 자동 검색을 껐습니다.");
    return;
  }
  toast.success("최신 동향 수집을 시작했습니다. 완료된 자료부터 카드로 표시됩니다.");
  setTimeout(() => {
    const state = getDemoState();
    if (!state.settings.trendEnabled || state.settings.trendHidden) return;
    const have = new Set(state.sources.map((x) => x.url));
    const fresh = TREND_POOL.filter((t) => !have.has(t.url ?? "")).slice(0, 2);
    if (fresh.length === 0) {
      toast.info("새로 수집된 동향 자료가 없습니다.");
      return;
    }
    const now = new Date().toISOString();
    const added: DemoSource[] = fresh.map((t) => ({
      id: nid("src"),
      kind: t.kind,
      origin: "trend",
      url: t.url ?? null,
      fileName: null,
      title: t.title,
      summary: t.summary,
      tags: t.tags,
      status: "ready",
      chunkCount: t.chunkCount,
      lastCrawledAt: now,
      contentHash: null,
      createdAt: now,
      pending: null,
    }));
    setDemoState((s) => ({ ...s, sources: [...added, ...s.sources] }));
    toast.success(`최신 동향 ${added.length}건을 수집했습니다.`);
  }, 3000);
}

// ---------- 설정 ----------

export function saveSettings(patch: Partial<DemoSettings>) {
  setDemoState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function setTrendHidden(hidden: boolean) {
  setDemoState((s) => ({
    ...s,
    settings: {
      ...s.settings,
      trendHidden: hidden,
      trendEnabled: hidden ? false : s.settings.trendEnabled,
    },
  }));
}

// ---------- 문서 ----------

function withTitle(deck: Deck, title: string): Deck {
  return {
    ...deck,
    meta: { ...deck.meta, title: title.slice(0, 120) },
    slides: deck.slides.map((sl, i) =>
      i === 0 && sl.kind === "cover" ? { ...sl, title: title.slice(0, 80) } : sl,
    ),
  };
}

export function renameDocument(documentId: string, title: string) {
  setDemoState((s) => ({
    ...s,
    documents: s.documents.map((d) =>
      d.id === documentId ? { ...d, title, titleManual: true } : d,
    ),
    versions: s.versions.map((v) =>
      v.documentId === documentId ? { ...v, deck: withTitle(v.deck, title) } : v,
    ),
  }));
}

export function deleteDocument(documentId: string): { ok: boolean; error?: string } {
  const state = getDemoState();
  const busy = state.approvals.some(
    (a) => a.documentId === documentId && (a.status === "pending" || a.status === "processing"),
  );
  if (busy) {
    return {
      ok: false,
      error: "진행 중인 승인이 있어 삭제할 수 없습니다. 먼저 승인/거부하세요.",
    };
  }
  const runIds = new Set(
    state.runs.filter((r) => r.documentId === documentId).map((r) => r.id),
  );
  setDemoState((s) => {
    const interviews = { ...s.interviews };
    delete interviews[documentId];
    const docFolder = { ...s.docFolder };
    delete docFolder[documentId];
    return {
      ...s,
      documents: s.documents.filter((d) => d.id !== documentId),
      versions: s.versions.filter((v) => v.documentId !== documentId),
      approvals: s.approvals.filter((a) => a.documentId !== documentId),
      runs: s.runs.filter((r) => !runIds.has(r.id)),
      events: s.events.filter((e) => !runIds.has(e.runId)),
      interviews,
      docFolder,
    };
  });
  return { ok: true };
}

// ---------- 스케줄 ----------

export function addSchedule(input: Omit<DemoSchedule, "id" | "enabled" | "createdAt">) {
  setDemoState((s) => ({
    ...s,
    schedules: [
      { ...input, id: nid("sch"), enabled: true, createdAt: new Date().toISOString() },
      ...s.schedules,
    ],
  }));
}

export function toggleSchedule(id: string, enabled: boolean) {
  setDemoState((s) => ({
    ...s,
    schedules: s.schedules.map((x) => (x.id === id ? { ...x, enabled } : x)),
  }));
}

export function deleteSchedule(id: string) {
  setDemoState((s) => ({ ...s, schedules: s.schedules.filter((x) => x.id !== id) }));
}
