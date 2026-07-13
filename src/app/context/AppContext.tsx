import { createContext, useContext } from "react";
import type { Article, Edition, Notification, Page, User } from "../types";

export interface AppContextValue {
  user: User | null;
  editions: Edition[];
  selectedEdition: number;
  setSelectedEdition: (id: number) => void;
  articles: Article[];
  setArticles: React.Dispatch<React.SetStateAction<Article[]>>;
  notifications: Notification[];
  refreshArticles: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  navigate: (page: Page, articleId?: string | null) => void;
  openReview: (id: string) => void;
  unreadCount: number;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
