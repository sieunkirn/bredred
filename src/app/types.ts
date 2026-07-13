// ─── 공용 타입 정의 ───────────────────────────────────────────────────────────

export type Status = "승인" | "재확인 필요" | "중복 제외";
export type Page = "dashboard" | "upload" | "review" | "employees" | "reports";
export type UserRole = "admin" | "reviewer" | "viewer";

export interface User {
  id: string;
  name: string;
  role: UserRole;
  department: string;
}

export interface Edition {
  id: number;
  label: string;
  month: string;
  status: "검수 중" | "완료" | "업로드 대기";
  articleCount: number;
}

export interface Article {
  id: string;
  edition: number;
  author: string;
  subject: string;
  department: string;
  aiScore: number;
  finalScore?: number;
  status: Status;
  date: string;
  flagReason?: string;
  basis?: string;
  relatedArticleIds?: string[];
  assignee?: string;
}

export interface Employee {
  id: string;
  name: string;
  department: string;
  position: string;
  relation?: string;
  relationName?: string;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  progress: number;
  stage: "uploading" | "extracting" | "analyzing" | "done";
  edition?: number;
  pages?: number;
  found?: number;
}

export interface ChatMessage {
  role: "user" | "ai";
  text: string;
  table?: { headers: string[]; rows: string[][] };
  links?: { label: string; id: string }[];
  timestamp: Date;
}

export interface ReviewContent {
  title: string;
  body: string;
  ocr: string;
  recognized: { label: string; value: string }[];
  confidence: number;
  flags: string[];
}

export interface AuditLogEntry {
  id: string;
  articleId: string;
  action: "confirm" | "re-review" | "exclude_duplicate" | "upload" | "relation_update";
  detail: string;
  userName: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success";
  read: boolean;
  timestamp: string;
  articleId?: string;
}

export interface DashboardStats {
  total: number;
  approved: number;
  pending: number;
  excluded: number;
  avgAiScore: number;
  avgFinalScore: number;
  byDepartment: { department: string; count: number; avgScore: number }[];
  duplicatePairs: { ids: string[]; subject: string }[];
}

export interface ArticleFilters {
  edition?: number;
  status?: Status | "전체";
  department?: string;
  search?: string;
}
