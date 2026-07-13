# 성심당 사랑기사 평가 시스템 (단순화 버전)

원본([BREDRED_test](https://github.com/jungsuryeon/BREDRED_test))의 기능과 디자인은 그대로 유지하면서 코드를 단순화한 버전입니다.

- 미사용 shadcn/ui 컴포넌트 48개, Figma 보일러플레이트 제거
- 의존성 60여 개 → 4개(react, react-dom, lucide-react, xlsx)로 축소
- 1,330줄짜리 `App.tsx` 하나를 역할별 모듈로 분리

## 🚀 로컬 실행 방법 (Quick Start)

```bash
npm install   # 최초 1회
npm run dev   # 개발 서버 실행 → 터미널에 뜨는 http://localhost:5173 접속
npm run build # 배포용 빌드 (dist/ 생성)
```

## 📁 파일 구조

```
src/
├── main.tsx                  # 진입점 (건드릴 일 없음)
├── styles/
│   └── index.css             # 통합 스타일 — 디자인 토큰(브랜드 색상) + Tailwind 설정
└── app/
    ├── App.tsx               # 앱 셸 — 페이지 전환과 전역 상태(기사 목록)만 담당
    ├── types.ts              # ★ 공용 타입 정의 — 백엔드와 공유할 데이터 계약
    ├── data.ts               # ★ Mock 데이터 — 백엔드 API로 교체할 대상
    ├── utils.tsx             # 검수 콘텐츠 생성 · 엑셀 내보내기
    ├── components/           # 여러 페이지에서 재사용하는 UI
    │   ├── common.tsx        #   StatusTag(상태 태그) · ScoreDots(별점) · ConfirmDialog(확인 창)
    │   ├── Sidebar.tsx       #   좌측 내비게이션
    │   └── ChatbotWidget.tsx #   우하단 AI 챗봇 위젯 (★ 응답 로직 교체 지점)
    └── pages/                # 화면 단위 — 사이드바 메뉴와 1:1 대응
        ├── DashboardPage.tsx #   메인 대시보드 (요약 카드 · 기사 테이블 · 엑셀 다운로드)
        ├── UploadPage.tsx    #   파일 업로드 · 분석 (★ 업로드 시뮬레이션 교체 지점)
        ├── ReviewPage.tsx    #   기사 검수 (목록 + 상세 + 투표 · ★ 점수 확정 교체 지점)
        └── EmployeePage.tsx  #   사원 관계 관리
```

★ 표시 = 백엔드 연동 시 수정이 필요한 파일. 나머지는 순수 UI라 그대로 두면 됩니다.

## 🔌 백엔드 연동 가이드

현재 모든 데이터는 프론트에 하드코딩된 Mock이며, 서버 동작은 `setTimeout`/`setInterval`로 시뮬레이션되어 있습니다.
백엔드 연동 시 아래 지점만 교체하면 되고, **UI 컴포넌트는 수정할 필요가 없습니다.**

### 1. 데이터 계약 — `src/app/types.ts`

프론트가 기대하는 데이터 구조가 전부 여기 정의되어 있습니다. **API 응답 스키마를 이 타입에 맞추거나, 변경 시 이 파일을 함께 수정하는 것이 연동의 출발점입니다.**

| 타입 | 용도 |
|---|---|
| `Article` | 사랑기사 1건 (id, 작성자, 실천자, AI 점수, 최종 점수, 상태, 플래그 사유 등) |
| `Employee` | 사원 1명 (사번, 이름, 부서, 직위, 커플/가족 관계) |
| `UploadedFile` | 업로드 파일 처리 상태 (진행률, 단계: uploading→extracting→analyzing→done) |
| `ChatMessage` | 챗봇 메시지 (텍스트, 표, 바로가기 링크) |
| `Status` / `Page` | 검수 상태("승인"/"재확인 필요"/"중복 제외") / 페이지 식별자 |

### 2. Mock 데이터 → 조회 API — `src/app/data.ts`

이 파일의 상수를 API 호출로 대체하면 됩니다.

| 상수 | 교체할 API (예시) |
|---|---|
| `ARTICLES` | `GET /api/articles` — 기사 목록 (현재 `App.tsx`에서 초기 상태로 주입) |
| `EMPLOYEES` | `GET /api/employees` — 사원 목록 |
| `PRESET_CHAT`, `AI_RESPONSES` | 챗봇 API로 대체 (아래 4번 참고) |

### 3. 프론트에서 재구성 중인 데이터 — `src/app/utils.tsx`

- `getReviewContent(article)` — 검수 상세 화면의 **기사 원문·OCR 텍스트·AI 신뢰도·플래그 사유**를 현재는 프론트에서 만들어냅니다. 백엔드가 기사별 원문/OCR/분석 결과를 제공하면 이 함수를 `GET /api/articles/{id}/review` 응답으로 대체하면 됩니다. 반환 형태는 `ReviewContent` 인터페이스 참고.
- `exportArticlesToExcel(articles, scope)` — 엑셀 생성은 브라우저에서 처리하므로 백엔드 없이도 동작합니다. 서버 생성 방식으로 바꾸려면 `DashboardPage.tsx`의 "엑셀 다운로드" 버튼 핸들러만 교체.

### 4. 시뮬레이션 로직 → 실제 API 호출

| 위치 | 현재 동작 (Mock) | 교체 방법 |
|---|---|---|
| `UploadPage.tsx` → `handleDrop()` | `setInterval`로 진행률·단계를 가짜로 올림 | 파일 업로드 API(`POST /api/uploads`) 호출 후, 진행 상태를 폴링 또는 WebSocket으로 받아 `setFiles()` 갱신. `UploadedFile.stage` 4단계 값만 맞추면 UI가 그대로 동작 |
| `ChatbotWidget.tsx` → `send()` | `setTimeout` 1.2~1.8초 후 `AI_RESPONSES`에서 키워드 매칭 | 챗봇 API(`POST /api/chat`) 호출로 대체. 응답을 `ChatMessage` 형태(`text` + 선택적 `table`, `links`)로 만들면 표·바로가기 버튼까지 자동 렌더링 |
| `ReviewPage.tsx` → `ReviewDetail`의 `confirm()` | `setArticles`로 로컬 상태만 변경 | 점수 확정 API(`PATCH /api/articles/{id}` 등) 호출 후 성공 시 동일하게 상태 갱신 |

### 5. 전역 상태 흐름

기사 목록(`articles`)은 `App.tsx`가 들고 있고, 각 페이지에 props로 내려갑니다.

```
App.tsx  ──articles──▶  DashboardPage (읽기)
   │     ──articles, setArticles──▶  ReviewPage (읽기 + 점수 확정 시 갱신)
   └── openReview(id): 대시보드에서 특정 기사를 검수 상세로 바로 열기
```

API 연동 시 `App.tsx`에서 최초 1회 `fetch` → `setArticles`로 주입하는 방식이 가장 변경이 적습니다.
