# DocMind Agent — Claude 작업 가이드

> 이 파일은 **매 새 대화의 출발점**이다. 짧게 유지하고, 상세 내용은 [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) 를 본다.

---

## 0. 새 대화에서 가장 먼저 할 일 (필독)

1. [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) **전체를 한 번 훑는다**. 특히:
   - 1장 Context — 무엇을, 왜
   - 2장 기술 스택 — 어떤 도구를 쓰는지
   - **15장 Phase별 구현 계획** — 진행 상태 체크박스로 "어디까지 왔는지" 파악
   - 16장 결정 로그 — 왜 그 선택을 했는지
2. 본 CLAUDE.md 의 **2. 현재 진행 상태** 섹션에서 활성 Phase 확인.
3. 사용자가 요청한 작업이 어느 Phase 의 어느 항목에 해당하는지 매핑한 뒤 시작.

작업 도중·끝에는 **4. 작업 워크플로우** 섹션의 갱신 규칙을 반드시 따른다.

---

## 1. 한 줄 정의

펜타시큐리티 디자인팀의 **AI Agent Hack 2026** 출품작. 사내 URL·파일을 학습한 AI가 5질문 인터뷰로 PPT를 자동 생성하고, 소스 변경을 자율 감지해 문서를 갱신·알림하는 에이전트.

원본 기획서: [docs/DocMind_Agent_기획서.pdf](docs/DocMind_Agent_기획서.pdf) (6장 가격 정책은 구현 범위 제외)

> **현재는 정적 UI 데모** (2026-12-21~): DB·외부 서비스(Supabase·Inngest·Voyage·Sentry·Anthropic)가 모두 해제되어, 서버·DB 없이 브라우저 안의 데모 저장소로 화면과 흐름만 둘러보는 버전이다. 원본 풀스택 구현은 git 태그 **`v1-full-stack`**.
>
> **UI 표기명은 "Mind5"** (2026-06-02~). 화면(탭 제목·로그인·네비)과 발행 이메일만 Mind5 로 표기한다. 내부 코드·식별자(Inngest 앱 id `docmind`, Slack `#docmind-demo`, 패키지명)와 본 문서들은 "DocMind" 를 유지한다.

---

## 2. 현재 진행 상태

> 작업이 끝날 때마다 이 섹션을 갱신할 것. 한 줄짜리 "어디까지 왔나" 가 항상 최신이어야 한다.

| 항목 | 값 |
|---|---|
| **활성 Phase** | (없음) — 해커톤 종료 후 **정적 UI 데모로 전환 완료**. Phase 9 잔여 라이브 검증은 종료(해당 없음) |
| **완료 Phase** | Phase 0 ~ Phase 8 (Phase 9 는 개발 산출물 완료 후 종료) |
| **다음 액션** | 필요 시 데모 콘텐츠(시드 문서·KB·인터뷰 문구) 다듬기. 배포는 `main` 병합 시 Vercel 자동 배포 — https://penta-mind5.vercel.app/ (2026-12-21 새 Vercel 프로젝트로 재생성, env 없음) |
| **마지막 갱신** | 2026-12-21 (**정적 UI 데모 전환** — Supabase DB 삭제·외부 서비스 해제로 앱이 뜨지 않던 상태를, 서버·DB·인증 없이 브라우저 데모 저장소([src/demo/](src/demo/), sessionStorage)로 동작하도록 리팩토링. 인터뷰·문서 생성·버전 비교·.pptx 다운로드(브라우저 생성)·KB 등록/동향 수집·에이전트 감지→승인→5단계 진행·설정·스케줄 모두 시뮬레이션으로 동작. API 라우트·DB·Inngest·크롤러·Sentry·Auth.js 및 의존성 20종 삭제. 상단 배너 "데모 초기화". lint·tsc·build PASS + 헤드리스 Chrome 전 흐름 순회 콘솔 에러 0. 상세 Plan 16장 2026-12-21. 이전 이력은 Plan 16장·git 히스토리) |
| **블로커** | (없음) |

상세 체크박스는 [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) 15장에 있다. 본 표는 그 헤더만 옮긴 것이라고 생각하면 된다.

---

## 3. 핵심 결정 (요약)

현재(정적 UI 데모):

| 영역 | 선택 |
|---|---|
| 프론트 | Next.js 16 (App Router) + TypeScript + Tailwind v4 + shadcn/ui(base-ui) |
| 데이터 | **브라우저 데모 저장소** [src/demo/store.ts](src/demo/store.ts) — 모듈 싱글톤 + `useSyncExternalStore` + `sessionStorage`. 시드 [seed.ts](src/demo/seed.ts)·[content.ts](src/demo/content.ts) |
| 동작 | [src/demo/actions.ts](src/demo/actions.ts) 가 API·워커를 흉내(지연·타이머), 순수 변환은 [transforms.ts](src/demo/transforms.ts) |
| 인증 | 없음. `/login` = "데모 둘러보기" 진입 화면 |
| PPT | 자체 React 미리보기 + **브라우저 pptxgenjs**(Blob). 덱은 결정적 생성기 [generate.ts](src/lib/ppt/generate.ts) |
| 배포 | Vercel (환경 변수 불필요) — https://penta-mind5.vercel.app/ |

원본(태그 `v1-full-stack`): Auth.js+Google · Supabase(Postgres+pgvector+Storage) · Drizzle · Anthropic SDK · Voyage · Inngest · SSE · Slack/Resend · Sentry. 결정 이유는 [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) 16장.

---

## 4. 작업 워크플로우 — 매번 따를 것

### 세부 항목 완료 시
1. [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) 15장에서 해당 줄의 `- [ ]` 을 `- [x]` 로 변경.
2. 같은 Phase 안의 "**검증**" 항목까지 모두 ✅이면 그 Phase 는 완료된 것이다.

### Phase 가 완료되면
1. Plan 15장 해당 Phase 헤더의 상태 라벨을 갱신:
   - 미시작: `⬜` → 진행 중: `🟡` → 완료: `✅`
2. 본 CLAUDE.md **2. 현재 진행 상태** 표를 갱신:
   - `활성 Phase` 를 다음 Phase 로
   - `완료 Phase` 에 직전 Phase 번호 append
   - `다음 액션` 한 줄 갱신
   - `마지막 갱신` 날짜 갱신

### CLAUDE.md 자체를 갱신해야 하는 경우
다음 중 하나라도 발생하면 본 파일도 함께 갱신한다:
- **새 명령어/스크립트** 가 안정화되어 자주 쓰일 때 → **6. 유용한 명령어** 추가
- **큰 결정이 바뀔 때** (스택 교체, 인증 방식 변경 등) → **3. 핵심 결정** 갱신 + Plan 16장 결정 로그에 1줄 추가
- **새로운 함정** 을 발견했을 때 → **8. 알려진 함정** 추가
- **블로커가 생기거나 해소될 때** → **2. 현재 진행 상태** 의 `블로커` 행 갱신

> 본 CLAUDE.md 는 **요약 + 인덱스** 역할이다. 상세 내용/긴 설명은 IMPLEMENTATION_PLAN.md 또는 코드 주석으로 가고, 여기엔 "Claude 가 매번 빠르게 읽을 30초짜리 컨텍스트" 만 남긴다.

### 커밋 방침 (사용자가 명시 요청 시에만 커밋)
- Phase 단위 또는 검증 통과 단위로 묶어 커밋
- 메시지 예: `phase2: KB URL crawl pipeline`, `phase4: pptx export with brand tokens`

---

## 5. 코딩 규칙

- 데이터 읽기는 `useDemoState()`(서버 렌더에선 `null` → [ViewSkeleton](src/components/views/ViewSkeleton.tsx)), 쓰기는 [actions.ts](src/demo/actions.ts) 함수로만. 컴포넌트에서 `setDemoState` 직접 호출 금지(폴더 훅 [folders/store](src/lib/folders/store.tsx) 예외).
- 페이지(`app/(app)/**/page.tsx`)는 params/searchParams 만 넘기는 서버 셸, 화면은 [src/components/views/](src/components/views/) 클라 뷰.
- 시드·상태 **형태를 바꾸면 [seed.ts](src/demo/seed.ts) `STATE_VERSION` +1** (옛 sessionStorage 값을 버리고 새 시드로).
- 파일/라인 참조는 마크다운 링크로: `[file.ts:42](src/path/to/file.ts#L42)`
- 코드에 주석은 기본적으로 쓰지 않는다. "왜 그렇게 했는가" 가 코드만 봐서는 알 수 없을 때만 짧게 한 줄.
- 이모지·문서 자동 생성 금지. 사용자가 요청할 때만.
- **디자인 토큰 단일 출처**:
  - **PPT**: [src/design/tokens.ppt.json](src/design/tokens.ppt.json) + [src/lib/ppt/layouts.ts](src/lib/ppt/layouts.ts). 슬라이드 코드에 hex·좌표 직접 박지 말 것. 9종 마스터 사양은 [docs/PPT_LAYOUT_SPEC.md](docs/PPT_LAYOUT_SPEC.md).
  - **웹 UI**: [docs/DESIGN.md](docs/DESIGN.md) 기반 토큰([globals.css](src/app/globals.css)). hex 직접 박기 금지 — 토큰/shadcn 변수만 사용.

---

## 6. 유용한 명령어

```bash
pnpm dev                  # Next.js 개발 서버 (환경 변수 불필요)
pnpm build                # 프로덕션 빌드
pnpm lint                 # ESLint
```

데모 데이터는 브라우저 탭의 sessionStorage 에 있다. 상단 배너 **"데모 초기화"** 또는 탭을 닫으면 시드로 돌아간다.

---

## 7. 환경 변수

없음. (원본의 Auth·Supabase·Anthropic·Voyage·Inngest·Slack·Resend·Sentry 키는 더 이상 읽지 않는다 — Vercel env 도 삭제해도 된다.)

---

## 8. 알려진 함정

- **데모 저장소는 서버에서 `null`** → `useDemoState()` 의 서버 스냅샷은 `null` 이라 데이터 화면은 하이드레이션 후에 그려진다. 서버 렌더에서 시드를 그리면 시각(상대 시각 시드·`toLocaleString`)과 sessionStorage 값이 달라 hydration mismatch 가 난다 — 새 화면도 `if (!state) return <ViewSkeleton/>` 패턴을 지킬 것.
- **시뮬레이션 타이머는 새로고침에 끊긴다** → crawling 소스·승인 진행(processing)은 [store.ts](src/demo/store.ts) `load()` 가 [transforms.ts](src/demo/transforms.ts) `settleTransient` 로 완료 처리한다. 새 진행형 상태를 추가하면 settle 에도 넣을 것.
- **.pptx 는 브라우저에서 생성** → [pptx.ts](src/lib/ppt/pptx.ts) 는 `node:*` import 금지(클라 번들). 이미지 에셋은 `public/` 정적 URL 경로로 넘기면 pptxgenjs 가 fetch 해서 임베드한다. 다운로드는 [download-pptx.ts](src/lib/download-pptx.ts) 에서 동적 import(초기 번들 제외).
- **문서 제목 출처** → `documents.title`(카드·상세) · `deck.meta.title`(미리보기 헤더·pptx 메타) · `deck.slides[0].title`(표지). 생성 시 표지=meta 로 맞추고, 제목 편집([renameDocument](src/demo/actions.ts))은 세 곳을 모든 버전에 함께 갱신한다.
- **`<html>` hydration mismatch (`data-hwp-extension` 등)** → 서버 HTML 엔 없고 클라엔 있는 속성 경고는 **브라우저 확장프로그램**이 React 로드 전 `<html>` 에 주입한 것(앱 버그 아님). 동반되는 `message channel closed before a response` 도 확장 메시징 노이즈. 시크릿 창이면 사라짐. 완화: [src/app/layout.tsx](src/app/layout.tsx) `<html suppressHydrationWarning>` (해당 요소 속성만 무시, 자식 검사는 유지).
- **Tailwind v4 `@theme` 의 `--spacing-<name>` 이 내장 사이즈 스케일을 가림** → `@theme` 에 `--spacing-sm/md/lg/xl` 같은 **t-shirt 명명 키**를 추가하면 `max-w-sm`·`w-md`·`max-w-lg` 등 사이징 유틸이 `--container-*`(24rem 등) 대신 그 spacing 값(12px 등)으로 인라인된다. 증상: `max-w-sm` 쓴 요소(로그인 카드·Dialog·Sheet·SourceSheet·DropZone)가 12~16px 로 collapse — 배경/보더 없으면 안 보이다가 카드 배경 넣는 순간 드러남. **해결: 명명형 `--spacing-*` 토큰을 두지 말 것.** DESIGN 간격(4·8·12·16·24·32·48·64px)은 Tailwind 기본 숫자 스케일(`p-1/2/3/4/6/8/12/16`)과 1:1 이라 명명 토큰이 불필요. (Phase 8 step1 에서 넣었다가 제거함 — [globals.css](src/app/globals.css))
- **한글 IME 조합 중 Enter = 입력 제출 핸들러 중복 발동** → 한글 입력 시 마지막 글자(예 "서")를 조합 확정하려고 누른 Enter 가 `isComposing=true` 상태로 `onKeyDown` 을 발동시켜, 조합 확정 + 실제 제출이 겹치며 **마지막 글자로 항목이 하나 더 생성**된다(폴더·태그·검색어 등). **규칙: Enter 제출 핸들러는 `if (e.key === "Enter" && !e.nativeEvent.isComposing)` 로 조합 중 Enter 를 무시**. 적용처: [NewFolderButton](src/components/docs/NewFolderButton.tsx), [FolderPickerDialog](src/components/home/FolderPickerDialog.tsx). 새 Enter-제출 입력 추가 시 동일 가드 필수.
- **shadcn 변형 토큰은 `group-data-[variant=X]/tabs-list:` 선택자로 base 를 이겨라** → [tabs.tsx](src/components/ui/tabs.tsx) 처럼 cva base 문자열에 `data-active:bg-background` 같은 기본값이 있을 때, 인라인 `className` 의 `data-active:bg-primary`(낮은 특이성)는 다크모드 base 오버라이드(`dark:data-active:bg-input/30`)를 못 이긴다. 새 탭 스타일은 **인라인 override 말고 변형(variant)으로** 추가해 group-data 선택자 특이성으로 base 를 덮을 것(pill/folder/chip 이 이 패턴). `cn` 은 twMerge 라 단순 충돌은 합쳐주지만 dark: modifier 가 붙은 base 는 합쳐지지 않음.
- **컴포넌트 렌더 본문에서 `Date.now()`/`Math.random()` 금지** → React 순수성 린트(`Cannot call impure function during render`)가 에러로 막는다. 시간 기준 계산(예 문서함 "New/Update" 24h 판정)은 컴포넌트 밖 헬퍼 함수로 빼서 `useMemo` 안에서 호출([DocsView](src/components/views/DocsView.tsx) `deriveCards`).
- **카드 표면 전체 클릭 + 내부 버튼 공존** → 카드를 `<a>`/버튼으로 통째 감싸면 내부 버튼이 중첩 인터랙티브(유효하지 않은 HTML)가 된다. 패턴: 카드 컨테이너 `relative` + `absolute inset-0` 오버레이 `<Link>`(z-0)로 표면 클릭을 받고, 내부 액션은 `relative z-10`. 텍스트 영역은 `pointer-events-none`, 버튼만 `pointer-events-auto` 로 클릭 분리([VersionCard](src/components/docs/VersionCard.tsx)·[KbView](src/components/views/KbView.tsx) hover 액션).
- **SVG 노드 다이어그램의 반투명 fill + 관통선** → [LoopDiagram](src/components/agent/LoopDiagram.tsx)처럼 노드 중심을 잇는 선 위에 노드 원을 그릴 때, 원 fill 에 투명도(`/60` 등)가 있으면 선이 비친다. 상태별 명암 위계를 유지하려면 **노드마다 불투명 백드롭 원(배경색 `text-canvas`)을 먼저 깔고** 그 위에 상태 원을 올린다.
- **PPT 푸터(하단바)는 슬라이드 kind별로 배경색이 다르다** → 단일 `bar.fill` 이 아니라 [layouts.ts](src/lib/ppt/layouts.ts) `footerBarFill(kind)`(agenda `#F2F2F2`·section `#D9D9D9`·나머지 `#000000`) 로 결정. **검정 바일 때만**(`footerIsDarkBar`) 보안칩은 `_dark` 변형(`assetPath(key, lv, { dark:true })` → `security_level_N_dark.png`), 로고는 `penta_white_small.png`(토큰 `pentaWhiteSmall`). 밝은 바는 non-dark 보안칩 + `penta_black_small`. 색·에셋 추가 시 [render.tsx](src/lib/ppt/render.tsx) `FooterMaster`·[pptx.ts](src/lib/ppt/pptx.ts) `applyFooter` **둘 다** 갱신(미리보기/다운로드 정합). hex 직접 박지 말고 tokens `footerMaster.body.barFill` 에 추가.
- **section 슬라이드는 풀버전(lengthPages≥16)만 생성** → Plan A 기본 흐름은 section 없음(agenda=토픽 제목). 16장+면 [generate.ts](src/lib/ppt/generate.ts)가 고정 `SECTION_TITLES` 로 토픽을 그룹화해 디바이더 삽입. section 은 quote 처럼 **목차 미포함·흐름 전용**(agenda 정합 불변). 데모 10장은 section 0개.
- **PPT 미리보기 vs pptx 텍스트 동작 차이 — 클리핑·측정** → ① PowerPoint 텍스트 박스는 내용을 클리핑하지 않으므로 미리보기도 `overflow: visible`(박스) + SlideCanvas 캔버스 div 만 `overflow: hidden`(슬라이드 경계) — 박스에 `hidden` 을 다시 넣으면 미리보기만 잘려 "다운로드는 멀쩡한데 미리보기가 깨지는" 증상 재발. ② pptx 쪽엔 텍스트 측정 API 가 없다 — 줄수/폭 기반 동적 레이아웃은 반드시 [layouts.ts](src/lib/ppt/layouts.ts) 의 `estTextWidth`/`estLines`/`fitTextSize`(전각 1em·반각 0.6em 추정)를 **양 렌더러가 공유**해서 계산할 것. 한쪽만 실측(DOM measure 등)하면 미리보기≠pptx 로 어긋난다.
- **pnpm 11 은 빌드 스크립트 허용 여부가 미지정인 의존성이 있으면 설치를 실패시킨다** → `ERR_PNPM_IGNORED_BUILDS`(Vercel `pnpm install exited with 1`). 로컬은 `node_modules` 가 이미 있어 안 드러난다. [pnpm-workspace.yaml](pnpm-workspace.yaml) `allowBuilds` 에 모든 대상을 true/false 로 명시(`msw: false` 는 shadcn 의존성 — 지우지 말 것). 의존성 변경 후엔 빈 폴더에 `package.json`·lockfile·workspace 만 복사해 `CI=1 pnpm install --frozen-lockfile` 로 확인.

원본 풀스택 시절의 함정(Supabase pooler·pgvector·Inngest v4·Auth.js Edge·Voyage 한도·Vercel 서버리스 라이브러리 등)은 태그 `v1-full-stack` 의 CLAUDE.md 참고.

---

## 9. 데모 둘러보기 시나리오

1. **Demo A** — 홈에서 "영업 제안서" 카드 → 문서함 선택 → 5문답(독자·CTA·반론·핵심메시지·분량/보안레벨) → "문서 생성" → 미리보기 + `.pptx` 다운로드 → 문서함에 New 뱃지.
2. **Demo B** — 에이전트 화면의 대기 카드(시드 2건) "발행 승인" → 인식→판단→행동→학습이 피드에 차례로 추가되고 발행 + Slack 알림 토스트(데모). "지금 감지" 로 새 대기 카드 생성, "승인 거부" 시 거부됨. 지식 베이스 카드의 재감지/파일 교체로도 감지가 시작된다.

---

**핵심 한 줄**: 새 대화면 [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) 먼저, 작업 끝나면 그 파일의 체크박스부터 갱신, Phase 가 끝나면 이 CLAUDE.md 2 번 섹션도 갱신.
