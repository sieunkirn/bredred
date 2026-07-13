import type { Article, AuditLogEntry, DashboardStats, Edition, Notification, ReviewContent, User } from "../types";
import type { ConfirmArticlePayload, ExcludeDuplicatePayload } from "./types";
import { api, apiCall } from "./client";
import { mockStore } from "./mockStore";

export const articlesApi = {
  list: (edition?: number) =>
    apiCall(
      () => mockStore.getArticles(edition),
      () => api.get<Article[]>(edition != null ? `/api/articles?edition=${edition}` : "/api/articles"),
    ),

  get: (id: string) =>
    apiCall(
      () => mockStore.getArticle(id),
      () => api.get<Article>(`/api/articles/${id}`),
    ),

  getReview: (id: string) =>
    apiCall(
      () => mockStore.getReviewContent(id),
      () => api.get<ReviewContent>(`/api/articles/${id}/review`),
    ),

  confirm: (id: string, payload: ConfirmArticlePayload) =>
    apiCall(
      () => mockStore.confirmArticle(id, payload.finalScore, payload.isRereview),
      () => api.patch<Article>(`/api/articles/${id}`, payload),
    ),

  excludeDuplicate: (payload: ExcludeDuplicatePayload) =>
    apiCall(
      () => mockStore.excludeDuplicate(payload.keepId, payload.excludeId),
      () => api.post<Article[]>("/api/articles/exclude-duplicate", payload),
    ),

  getAuditLogs: (articleId?: string) =>
    apiCall(
      () => mockStore.getAuditLogs(articleId),
      () => api.get<AuditLogEntry[]>(articleId ? `/api/audit?articleId=${articleId}` : "/api/audit"),
    ),
};

export const editionsApi = {
  list: () =>
    apiCall(
      () => mockStore.getEditions(),
      () => api.get<Edition[]>("/api/editions"),
    ),
};

export const statsApi = {
  get: (edition?: number) =>
    apiCall(
      () => mockStore.getStats(edition),
      () => api.get<DashboardStats>(edition != null ? `/api/stats?edition=${edition}` : "/api/stats"),
    ),
};

export const authApi = {
  me: () =>
    apiCall(
      () => mockStore.getCurrentUser(),
      () => api.get<User>("/api/auth/me"),
    ),
};

export const notificationsApi = {
  list: () =>
    apiCall(
      () => mockStore.getNotifications(),
      () => api.get<Notification[]>("/api/notifications"),
    ),

  markRead: (id: string) =>
    apiCall(
      () => mockStore.markNotificationRead(id),
      () => api.patch<void>(`/api/notifications/${id}/read`),
    ),

  markAllRead: () =>
    apiCall(
      () => mockStore.markAllNotificationsRead(),
      () => api.patch<void>("/api/notifications/read-all"),
    ),
};
