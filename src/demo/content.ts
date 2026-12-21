import type { AnswerableStep } from "@/lib/interview/machine";

// 데모 화면에 쓰는 고정 콘텐츠(지식 베이스 소스·동향 수집 풀·인터뷰 질문).

export type SourceSeed = {
  id: string;
  kind: "url" | "file";
  origin: "user" | "trend";
  url?: string;
  fileName?: string;
  title: string;
  summary: string;
  tags: string[];
  chunkCount: number;
};

export const KB_SOURCES: SourceSeed[] = [
  {
    id: "src-wapples-kr",
    kind: "url",
    origin: "user",
    url: "https://www.pentasecurity.co.kr/wapples/",
    title: "아시아 태평양 점유율 1위 웹방화벽 WAPPLES",
    summary:
      "WAPPLES는 펜타시큐리티가 개발한 WAAP 솔루션으로, 웹방화벽·API 보안·Bot 완화·DoS 방어 기능을 통합 제공한다. 자체 개발한 COCEP™ 논리 분석 엔진으로 변형 공격까지 탐지한다.",
    tags: ["wapples", "웹방화벽", "waap", "api-보안", "펜타시큐리티"],
    chunkCount: 18,
  },
  {
    id: "src-wapples-en",
    kind: "url",
    origin: "user",
    url: "https://www.pentasecurity.com/product/wapples/",
    title: "The Logical Web Application Firewall WAPPLES",
    summary:
      "WAPPLES is Penta Security's web application and API protection (WAAP) solution. Its logic-based COCEP™ engine and detection rules cover OWASP Top 10, API threats and bots with a low false-positive rate.",
    tags: ["wapples", "waap", "cocep", "web-application-firewall", "penta-security"],
    chunkCount: 22,
  },
  {
    id: "src-pqc-blog",
    kind: "url",
    origin: "user",
    url: "https://www.pentasecurity.com/blog/",
    title: "Why Hybrid PQC Transition Strategy Matters",
    summary:
      "양자 컴퓨터의 등장에 대비해 기존 공개키 암호화(RSA, ECC)를 대체할 포스트 양자 암호(PQC)의 필요성과, 기존 암호와 PQC 를 병행 운용하는 하이브리드 전환 전략을 설명한다.",
    tags: ["post-quantum-cryptography", "hybrid-pqc", "암호-전환전략", "d.amo-kms"],
    chunkCount: 12,
  },
  {
    id: "src-penta-home",
    kind: "url",
    origin: "user",
    url: "https://www.pentasecurity.com/",
    title: "Penta Security — Smart Security for a Smarter World",
    summary:
      "펜타시큐리티의 웹 보안(WAPPLES), 데이터 암호화(D.AMO), 인증(iSIGN), 모빌리티 보안 등 주요 제품군과 회사 소개를 담은 대표 페이지.",
    tags: ["penta-security", "회사소개", "wapples", "d.amo"],
    chunkCount: 9,
  },
  {
    id: "src-wapples-pdf",
    kind: "file",
    origin: "user",
    fileName: "WAPPLES_제품소개서_2026.pdf",
    title: "WAPPLES 제품소개서 2026",
    summary:
      "WAPPLES 제품 라인업(하드웨어·가상화·클라우드), 주요 기능, 성능 사양, 공공·금융 도입 사례와 인증 현황을 정리한 영업용 소개서.",
    tags: ["wapples", "제품소개서", "도입사례", "성능사양"],
    chunkCount: 31,
  },
  {
    id: "src-damo-docx",
    kind: "file",
    origin: "user",
    fileName: "D.AMO_기술백서_v3.docx",
    title: "D.AMO 기술백서 v3",
    summary:
      "D.AMO 데이터 암호화 플랫폼의 아키텍처(플러그인·API·커널 방식), 키 관리(KMS), 성능 최적화와 개인정보보호법 대응 방안을 설명한 기술 문서.",
    tags: ["d.amo", "데이터-암호화", "kms", "개인정보보호"],
    chunkCount: 27,
  },
  {
    id: "src-market-xlsx",
    kind: "file",
    origin: "user",
    fileName: "2026_보안시장_동향.xlsx",
    title: "2026 보안시장 동향",
    summary:
      "웹 보안·데이터 보안 시장 규모 추정, 분야별 성장률, 주요 경쟁사 포지셔닝을 분기별로 정리한 내부 분석 시트.",
    tags: ["시장분석", "경쟁사", "웹보안", "데이터보안"],
    chunkCount: 8,
  },
  {
    id: "src-trend-owasp",
    kind: "url",
    origin: "trend",
    url: "https://owasp.org/www-project-top-ten/",
    title: "OWASP Top 10 — Web Application Security Risks",
    summary:
      "웹 애플리케이션의 가장 중요한 보안 위험 10가지를 정리한 OWASP 표준 인식 문서. 접근 통제 실패, 암호화 실패, 인젝션 등 주요 위험 범주와 대응 방향을 제시한다.",
    tags: ["owasp", "웹보안", "top10"],
    chunkCount: 14,
  },
  {
    id: "src-trend-api",
    kind: "url",
    origin: "trend",
    url: "https://owasp.org/API-Security/",
    title: "OWASP API Security Project",
    summary:
      "API 고유의 보안 위험(객체 수준 권한 부여 실패, 인증 취약점, 과도한 데이터 노출 등)을 다루는 OWASP 프로젝트. API 보안 점검의 기준으로 널리 쓰인다.",
    tags: ["owasp", "api-보안", "api-top10"],
    chunkCount: 11,
  },
  {
    id: "src-trend-nist-pqc",
    kind: "url",
    origin: "trend",
    url: "https://csrc.nist.gov/projects/post-quantum-cryptography",
    title: "NIST Post-Quantum Cryptography Project",
    summary:
      "양자 내성 공개키 암호 알고리즘의 표준화를 진행하는 NIST 프로젝트 페이지. 표준 문서와 전환 관련 자료를 제공한다.",
    tags: ["nist", "pqc", "암호표준"],
    chunkCount: 10,
  },
];

// "최신 지식 및 동향 검색" 스위치를 켰을 때 수집되는 후보(이미 있는 URL 은 건너뜀).
export const TREND_POOL: Omit<SourceSeed, "id">[] = [
  {
    kind: "url",
    origin: "trend",
    url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    title: "CISA Known Exploited Vulnerabilities Catalog",
    summary:
      "실제 공격에 악용된 것으로 확인된 취약점 목록. 패치 우선순위를 정할 때 참고하는 대표 자료다.",
    tags: ["cisa", "kev", "취약점관리"],
    chunkCount: 16,
  },
  {
    kind: "url",
    origin: "trend",
    url: "https://attack.mitre.org/",
    title: "MITRE ATT&CK",
    summary:
      "실제 관찰된 공격자의 전술과 기법을 체계화한 지식 베이스. 위협 탐지 규칙 설계와 보안 관제 고도화에 활용된다.",
    tags: ["mitre", "att&ck", "위협인텔리전스"],
    chunkCount: 20,
  },
  {
    kind: "url",
    origin: "trend",
    url: "https://www.boho.or.kr/",
    title: "KISA 보호나라 & KrCERT/CC",
    summary:
      "한국인터넷진흥원이 운영하는 보안 공지·취약점 정보·침해사고 대응 안내 포털. 국내 보안 동향 확인에 활용된다.",
    tags: ["kisa", "보안공지", "침해사고대응"],
    chunkCount: 9,
  },
  {
    kind: "url",
    origin: "trend",
    url: "https://www.enisa.europa.eu/topics/cyber-threats/threat-landscape",
    title: "ENISA Threat Landscape",
    summary:
      "유럽연합 사이버보안청(ENISA)이 발간하는 연례 위협 동향 보고서 페이지. 주요 위협 유형과 추세를 정리한다.",
    tags: ["enisa", "위협동향", "보고서"],
    chunkCount: 13,
  },
];

type CannedQuestion = {
  aiMessage: string;
  quickReplies: string[];
  insight: string;
};

export const CANNED_QUESTIONS: Record<AnswerableStep, CannedQuestion> = {
  reader: {
    aiMessage: "이 자료를 가장 먼저 읽을 사람은 누구인가요?",
    quickReplies: ["임원·결정권자", "실무 담당자", "기술 검토팀", "고객사"],
    insight:
      "독자에 따라 강조할 근거가 달라집니다. 지식 베이스에서 관련도가 높은 자료를 찾아 다음 질문과 본문에 반영합니다.",
  },
  cta: {
    aiMessage: "자료를 읽은 뒤 그분이 어떤 행동을 하길 바라나요?",
    quickReplies: ["계약 체결", "도입 검토 승인", "예산 배정", "미팅 일정 확정"],
    insight:
      "원하는 행동이 분명할수록 마지막 슬라이드의 제안이 구체적으로 만들어집니다.",
  },
  objection: {
    aiMessage: "그분이 가장 먼저 떠올릴 반론이나 우려는 무엇일까요?",
    quickReplies: ["가격이 부담된다", "도입 기간이 길다", "기존 시스템과 호환", "효과가 불확실"],
    insight:
      "예상 반론은 '핵심 제안'과 '비교 우위' 슬라이드에서 근거와 함께 먼저 다룹니다.",
  },
  keyMessage: {
    aiMessage: "이 자료가 전달할 단 하나의 핵심 메시지를 한 줄로 정해주세요.",
    quickReplies: [
      "WAPPLES로 웹 위협 선제 차단",
      "검증된 기술로 안전하게",
      "도입 즉시 효과 입증",
      "최고의 비용 대비 효과",
    ],
    insight:
      "핵심 메시지는 표지 헤드라인과 전체 흐름의 축이 됩니다. 짧고 단정적일수록 좋습니다.",
  },
  length: {
    aiMessage: "분량과 보안 레벨을 선택해주세요.",
    quickReplies: ["10 ~ 12장", "8 ~ 9장", "13 ~ 15장", "16장 이상"],
    insight:
      "보안 레벨은 모든 슬라이드 하단 배지로 표시됩니다. 외부 공유 자료라면 Level 5(Public)를 선택하세요.",
  },
};
