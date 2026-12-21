import { DOC_TYPE_LABELS } from "@/lib/interview/machine";
import { DeckSchema, type Deck, type DeckMeta, type Slide } from "./types";

// 데모용 결정적 덱 생성기. 원래는 Claude(plan + slide-fill)·Voyage(KB 매칭)로 채우던
// 구조(cover → agenda → 토픽 → quote → cta → backCover, 16장+ 은 section 디바이더)를
// 그대로 유지하고, 본문은 인터뷰 답변을 끼워 넣은 템플릿으로 채운다.

export type GenerateInput = {
  documentType: string;
  documentTitle: string;
  answers: {
    reader: string;
    cta: string;
    objection: string;
    keyMessage: string;
    length: string;
  };
  lengthPages: number;
  securityLevel: 1 | 2 | 3 | 4 | 5;
  author?: string;
  forcedTitle?: string;
  date?: string;
};

type Answers = GenerateInput["answers"];

const AGENDA_MAX = 9;

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s);

type Topic = { title: string; build: (a: Answers, title: string) => Slide };

const TOPICS: Topic[] = [
  {
    title: "배경",
    build: (a, title) => ({
      kind: "bullets",
      title,
      bullets: [
        { text: "보안 위협과 규제 요구가 동시에 커지는 환경", level: 0 },
        { text: "외부에 노출된 웹 서비스·API 가 빠르게 늘어나고 있습니다", level: 1 },
        { text: cut(`${a.reader} 관점의 핵심 과제`, 160), level: 0 },
        { text: cut(`'${a.objection}' 우려를 해소할 근거가 필요합니다`, 160), level: 1 },
        { text: cut(`핵심 메시지 — ${a.keyMessage}`, 160), level: 0 },
      ],
    }),
  },
  {
    title: "현황 분석",
    build: (_a, title) => ({
      kind: "metric",
      title,
      metrics: [
        { label: "월평균 탐지 공격", value: "1.2억 건" },
        { label: "평균 대응 시간", value: "4.5시간" },
        { label: "운영 인력 부담", value: "62%" },
      ],
    }),
  },
  {
    title: "핵심 제안",
    build: (a, title) => ({
      kind: "twoCol",
      title,
      left: {
        label: "AS-IS",
        body: cut(
          `'${a.objection}' 우려로 도입 결정이 지연되고, 위협 대응은 사후 조치 중심으로 이루어지고 있습니다. 운영 인력이 오탐 처리에 많은 시간을 쓰고 있습니다.`,
          800,
        ),
      },
      right: {
        label: "TO-BE",
        body: cut(
          `${a.keyMessage}. 검증된 탐지 엔진과 운영 체계로 선제 대응 중심의 보안 운영으로 전환하고, ${a.reader} 관점에서 확인할 수 있는 지표로 성과를 관리합니다.`,
          800,
        ),
      },
    }),
  },
  {
    title: "기대 효과",
    build: (_a, title) => ({
      kind: "metric",
      title,
      metrics: [
        { label: "대응 시간", value: "-50%", delta: "도입 1년 기준" },
        { label: "운영 비용", value: "-30%" },
        { label: "탐지 정확도", value: "99%" },
      ],
    }),
  },
  {
    title: "도입 사례",
    build: (a, title) => ({
      kind: "bullets",
      title,
      bullets: [
        { text: "공공·금융·제조 고객사에서 검증된 운영 결과", level: 0 },
        { text: "공공기관 — 대규모 대국민 서비스 무중단 전환", level: 1 },
        { text: "금융사 — 오탐 감소로 보안관제 운영 부담 절감", level: 1 },
        { text: cut(`유사 환경(${a.reader} 대상)에서의 적용 경험`, 160), level: 0 },
      ],
    }),
  },
  {
    title: "구축 방안",
    build: (_a, title) => ({
      kind: "image",
      title,
      nodes: ["현황 진단", "정책 설계", "단계적 적용", "운영 안정화"],
      direction: "horizontal",
    }),
  },
  {
    title: "기능 상세",
    build: (a, title) => ({
      kind: "bullets",
      title,
      bullets: [
        { text: "지능형 탐지 엔진으로 알려지지 않은 공격까지 차단", level: 0 },
        { text: "시그니처 의존도를 낮춰 업데이트 부담과 오탐을 줄입니다", level: 1 },
        { text: "웹·API·봇 트래픽을 단일 정책으로 통합 관리", level: 0 },
        { text: "직관적인 대시보드와 리포트로 운영 현황을 한눈에", level: 0 },
        { text: cut(`'${a.cta}'에 필요한 기술 검토 자료 제공`, 160), level: 1 },
      ],
    }),
  },
  {
    title: "비교 우위",
    build: (a, title) => ({
      kind: "twoCol",
      title,
      left: {
        label: "일반 솔루션",
        body: "룰 기반 탐지로 신규 공격 대응이 늦고, 룰 관리와 오탐 처리에 운영 인력이 많이 듭니다.",
      },
      right: {
        label: "제안 솔루션",
        body: cut(
          `논리 분석 기반 탐지로 변형 공격에도 강하고, 낮은 오탐률로 운영 효율을 높입니다. ${a.keyMessage}.`,
          800,
        ),
      },
    }),
  },
  {
    title: "다음 단계",
    build: (_a, title) => ({
      kind: "image",
      title,
      nodes: ["요구사항 확인", "PoC", "계약·구축", "운영 지원"],
      direction: "horizontal",
    }),
  },
];

const SECTION_TITLES = ["배경과 현황", "핵심 제안", "실행 방안", "기대 효과"];

function distributeEvenly<T>(arr: T[], g: number): T[][] {
  if (g <= 1) return [arr];
  const out: T[][] = [];
  const base = Math.floor(arr.length / g);
  let rem = arr.length % g;
  let i = 0;
  for (let k = 0; k < g; k++) {
    const n = base + (rem > 0 ? 1 : 0);
    if (rem > 0) rem--;
    out.push(arr.slice(i, i + n));
    i += n;
  }
  return out;
}

export function generateDeck(input: GenerateInput): Deck {
  const a = input.answers;
  const docTypeLabel = DOC_TYPE_LABELS[input.documentType] ?? input.documentType;
  const date = input.date ?? new Date().toISOString().slice(0, 10);

  const includeAgenda = input.lengthPages >= 6;
  const fullVersion = input.lengthPages >= 16;
  const fixed = 1 + (includeAgenda ? 1 : 0) + 1;
  const bodyBudget = Math.max(1, input.lengthPages - fixed);
  const wantQuote = bodyBudget >= 3;
  const groupCount = fullVersion
    ? Math.min(4, Math.max(2, bodyBudget - (wantQuote ? 1 : 0) - 1))
    : 0;
  const cap = includeAgenda ? AGENDA_MAX : bodyBudget;
  const topicCount = Math.min(
    Math.max(bodyBudget - groupCount - (wantQuote ? 1 : 0), Math.max(groupCount, 1)),
    cap,
  );
  const topics = Array.from(
    { length: topicCount },
    (_, i) => TOPICS[i % TOPICS.length],
  );

  const forced = input.forcedTitle?.trim();
  const cover: Slide = {
    kind: "cover",
    title: cut(forced || a.keyMessage || input.documentTitle, 80),
    subtitle: cut(`${docTypeLabel} · ${a.reader} 대상`, 140),
    date,
  };

  const topicSlides = topics.map((t) => t.build(a, t.title));
  const slides: Slide[] = [cover];
  if (includeAgenda) slides.push({ kind: "agenda", items: topics.map((t) => t.title) });
  if (groupCount > 0) {
    distributeEvenly(topicSlides, groupCount).forEach((grp, gi) => {
      slides.push({
        kind: "section",
        index: gi + 1,
        eyebrow: `SECTION ${String(gi + 1).padStart(2, "0")}`,
        title: SECTION_TITLES[gi] ?? `섹션 ${gi + 1}`,
      });
      slides.push(...grp);
    });
  } else {
    slides.push(...topicSlides);
  }
  if (wantQuote) {
    slides.push({
      kind: "quote",
      text: cut(`“${a.keyMessage}” — 도입 이후 보안 운영의 기준이 달라졌습니다.`, 400),
      attribution: cut(`${a.reader} 고객사 담당자`, 80),
    });
  }
  slides.push({
    kind: "cta",
    headline: cut(a.keyMessage || "다음 단계로 진행해 주세요", 80),
    action: cut(a.cta || "담당자와 일정 협의", 60),
    contact: "Penta Security 담당 영업팀",
  });
  slides.push({ kind: "backCover" });

  const meta: DeckMeta = {
    title: cover.title,
    reader: cut(a.reader, 60),
    cta: cut(a.cta, 60),
    objection: cut(a.objection, 60),
    lengthPages: Math.min(30, Math.max(4, input.lengthPages)),
    securityLevel: input.securityLevel,
    author: input.author,
    date,
  };

  return DeckSchema.parse({ meta, slides });
}

const REVISED_METRICS = [
  ["1.4억 건", "3.8시간", "58%"],
  ["1.6억 건", "3.1시간", "54%"],
  ["1.9억 건", "2.6시간", "49%"],
];

// 소스 변경 반영본: 지표 갱신 + 첫 bullets 슬라이드에 변경 근거 한 줄 추가.
// 버전 비교(diff)에서 변화가 보이도록 결정적으로 수정한다.
export function reviseDeck(
  deck: Deck,
  revision: number,
  sourceTitle: string,
  date?: string,
): Deck {
  const values = REVISED_METRICS[(revision - 1) % REVISED_METRICS.length];
  let bulletsDone = false;
  let metricDone = false;
  const slides = deck.slides.map((s): Slide => {
    if (s.kind === "metric" && !metricDone) {
      metricDone = true;
      return {
        ...s,
        metrics: s.metrics.map((m, i) => ({ ...m, value: values[i] ?? m.value })),
      };
    }
    if (s.kind === "bullets" && !bulletsDone) {
      bulletsDone = true;
      const extra = {
        text: cut(`최신 자료 반영: ${sourceTitle}`, 160),
        level: 1 as const,
      };
      const kept = s.bullets.filter((b) => !b.text.startsWith("최신 자료 반영:"));
      return { ...s, bullets: [...kept, extra].slice(0, 10) };
    }
    return s;
  });
  return DeckSchema.parse({
    ...deck,
    meta: { ...deck.meta, date: date ?? new Date().toISOString().slice(0, 10) },
    slides,
  });
}

export function parseLengthPages(s: string): number {
  const m = /(\d+)/.exec(s);
  const n = m ? Number(m[1]) : NaN;
  if (!Number.isFinite(n) || n < 4) return 10;
  return Math.min(30, n);
}
