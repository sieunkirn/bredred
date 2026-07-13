import { Bell, ChevronDown, Search } from "lucide-react";
import { useState } from "react";
import type { Edition } from "../types";
import { notificationsApi } from "../api";
import { useApp } from "../context/AppContext";

export function TopBar({
  search,
  onSearchChange,
  showSearch = true,
  showEdition = true,
}: {
  search?: string;
  onSearchChange?: (v: string) => void;
  showSearch?: boolean;
  showEdition?: boolean;
}) {
  const { user, editions, selectedEdition, setSelectedEdition, notifications, refreshNotifications, navigate, unreadCount } = useApp();
  const [editionOpen, setEditionOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const currentEdition = editions.find(e => e.id === selectedEdition);

  const handleNotifClick = async (id: string, articleId?: string) => {
    await notificationsApi.markRead(id);
    await refreshNotifications();
    setNotifOpen(false);
    if (articleId) navigate("review", articleId);
  };

  return (
    <header className="sticky top-0 z-20 flex-shrink-0 border-b border-border bg-card/95 backdrop-blur-md px-4 sm:px-6 py-3 relative">
      <div className="flex items-center justify-between gap-4 w-full min-h-[40px]">
        {/* 왼쪽: 호수 선택 */}
        <div className="flex items-center flex-shrink-0 z-10">
          {showEdition ? (
            <div className="relative">
              <button
                onClick={() => setEditionOpen(o => !o)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-background text-sm font-semibold hover:border-brand/30 transition-colors"
              >
                <span className="text-brand">{currentEdition?.label ?? `${selectedEdition}호`}</span>
                <span className="text-xs text-muted-foreground hidden sm:inline">{currentEdition?.month}</span>
                <ChevronDown size={14} className={`text-muted-foreground transition-transform ${editionOpen ? "rotate-180" : ""}`} />
              </button>
              {editionOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setEditionOpen(false)} />
                  <div className="absolute left-0 mt-1.5 w-52 bg-card rounded-xl border border-border shadow-xl z-30 overflow-hidden">
                    {editions.map((ed: Edition) => (
                      <button
                        key={ed.id}
                        onClick={() => { setSelectedEdition(ed.id); setEditionOpen(false); }}
                        className={`w-full text-left px-3.5 py-2.5 text-sm hover:bg-muted transition-colors flex items-center justify-between ${selectedEdition === ed.id ? "bg-accent text-brand font-medium" : ""}`}
                      >
                        <span>{ed.label}</span>
                        <span className="text-[10px] text-muted-foreground">{ed.status}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="w-0" aria-hidden />
          )}
        </div>

        {/* 오른쪽 고정: 알림 · 사용자 */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0 z-10">
          <div className="relative">
            <button
              onClick={() => setNotifOpen(o => !o)}
              className="relative p-2.5 rounded-xl border border-border hover:bg-muted transition-colors"
              aria-label="알림"
            >
              <Bell size={18} className="text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-80 max-w-[calc(100vw-2rem)] bg-card rounded-xl border border-border shadow-xl z-30 overflow-hidden">
                  <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                    <span className="text-sm font-semibold">알림</span>
                    <button
                      className="text-xs text-brand hover:underline"
                      onClick={async () => {
                        await notificationsApi.markAllRead();
                        await refreshNotifications();
                      }}
                    >
                      모두 읽음
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-8">알림이 없습니다</p>
                    ) : notifications.map(n => (
                      <button
                        key={n.id}
                        onClick={() => handleNotifClick(n.id, n.articleId)}
                        className={`w-full text-left px-4 py-3 border-b border-border/50 hover:bg-muted/50 transition-colors ${!n.read ? "bg-accent/30" : ""}`}
                      >
                        <div className="flex items-center gap-2">
                          {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-brand flex-shrink-0" />}
                          <span className="text-xs font-semibold text-foreground">{n.title}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{n.message}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-2 sm:gap-2.5 pl-2 sm:pl-2.5 border-l border-border">
              <div className="w-8 h-8 rounded-xl bg-brand text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                {user.name.slice(0, 1)}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold text-foreground leading-tight">{user.name}</div>
                <div className="text-[10px] text-muted-foreground leading-tight">{user.department} · {user.role === "reviewer" ? "검수자" : user.role}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 가운데 고정: 검색 */}
      {showSearch && onSearchChange && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl px-6 sm:px-10 lg:px-16 pointer-events-none hidden sm:block">
          <div className="relative pointer-events-auto">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              value={search ?? ""}
              onChange={e => onSearchChange(e.target.value)}
              placeholder="기사 ID, 작성자, 실천자 검색..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm shadow-sm focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
            />
          </div>
        </div>
      )}
    </header>
  );
}
