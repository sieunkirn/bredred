import { useCallback, useEffect, useMemo, useState } from "react";
import type { Article, Employee, Notification, Page, User, Edition } from "./types";
import {
  articlesApi, authApi, editionsApi, employeesApi, notificationsApi,
} from "./api";
import { AppContext } from "./context/AppContext";
import { useHashRoute } from "./hooks/useHashRoute";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { ChatbotWidget } from "./components/ChatbotWidget";
import { DashboardPage } from "./pages/DashboardPage";
import { UploadPage } from "./pages/UploadPage";
import { ReviewPage } from "./pages/ReviewPage";
import { EmployeePage } from "./pages/EmployeePage";
import { ReportsPage } from "./pages/ReportsPage";
import { LoadingState } from "./components/ui/Feedback";

export default function App() {
  const { route, navigate } = useHashRoute();
  const [articles, setArticles] = useState<Article[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedEdition, setSelectedEdition] = useState(907);
  const [selectedId, setSelectedId] = useState<string | null>(route.articleId);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");

  const page = route.page;

  useEffect(() => {
    setSelectedId(route.articleId);
  }, [route.articleId]);

  const loadCoreData = useCallback(async () => {
    setLoadError(null);
    try {
      const [articleList, employeeList, editionList, userData, notifList] = await Promise.all([
        articlesApi.list(),
        employeesApi.list(),
        editionsApi.list(),
        authApi.me(),
        notificationsApi.list(),
      ]);
      setArticles(articleList);
      setEmployees(employeeList);
      setEditions(editionList);
      setUser(userData);
      setNotifications(notifList);
    } catch {
      setLoadError("초기 데이터를 불러오지 못했습니다.");
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => { loadCoreData(); }, [loadCoreData]);

  const refreshArticles = useCallback(async () => {
    const [list, edList, notifs] = await Promise.all([
      articlesApi.list(),
      editionsApi.list(),
      notificationsApi.list(),
    ]);
    setArticles(list);
    setEditions(edList);
    setNotifications(notifs);
  }, []);

  const refreshNotifications = useCallback(async () => {
    setNotifications(await notificationsApi.list());
  }, []);

  const goPage = useCallback((p: Page) => {
    navigate(p, p === "review" ? selectedId : null);
    setSidebarOpen(false);
  }, [navigate, selectedId]);

  const openReview = useCallback((id: string) => {
    setSelectedId(id);
    navigate("review", id);
    setSidebarOpen(false);
  }, [navigate]);

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);
  const pendingCount = useMemo(
    () => articles.filter(a => a.edition === selectedEdition && a.status === "재확인 필요").length,
    [articles, selectedEdition],
  );

  const contextValue = useMemo(() => ({
    user, editions, selectedEdition, setSelectedEdition,
    articles, setArticles, notifications,
    refreshArticles, refreshNotifications,
    navigate, openReview, unreadCount,
  }), [user, editions, selectedEdition, articles, notifications, refreshArticles, refreshNotifications, navigate, openReview, unreadCount]);

  if (initialLoading) {
    return (
      <div className="flex h-screen bg-background items-center justify-center">
        <LoadingState message="사랑기사 평가 시스템을 준비하는 중..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex h-screen bg-background items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <p className="text-sm text-red-700 mb-4">{loadError}</p>
          <button onClick={() => { setInitialLoading(true); loadCoreData(); }} className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-hover">
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={contextValue}>
      <div className="flex h-screen bg-background font-['Noto_Sans_KR',sans-serif] overflow-hidden">
        <Sidebar page={page} setPage={goPage} open={sidebarOpen} onClose={() => setSidebarOpen(false)} pendingCount={pendingCount} />
        {sidebarOpen && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} aria-hidden />}

        <main className="flex-1 flex flex-col overflow-hidden relative min-w-0">
          <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-border bg-card flex-shrink-0">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-muted" aria-label="메뉴">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <span className="text-sm font-semibold">성심당 사랑기사 평가</span>
          </div>

          <TopBar
            search={globalSearch}
            onSearchChange={setGlobalSearch}
            showSearch
            showEdition
          />

          {page === "dashboard" && (
            <DashboardPage search={globalSearch} onOpen={openReview} setPage={goPage} />
          )}
          {page === "upload" && <UploadPage edition={selectedEdition} onArticlesUpdated={refreshArticles} />}
          {page === "review" && (
            <ReviewPage
              selectedId={selectedId}
              setSelectedId={(id) => { setSelectedId(id); navigate("review", id); }}
              onBackToList={() => navigate("review", null)}
            />
          )}
          {page === "employees" && <EmployeePage employees={employees} setEmployees={setEmployees} />}
          {page === "reports" && <ReportsPage />}
          <ChatbotWidget onOpenReview={openReview} />
        </main>
      </div>
    </AppContext.Provider>
  );
}
