import { generateDeck, reviseDeck } from "@/lib/ppt/generate";
import { KB_SOURCES } from "./content";
import {
  changeRatioOf,
  detectEvents,
  fakeHash,
  phaseEvent,
  REPLAY_PHASES,
} from "./transforms";
import type {
  AgentEventMessage,
  DemoApproval,
  DemoDocument,
  DemoRun,
  DemoSource,
  DemoState,
  DemoVersion,
  SecurityLevel,
} from "./types";

export const STATE_VERSION = 1;

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

type VersionSeed = {
  ago: number;
  // 에이전트가 이 소스 변경을 반영해 만든 버전(없으면 인터뷰로 생성한 초기 버전)
  sourceId?: string;
  pending?: boolean;
};

type DocSeed = {
  id: string;
  type: string;
  title: string;
  folder?: string;
  reader: string;
  cta: string;
  objection: string;
  keyMessage: string;
  length: string;
  lengthPages: number;
  securityLevel: SecurityLevel;
  versions: VersionSeed[];
};

const DOCS: DocSeed[] = [
  {
    id: "doc-wapples-intro",
    type: "sales",
    title: "WAPPLES 제품소개서",
    reader: "임원·결정권자",
    cta: "계약 체결",
    objection: "가격이 부담된다",
    keyMessage: "WAPPLES로 웹 위협 선제 차단",
    length: "10 ~ 12장 (표준)",
    lengthPages: 10,
    securityLevel: 2,
    versions: [
      { ago: 20 * DAY },
      { ago: 12 * DAY, sourceId: "src-wapples-kr" },
      { ago: 3 * DAY, sourceId: "src-wapples-pdf" },
      { ago: 2 * HOUR, sourceId: "src-wapples-en", pending: true },
    ],
  },
  {
    id: "doc-wapples-public",
    type: "sales",
    title: "공공기관 WAPPLES 도입 제안서",
    reader: "기술 검토팀",
    cta: "도입 검토 승인",
    objection: "기존 시스템과 호환",
    keyMessage: "검증된 기술로 안전하게",
    length: "8 ~ 9장 (간결)",
    lengthPages: 8,
    securityLevel: 3,
    versions: [{ ago: 9 * DAY }, { ago: 20 * HOUR, sourceId: "src-wapples-en" }],
  },
  {
    id: "doc-threat-plan",
    type: "plan",
    title: "웹 위협 대응 전략 기획안",
    reader: "실무 담당자",
    cta: "예산 배정",
    objection: "효과가 불확실",
    keyMessage: "선제 대응으로 보안 운영 비용 절감",
    length: "10 ~ 12장 (표준)",
    lengthPages: 10,
    securityLevel: 2,
    versions: [{ ago: 5 * DAY }],
  },
  {
    id: "doc-wapples-arch",
    type: "tech",
    title: "WAPPLES 기술 아키텍처",
    reader: "기술 검토팀",
    cta: "도입 검토 승인",
    objection: "도입 기간이 길다",
    keyMessage: "논리 분석 엔진으로 변형 공격까지 차단",
    length: "13 ~ 15장 (상세)",
    lengthPages: 13,
    securityLevel: 3,
    versions: [{ ago: 15 * DAY }, { ago: 7 * DAY, sourceId: "src-wapples-kr" }],
  },
  {
    id: "doc-biz-2027",
    type: "business",
    title: "2027 웹 보안 사업 계획서",
    reader: "임원·결정권자",
    cta: "예산 배정",
    objection: "효과가 불확실",
    keyMessage: "WAAP 시장 1위 수성과 클라우드 확장",
    length: "16장 이상 (풀버전)",
    lengthPages: 16,
    securityLevel: 1,
    versions: [{ ago: 6 * HOUR }],
  },
  {
    id: "doc-q4-meeting",
    type: "meeting",
    title: "4분기 보안 동향 공유 회의",
    reader: "실무 담당자",
    cta: "대응 과제 합의",
    objection: "우선순위가 불명확",
    keyMessage: "API·봇 위협 대응을 다음 분기 1순위로",
    length: "8 ~ 9장 (간결)",
    lengthPages: 8,
    securityLevel: 2,
    versions: [{ ago: 2 * DAY }],
  },
  {
    id: "doc-wapples-campaign",
    type: "marketing",
    title: "WAPPLES SA 클라우드 캠페인",
    reader: "고객사",
    cta: "미팅 일정 확정",
    objection: "가격이 부담된다",
    keyMessage: "클라우드 웹방화벽, 구독으로 바로 시작",
    length: "8 ~ 9장 (간결)",
    lengthPages: 8,
    securityLevel: 5,
    versions: [{ ago: 10 * DAY }],
  },
  {
    id: "doc-damo-intro",
    type: "sales",
    title: "D.AMO 데이터 암호화 제품소개서",
    folder: "seed-damo",
    reader: "임원·결정권자",
    cta: "계약 체결",
    objection: "성능 저하 우려",
    keyMessage: "D.AMO로 성능 저하 없는 데이터 암호화",
    length: "10 ~ 12장 (표준)",
    lengthPages: 10,
    securityLevel: 2,
    versions: [
      { ago: 18 * DAY },
      { ago: 8 * DAY, sourceId: "src-damo-docx" },
      { ago: 40 * MIN, sourceId: "src-pqc-blog", pending: true },
    ],
  },
  {
    id: "doc-damo-kms",
    type: "tech",
    title: "D.AMO KMS 기술 문서",
    folder: "seed-damo",
    reader: "기술 검토팀",
    cta: "도입 검토 승인",
    objection: "기존 시스템과 호환",
    keyMessage: "중앙 키 관리로 암호화 운영 일원화",
    length: "10 ~ 12장 (표준)",
    lengthPages: 10,
    securityLevel: 3,
    versions: [{ ago: 4 * DAY }],
  },
];

export function buildSeed(nowMs: number): DemoState {
  const iso = (ago: number) => new Date(nowMs - ago).toISOString();

  const sources: DemoSource[] = KB_SOURCES.map((s, i) => {
    const created = iso((30 - i) * DAY);
    const crawled = iso((i + 1) * 13 * HOUR);
    return {
      id: s.id,
      kind: s.kind,
      origin: s.origin,
      url: s.url ?? null,
      fileName: s.fileName ?? null,
      title: s.title,
      summary: s.summary,
      tags: s.tags,
      status: "ready",
      chunkCount: s.chunkCount,
      lastCrawledAt: crawled,
      contentHash: fakeHash(`${s.id}-${crawled}`),
      createdAt: created,
      pending: null,
    };
  });
  const sourceTitle = (id: string) => sources.find((s) => s.id === id)?.title ?? "소스";

  const documents: DemoDocument[] = [];
  const versions: DemoVersion[] = [];
  const runs: DemoRun[] = [];
  const events: AgentEventMessage[] = [];
  const approvals: DemoApproval[] = [];
  const interviews: DemoState["interviews"] = {};
  const docFolder: Record<string, string> = {};

  for (const d of DOCS) {
    const first = d.versions[0];
    const lastPublished = [...d.versions].reverse().find((v) => !v.pending) ?? first;
    documents.push({
      id: d.id,
      type: d.type,
      title: d.title,
      titleManual: true,
      status: "ready",
      reader: d.reader,
      cta: d.cta,
      objection: d.objection,
      keyMessage: d.keyMessage,
      lengthPages: d.lengthPages,
      securityLevel: d.securityLevel,
      createdAt: iso(first.ago),
      updatedAt: iso(lastPublished.ago),
    });
    interviews[d.id] = {
      documentId: d.id,
      currentStep: "generate",
      answers: {
        reader: d.reader,
        cta: d.cta,
        objection: d.objection,
        keyMessage: d.keyMessage,
        length: d.length,
      },
    };
    if (d.folder) docFolder[d.id] = d.folder;

    let deck = generateDeck({
      documentType: d.type,
      documentTitle: d.title,
      answers: {
        reader: d.reader,
        cta: d.cta,
        objection: d.objection,
        keyMessage: d.keyMessage,
        length: d.length,
      },
      lengthPages: d.lengthPages,
      securityLevel: d.securityLevel,
      forcedTitle: d.title,
      date: iso(first.ago).slice(0, 10),
    });

    d.versions.forEach((v, i) => {
      const no = i + 1;
      const versionId = `${d.id}-v${no}`;
      const createdAt = iso(v.ago);
      if (v.sourceId) {
        deck = reviseDeck(deck, i, sourceTitle(v.sourceId), createdAt.slice(0, 10));
      }
      versions.push({
        id: versionId,
        documentId: d.id,
        version: no,
        status: v.pending ? "draft" : "published",
        deck,
        changeNote: v.sourceId
          ? `소스 변경 반영: ${sourceTitle(v.sourceId)}`
          : "initial generation",
        createdAt,
      });
      if (!v.sourceId) return;

      const runId = `run-${versionId}`;
      const startMs = nowMs - v.ago;
      const changeRatio = changeRatioOf(versionId);
      runs.push({
        id: runId,
        trigger: "cron",
        status: v.pending ? "awaiting" : "succeeded",
        sourceId: v.sourceId,
        documentId: d.id,
        startedAt: createdAt,
      });
      events.push(
        ...detectEvents(runId, startMs, {
          sourceId: v.sourceId,
          sourceTitle: sourceTitle(v.sourceId),
          changeRatio,
        }),
      );
      if (!v.pending) {
        REPLAY_PHASES.forEach((ph, k) => {
          events.push(phaseEvent(runId, ph, startMs + 60 * 1000 + k * 2300));
        });
      }
      approvals.push({
        id: `apr-${versionId}`,
        runId,
        documentId: d.id,
        versionId,
        sourceTitle: sourceTitle(v.sourceId),
        changeRatio,
        status: v.pending ? "pending" : "approved",
        createdAt,
        decidedAt: v.pending ? null : iso(v.ago - 60 * 1000),
      });
    });
  }

  return {
    v: STATE_VERSION,
    sources,
    documents,
    versions,
    interviews,
    runs,
    events,
    approvals,
    schedules: [
      {
        id: "sch-weekly-meeting",
        cron: "0 9 * * 1",
        enabled: true,
        template: {
          type: "meeting",
          title: "주간 보안 동향 회의 자료",
          reader: "실무 담당자",
          cta: "대응 과제 합의",
          objection: "우선순위가 불명확",
          keyMessage: "이번 주 대응 우선순위 정리",
          length: "8장",
        },
        createdAt: iso(14 * DAY),
      },
    ],
    settings: {
      monitorActive: true,
      autoRun: true,
      publish: "manual",
      notifyChannel: "#docmind-demo",
      trendEnabled: true,
      trendHidden: false,
    },
    folders: [
      { id: "seed-wapples", name: "WAPPLES 제품소개서", seeded: true },
      { id: "seed-damo", name: "D.AMO 제품소개서", seeded: true },
    ],
    docFolder,
  };
}
