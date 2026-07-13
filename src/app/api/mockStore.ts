import type {
  Article, AuditLogEntry, ChatMessage, DashboardStats, Edition,
  Employee, Notification, UploadedFile, User, ReviewContent,
} from "../types";

const MOCK_USER: User = {
  id: "USR-001",
  name: "김검수",
  role: "reviewer",
  department: "인사팀",
};

const EDITIONS: Edition[] = [
  { id: 908, label: "908호", month: "2024년 2월", status: "업로드 대기", articleCount: 0 },
  { id: 907, label: "907호", month: "2024년 1월", status: "검수 중", articleCount: 10 },
  { id: 906, label: "906호", month: "2023년 12월", status: "완료", articleCount: 10 },
];

const INITIAL_ARTICLES: Article[] = [
  { id: "A-2024-001", edition: 907, author: "김민지", subject: "박준호", department: "생산팀", aiScore: 4.2, finalScore: 4, status: "승인", date: "2024-01-15", basis: "야간 근무 중 몸이 안 좋아진 동료를 병원까지 동행하고 남은 업무를 대신 마무리함", assignee: "김검수" },
  { id: "A-2024-002", edition: 907, author: "이서연", subject: "최동욱", department: "영업팀", aiScore: 3.1, status: "재확인 필요", date: "2024-01-15", flagReason: "회사 지원 물품(핫팩) 관련 내용 포함", basis: "극심한 한파에 현장 배달을 나선 동료들을 위해 사비로 핫팩 30개를 구입해 나눠줌", relatedArticleIds: ["A-2024-005"] },
  { id: "A-2024-003", edition: 907, author: "박현우", subject: "정수아", department: "기획팀", aiScore: 4.8, finalScore: 5, status: "승인", date: "2024-01-16", basis: "신입사원 적응을 위해 3주간 매일 30분씩 자발적으로 업무 멘토링을 진행함", assignee: "김검수" },
  { id: "A-2024-004", edition: 907, author: "김태영", subject: "이민호", department: "생산팀", aiScore: 2.5, status: "재확인 필요", date: "2024-01-16", flagReason: "중복 의심 건 — 유사 내용 A-2024-007과 비교 필요", basis: "설비 고장으로 지연된 라인 복구를 돕기 위해 퇴근 후 남아 함께 정비함", relatedArticleIds: ["A-2024-007"] },
  { id: "A-2024-005", edition: 907, author: "오지수", subject: "한예슬", department: "인사팀", aiScore: 1.0, status: "중복 제외", date: "2024-01-17", flagReason: "A-2024-002 중복", basis: "부서 행사 준비를 도움 (A-2024-002와 내용 중복으로 감지됨)", relatedArticleIds: ["A-2024-002"] },
  { id: "A-2024-006", edition: 907, author: "정다은", subject: "류승범", department: "품질팀", aiScore: 4.5, finalScore: 5, status: "승인", date: "2024-01-17", basis: "출장 중 사고를 당한 협력사 직원을 응급실까지 이송하고 보호자 도착까지 함께 있어줌", assignee: "김검수" },
  { id: "A-2024-007", edition: 907, author: "신재원", subject: "이민호", department: "생산팀", aiScore: 2.6, status: "재확인 필요", date: "2024-01-18", flagReason: "중복 의심 건 — A-2024-004와 동일 인물", basis: "설비 정비 지원 (A-2024-004와 동일 실천자·유사 내용)", relatedArticleIds: ["A-2024-004"] },
  { id: "A-2024-008", edition: 907, author: "장혜린", subject: "문성준", department: "영업팀", aiScore: 3.8, finalScore: 4, status: "승인", date: "2024-01-18", basis: "고객 불만 응대로 지친 신입 팀원을 격려하고 응대 노하우를 공유함" },
  { id: "A-2024-009", edition: 907, author: "최준서", subject: "박민경", department: "물류팀", aiScore: 4.1, finalScore: 4, status: "승인", date: "2024-01-19", basis: "폭우로 침수된 창고 물품을 동료들과 밤새 함께 옮겨 손실을 최소화함" },
  { id: "A-2024-010", edition: 907, author: "임소영", subject: "강동원", department: "기획팀", aiScore: 2.9, status: "재확인 필요", date: "2024-01-19", flagReason: "작성자-실천자 사내 커플 관계 등록됨 — 친분 제외 대상 검토 필요", basis: "야근하는 동료에게 저녁을 챙겨주고 업무를 나눠 도움" },
];

const INITIAL_EMPLOYEES: Employee[] = [
  { id: "EMP-001", name: "김민지", department: "생산팀", position: "대리" },
  { id: "EMP-002", name: "이서연", department: "영업팀", position: "사원" },
  { id: "EMP-003", name: "박현우", department: "기획팀", position: "과장" },
  { id: "EMP-004", name: "김태영", department: "생산팀", position: "사원" },
  { id: "EMP-005", name: "오지수", department: "인사팀", position: "주임", relation: "커플", relationName: "류승범" },
  { id: "EMP-006", name: "류승범", department: "품질팀", position: "대리", relation: "커플", relationName: "오지수" },
  { id: "EMP-007", name: "임소영", department: "기획팀", position: "사원", relation: "커플", relationName: "강동원" },
  { id: "EMP-008", name: "강동원", department: "기획팀", position: "사원", relation: "커플", relationName: "임소영" },
  { id: "EMP-009", name: "정다은", department: "물류팀", position: "주임" },
  { id: "EMP-010", name: "신재원", department: "생산팀", position: "과장" },
];

let articles = [...INITIAL_ARTICLES];
let employees = [...INITIAL_EMPLOYEES];
let auditLogs: AuditLogEntry[] = [
  { id: "log-1", articleId: "A-2024-001", action: "confirm", detail: "최종 점수 4.0점 확정", userName: "김검수", timestamp: "2024-01-20T10:30:00" },
  { id: "log-2", articleId: "A-2024-005", action: "exclude_duplicate", detail: "A-2024-002와 중복으로 제외 처리", userName: "김검수", timestamp: "2024-01-20T11:15:00" },
];
let notifications: Notification[] = [
  { id: "n-1", title: "검수 대기", message: "907호 재확인 필요 기사 4건이 있습니다.", type: "warning", read: false, timestamp: new Date().toISOString(), articleId: "A-2024-002" },
  { id: "n-2", title: "중복 감지", message: "이민호 사원 관련 중복 의심 2건 — 비교 검수 필요", type: "warning", read: false, timestamp: new Date().toISOString(), articleId: "A-2024-004" },
  { id: "n-3", title: "908호 업로드 대기", message: "새 호수 PDF 업로드를 진행해 주세요.", type: "info", read: true, timestamp: new Date().toISOString() },
];

let uploads: UploadedFile[] = [
  { id: "u-1", name: "한가족신문_907호.pdf", size: 4312000, progress: 75, stage: "analyzing", edition: 907, pages: 8, found: 6 },
  { id: "u-2", name: "한가족신문_906호.pdf", size: 3890000, progress: 100, stage: "done", edition: 906, pages: 8, found: 10 },
];
const uploadTimers = new Map<string, ReturnType<typeof setInterval>>();

const delay = (ms = 400) => new Promise<void>(r => setTimeout(r, ms));

function addAudit(entry: Omit<AuditLogEntry, "id">) {
  auditLogs = [{ ...entry, id: `log-${Date.now()}` }, ...auditLogs].slice(0, 100);
}

function addNotification(n: Omit<Notification, "id">) {
  notifications = [{ ...n, id: `n-${Date.now()}` }, ...notifications].slice(0, 20);
}

function buildReviewContent(article: Article): ReviewContent {
  const position = employees.find(e => e.name === article.subject)?.position ?? "사원";
  const recognized = [
    { label: "작성자", value: article.author },
    { label: "실천자", value: article.subject },
    { label: "부서", value: article.department },
    { label: "직위", value: position },
  ];

  if (article.id === "A-2024-002") {
    const body =
      "지난 한 주 극심한 한파가 몰아쳤던 날, 영업팀 최동욱 대리님께서는 현장 배달을 나선 동료들을 위해 사비로 핫팩 30개를 구입해 나눠주셨습니다.";
    return {
      title: "따뜻한 마음이 빛난 순간",
      body,
      ocr: body,
      recognized,
      confidence: 62,
      flags: [
        "회사 지원 물품(핫팩) 관련 행동이 언급됨 — 개인 사비 여부 불분명",
        "실천 내용이 업무 범주에 해당할 가능성 있음",
      ],
    };
  }

  const basisText = article.basis ? `${article.basis} ` : "";
  const body = `${article.department} ${article.subject}님과 관련된 사랑기사입니다. ${basisText}${article.author}님이 작성하였으며, AI가 ${article.aiScore.toFixed(1)}점을 제안하였습니다.`;
  return {
    title: "나의 정말 소중한 사람들",
    body,
    ocr: `${body}\n\n작성자: ${article.author} / 실천자: ${article.subject}`,
    recognized,
    confidence: Math.min(95, Math.round(article.aiScore * 20)),
    flags: article.flagReason ? [article.flagReason] : ["특이사항 없음 — 평가단 최종 확인용"],
  };
}

function generateArticlesFromUpload(edition: number, count: number): Article[] {
  const names = ["송하늘", "윤지민", "조현석", "배수진", "노태호", "서예린", "홍길동"];
  const depts = ["생산팀", "영업팀", "기획팀", "품질팀", "물류팀"];
  const newArticles: Article[] = [];
  for (let i = 0; i < count; i++) {
    const id = `A-2024-${String(articles.length + i + 1).padStart(3, "0")}`;
    const aiScore = +(2.5 + Math.random() * 2.5).toFixed(1);
    const needsReview = aiScore < 3.5 || Math.random() > 0.6;
    newArticles.push({
      id,
      edition,
      author: names[i % names.length],
      subject: names[(i + 2) % names.length],
      department: depts[i % depts.length],
      aiScore,
      status: needsReview ? "재확인 필요" : "승인",
      finalScore: needsReview ? undefined : Math.round(aiScore),
      date: new Date().toISOString().slice(0, 10),
      basis: `${edition}호 AI 자동 추출 기사 — 업로드 파이프라인에서 생성됨`,
      flagReason: needsReview ? "AI 신뢰도 낮음 — 검수 필요" : undefined,
    });
  }
  return newArticles;
}

function startUploadSimulation(upload: UploadedFile) {
  let progress = 0;
  const edition = upload.edition ?? 908;
  const timer = setInterval(() => {
    progress += Math.random() * 18 + 5;
    const idx = uploads.findIndex(u => u.id === upload.id);
    if (idx === -1) { clearInterval(timer); uploadTimers.delete(upload.id); return; }

    if (progress >= 100) {
      clearInterval(timer);
      uploadTimers.delete(upload.id);
      const found = 5 + Math.floor(Math.random() * 4);
      uploads[idx] = { ...uploads[idx], progress: 100, stage: "done", pages: 8, found, edition };
      const newArticles = generateArticlesFromUpload(edition, found);
      articles = [...newArticles, ...articles];
      const edIdx = EDITIONS.findIndex(e => e.id === edition);
      if (edIdx >= 0) {
        EDITIONS[edIdx] = { ...EDITIONS[edIdx], articleCount: articles.filter(a => a.edition === edition).length, status: "검수 중" };
      }
      addAudit({ articleId: newArticles[0]?.id ?? "—", action: "upload", detail: `${edition}호 PDF 분석 완료 — 기사 ${found}건 추출`, userName: MOCK_USER.name, timestamp: new Date().toISOString() });
      addNotification({ title: "업로드 완료", message: `${edition}호에서 ${found}건의 기사가 추출되었습니다.`, type: "success", read: false, timestamp: new Date().toISOString() });
      return;
    }
    const stage: UploadedFile["stage"] = progress < 30 ? "uploading" : progress < 65 ? "extracting" : "analyzing";
    uploads[idx] = { ...uploads[idx], progress: Math.round(progress), stage };
  }, 400);
  uploadTimers.set(upload.id, timer);
}

function computeStats(edition?: number): DashboardStats {
  const list = edition != null ? articles.filter(a => a.edition === edition) : articles;
  const approved = list.filter(a => a.status === "승인");
  const withFinal = approved.filter(a => a.finalScore != null);
  const deptMap = new Map<string, { count: number; total: number }>();
  list.forEach(a => {
    const cur = deptMap.get(a.department) ?? { count: 0, total: 0 };
    deptMap.set(a.department, { count: cur.count + 1, total: cur.total + (a.finalScore ?? a.aiScore) });
  });

  const seen = new Set<string>();
  const duplicatePairs: DashboardStats["duplicatePairs"] = [];
  list.forEach(a => {
    if (a.relatedArticleIds?.length) {
      const key = [a.id, a.relatedArticleIds[0]].sort().join("|");
      if (!seen.has(key)) {
        seen.add(key);
        duplicatePairs.push({ ids: [a.id, a.relatedArticleIds[0]], subject: a.subject });
      }
    }
  });

  return {
    total: list.length,
    approved: approved.length,
    pending: list.filter(a => a.status === "재확인 필요").length,
    excluded: list.filter(a => a.status === "중복 제외").length,
    avgAiScore: list.length ? +(list.reduce((s, a) => s + a.aiScore, 0) / list.length).toFixed(1) : 0,
    avgFinalScore: withFinal.length ? +(withFinal.reduce((s, a) => s + (a.finalScore ?? 0), 0) / withFinal.length).toFixed(1) : 0,
    byDepartment: [...deptMap.entries()].map(([department, v]) => ({
      department, count: v.count, avgScore: +(v.total / v.count).toFixed(1),
    })),
    duplicatePairs,
  };
}

const PRESET_CHAT: ChatMessage[] = [
  { role: "user", text: "이번 주 점수 오류 의심 건 요약해 줘", timestamp: new Date(Date.now() - 120000) },
  {
    role: "ai",
    text: "907호 검수가 필요한 기사는 총 **4건**입니다.",
    table: {
      headers: ["기사 ID", "실천자", "플래그 사유"],
      rows: [
        ["A-2024-002", "최동욱", "회사 지원 물품(핫팩) 포함"],
        ["A-2024-004", "이민호", "중복 의심 — A-2024-007"],
        ["A-2024-007", "이민호", "중복 의심 — A-2024-004"],
        ["A-2024-010", "강동원", "사내 커플 관계 등록"],
      ],
    },
    links: [
      { label: "A-2024-002 검수", id: "A-2024-002" },
      { label: "A-2024-004 중복 비교", id: "A-2024-004" },
    ],
    timestamp: new Date(Date.now() - 115000),
  },
];

const AI_RESPONSES: Record<string, Omit<ChatMessage, "role" | "timestamp">> = {
  default: { text: "구체적인 사원명이나 기사 번호를 포함해 다시 질문해 주세요." },
  중복: { text: "907호 중복 의심 **2쌍(4건)**입니다. A-2024-004↔007(이민호), A-2024-002↔005(내용 중복). 검수 화면에서 **나란히 비교**할 수 있습니다.", links: [{ label: "A-2024-004 비교 검수", id: "A-2024-004" }] },
  이민호: { text: "이민호(생산팀) 3개월 이력입니다.", table: { headers: ["호수", "AI", "최종", "상태"], rows: [["905호", "4.2", "4.0", "승인"], ["906호", "3.8", "3.5", "승인"], ["907호", "2.5", "—", "재확인"]] } },
  미처리: { text: "907호 미처리 **4건**: A-2024-002, 004, 007, 010. 중복 2건, 커플 1건, 물품 1건.", links: [{ label: "검수 시작", id: "A-2024-002" }] },
  통계: { text: "907호 승인률 **60%**, 평균 AI 점수 **3.4**, 평균 최종 점수 **4.2**입니다. 리포트 페이지에서 부서별 상세를 확인하세요." },
};

export const mockStore = {
  async getCurrentUser(): Promise<User> {
    await delay(100);
    return { ...MOCK_USER };
  },

  async getEditions(): Promise<Edition[]> {
    await delay(200);
    return EDITIONS.map(e => ({
      ...e,
      articleCount: articles.filter(a => a.edition === e.id).length,
    }));
  },

  async getArticles(edition?: number): Promise<Article[]> {
    await delay(350);
    const list = edition != null ? articles.filter(a => a.edition === edition) : [...articles];
    return list;
  },

  async getArticle(id: string): Promise<Article> {
    await delay(200);
    const article = articles.find(a => a.id === id);
    if (!article) throw new Error("기사를 찾을 수 없습니다.");
    return { ...article };
  },

  async getReviewContent(id: string): Promise<ReviewContent> {
    await delay(300);
    const article = articles.find(a => a.id === id);
    if (!article) throw new Error("기사를 찾을 수 없습니다.");
    return buildReviewContent(article);
  },

  async confirmArticle(id: string, finalScore: number, isRereview = false): Promise<Article> {
    await delay(500);
    const idx = articles.findIndex(a => a.id === id);
    if (idx === -1) throw new Error("기사를 찾을 수 없습니다.");
    articles[idx] = { ...articles[idx], status: "승인", finalScore, assignee: MOCK_USER.name };
    addAudit({
      articleId: id,
      action: isRereview ? "re-review" : "confirm",
      detail: `최종 점수 ${finalScore.toFixed(1)}점 ${isRereview ? "수정" : "확정"}`,
      userName: MOCK_USER.name,
      timestamp: new Date().toISOString(),
    });
    return { ...articles[idx] };
  },

  async excludeDuplicate(keepId: string, excludeId: string): Promise<Article[]> {
    await delay(500);
    const keepIdx = articles.findIndex(a => a.id === keepId);
    const exIdx = articles.findIndex(a => a.id === excludeId);
    if (keepIdx === -1 || exIdx === -1) throw new Error("기사를 찾을 수 없습니다.");
    articles[exIdx] = { ...articles[exIdx], status: "중복 제외", flagReason: `${keepId} 중복 제외` };
    addAudit({ articleId: excludeId, action: "exclude_duplicate", detail: `${keepId} 유지, ${excludeId} 중복 제외`, userName: MOCK_USER.name, timestamp: new Date().toISOString() });
    return [articles[keepIdx], articles[exIdx]].map(a => ({ ...a }));
  },

  async getAuditLogs(articleId?: string): Promise<AuditLogEntry[]> {
    await delay(200);
    return articleId ? auditLogs.filter(l => l.articleId === articleId) : [...auditLogs];
  },

  async getStats(edition?: number): Promise<DashboardStats> {
    await delay(300);
    return computeStats(edition);
  },

  async getNotifications(): Promise<Notification[]> {
    await delay(150);
    return [...notifications];
  },

  async markNotificationRead(id: string): Promise<void> {
    await delay(100);
    notifications = notifications.map(n => n.id === id ? { ...n, read: true } : n);
  },

  async markAllNotificationsRead(): Promise<void> {
    await delay(100);
    notifications = notifications.map(n => ({ ...n, read: true }));
  },

  async getEmployees(): Promise<Employee[]> {
    await delay(300);
    return [...employees];
  },

  async updateEmployeeRelation(id: string, relation?: string, relationName?: string): Promise<Employee> {
    await delay(400);
    const idx = employees.findIndex(e => e.id === id);
    if (idx === -1) throw new Error("사원을 찾을 수 없습니다.");
    employees[idx] = { ...employees[idx], relation, relationName };
    addAudit({ articleId: "—", action: "relation_update", detail: `${employees[idx].name} 관계 등록: ${relation ?? "없음"}`, userName: MOCK_USER.name, timestamp: new Date().toISOString() });
    if (relation) {
      articles = articles.map(a => {
        if (a.subject === employees[idx].name || a.author === employees[idx].name) {
          return { ...a, status: "재확인 필요" as const, flagReason: `사내 ${relation} 관계 등록됨 — 친분 제외 검토` };
        }
        return a;
      });
      addNotification({ title: "관계 등록 반영", message: `${employees[idx].name} 관련 기사가 재검수 대기로 변경되었습니다.`, type: "warning", read: false, timestamp: new Date().toISOString() });
    }
    return { ...employees[idx] };
  },

  async getUploads(): Promise<UploadedFile[]> {
    await delay(250);
    return [...uploads];
  },

  async createUpload(name: string, size: number, edition = 908): Promise<UploadedFile> {
    await delay(150);
    const upload: UploadedFile = { id: `u-${Date.now()}`, name, size, progress: 0, stage: "uploading", edition };
    uploads = [upload, ...uploads];
    startUploadSimulation(upload);
    return { ...upload };
  },

  async deleteUpload(id: string): Promise<void> {
    await delay(200);
    const timer = uploadTimers.get(id);
    if (timer) { clearInterval(timer); uploadTimers.delete(id); }
    uploads = uploads.filter(u => u.id !== id);
  },

  async getPresetChat(): Promise<ChatMessage[]> {
    await delay(200);
    return PRESET_CHAT.map(m => ({ ...m, timestamp: new Date(m.timestamp) }));
  },

  async sendChat(message: string): Promise<ChatMessage> {
    await delay(900 + Math.random() * 600);
    const key = Object.keys(AI_RESPONSES).find(k => k !== "default" && message.includes(k));
    const raw = key ? AI_RESPONSES[key] : AI_RESPONSES.default;
    return { role: "ai", ...raw, timestamp: new Date() };
  },
};
