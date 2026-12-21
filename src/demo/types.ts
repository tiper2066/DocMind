import type { Deck } from "@/lib/ppt/types";
import type { Answers, Step } from "@/lib/interview/machine";

export type SecurityLevel = 1 | 2 | 3 | 4 | 5;

export type DemoSource = {
  id: string;
  kind: "url" | "file";
  origin: "user" | "trend";
  url: string | null;
  fileName: string | null;
  title: string | null;
  summary: string | null;
  tags: string[] | null;
  status: "crawling" | "ready" | "error";
  chunkCount: number;
  lastCrawledAt: string | null;
  contentHash: string | null;
  createdAt: string;
  // crawling 이 끝나면 채워질 메타(타이머가 끊겨도 복원 시 즉시 적용).
  pending?: { title: string; summary: string; tags: string[]; chunkCount: number } | null;
};

export type DemoDocument = {
  id: string;
  type: string;
  title: string;
  titleManual: boolean;
  status: "draft" | "ready";
  reader: string | null;
  cta: string | null;
  objection: string | null;
  keyMessage: string | null;
  lengthPages: number | null;
  securityLevel: SecurityLevel;
  createdAt: string;
  updatedAt: string;
};

export type DemoVersion = {
  id: string;
  documentId: string;
  version: number;
  status: "draft" | "published" | "rejected";
  deck: Deck;
  changeNote: string | null;
  createdAt: string;
};

export type DemoInterview = {
  documentId: string;
  currentStep: Step;
  answers: Answers;
};

export type AgentEventMessage = {
  id: string;
  runId: string;
  phase: string;
  type: string;
  ts: string;
  payload: unknown;
};

export type DemoRun = {
  id: string;
  trigger: "manual" | "source" | "cron";
  status: "running" | "awaiting" | "succeeded" | "rejected";
  sourceId: string | null;
  documentId: string | null;
  startedAt: string;
};

export type DemoApproval = {
  id: string;
  runId: string;
  documentId: string;
  versionId: string;
  sourceTitle: string | null;
  changeRatio: number;
  // processing = 승인 후 인식→판단→행동→학습 진행 중
  status: "pending" | "processing" | "approved" | "rejected";
  createdAt: string;
  decidedAt: string | null;
};

export type DemoSchedule = {
  id: string;
  cron: string;
  enabled: boolean;
  template: {
    type: string;
    title: string;
    reader: string;
    cta: string;
    objection: string;
    keyMessage: string;
    length: string;
  };
  createdAt: string;
};

export type DemoSettings = {
  monitorActive: boolean;
  autoRun: boolean;
  publish: "manual" | "auto";
  notifyChannel: string;
  trendEnabled: boolean;
  trendHidden: boolean;
};

export type Folder = { id: string; name: string; seeded: boolean };

export type DemoState = {
  v: number;
  sources: DemoSource[];
  documents: DemoDocument[];
  versions: DemoVersion[];
  interviews: Record<string, DemoInterview>;
  runs: DemoRun[];
  events: AgentEventMessage[];
  approvals: DemoApproval[];
  schedules: DemoSchedule[];
  settings: DemoSettings;
  folders: Folder[];
  docFolder: Record<string, string>;
};
