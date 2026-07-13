import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, ArrowLeft, ArrowRight, Building2, CheckCircle2, ChevronRight,
  History, Inbox, Keyboard, Pencil, RotateCcw, ThumbsUp, ZoomIn, ZoomOut, Loader2,
} from "lucide-react";
import type { AuditLogEntry, Status } from "../types";
import { articlesApi } from "../api";
import { useApp } from "../context/AppContext";
import { enrichReviewContent, type EnrichedReviewContent } from "../lib/reviewContent";
import { filterArticles, getDuplicatePartner, sortReviewQueue } from "../lib/articleFilters";
import { modeScore } from "../utils";
import { ScoreDots, StatusTag } from "../components/common";
import { DuplicateComparePanel } from "../components/DuplicateComparePanel";
import { AuditTimeline } from "../components/AuditTimeline";
import { PageHeader } from "../components/ui/PageHeader";
import { Tabs, DataTable, TH_CLS } from "../components/ui/DataTable";
import { EmptyState, ErrorBanner, LoadingState } from "../components/ui/Feedback";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";

type TabId = Status | "전체";
const TABS: Status[] = ["재확인 필요", "승인", "중복 제외"];

export function ReviewPage({
  selectedId, setSelectedId, onBackToList,
}: {
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  onBackToList: () => void;
}) {
  const { articles, setArticles, selectedEdition } = useApp();
  const editionArticles = useMemo(
    () => articles.filter(a => a.edition === selectedEdition),
    [articles, selectedEdition],
  );
  const article = selectedId ? editionArticles.find(a => a.id === selectedId) ?? articles.find(a => a.id === selectedId) ?? null : null;

  if (article) {
    return (
      <ReviewDetail
        key={article.id}
        article={article}
        queue={sortReviewQueue(editionArticles.filter(a => a.status === "재확인 필요" || a.id === article.id))}
        allInEdition={editionArticles}
        setArticles={setArticles}
        onBack={onBackToList}
        onNavigate={setSelectedId}
      />
    );
  }
  return <ReviewList articles={editionArticles} onOpen={setSelectedId} />;
}

function ReviewList({ articles, onOpen }: { articles: import("../types").Article[]; onOpen: (id: string) => void }) {
  const [tab, setTab] = useState<TabId>("재확인 필요");
  const list = tab === "전체" ? sortReviewQueue(articles) : sortReviewQueue(articles.filter(a => a.status === tab));
  const needsCount = articles.filter(a => a.status === "재확인 필요").length;
  const tabs = [...TABS.map(t => ({ id: t as TabId, label: t, count: articles.filter(a => a.status === t).length })), { id: "전체" as TabId, label: "전체", count: articles.length }];

  return (
    <div className="flex-1 overflow-auto">
      <div className="page-container max-w-5xl">
        <PageHeader title="기사 검수" description={`재확인 필요 ${needsCount}건 · 우선순위 순 정렬`} />
        <div className="mb-5"><Tabs tabs={tabs} active={tab} onChange={setTab} /></div>
        {list.length === 0 ? (
          <Card padding="none"><EmptyState icon={Inbox} title="해당 상태의 기사가 없습니다" /></Card>
        ) : (
          <DataTable>
            <thead><tr className="border-b bg-muted/30">
              {["ID", "실천자", "부서", "AI", "상태", ""].map(h => <th key={h || "x"} className={TH_CLS}>{h}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-border">
              {list.map((a, idx) => (
                <tr key={a.id} onClick={() => onOpen(a.id)} className={`cursor-pointer hover:bg-accent/40 ${idx % 2 ? "bg-muted/10" : ""}`}>
                  <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">{a.id}</td>
                  <td className="px-4 py-3.5 font-medium">{a.subject}</td>
                  <td className="px-4 py-3.5"><span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Building2 size={11} />{a.department}</span></td>
                  <td className="px-4 py-3.5"><ScoreDots score={a.aiScore} /></td>
                  <td className="px-4 py-3.5"><StatusTag status={a.status} /></td>
                  <td className="px-4 py-3.5"><span className="flex justify-end items-center gap-1 text-xs font-medium text-brand">검수<ChevronRight size={13} /></span></td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </div>
    </div>
  );
}

function ReviewDetail({
  article, queue, allInEdition, setArticles, onBack, onNavigate,
}: {
  article: import("../types").Article;
  queue: import("../types").Article[];
  allInEdition: import("../types").Article[];
  setArticles: React.Dispatch<React.SetStateAction<import("../types").Article[]>>;
  onBack: () => void;
  onNavigate: (id: string | null) => void;
}) {
  const [content, setContent] = useState<EnrichedReviewContent | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [contentLoading, setContentLoading] = useState(true);
  const [contentError, setContentError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(120);
  const [votes, setVotes] = useState<number[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [dupLoading, setDupLoading] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const partnerId = getDuplicatePartner(article);
  const partner = partnerId ? allInEdition.find(a => a.id === partnerId) ?? null : null;
  const alreadyConfirmed = article.status === "승인" && article.finalScore != null;
  const [editing, setEditing] = useState(!alreadyConfirmed);
  const [confirmedScore, setConfirmedScore] = useState<number | null>(alreadyConfirmed ? article.finalScore! : null);

  const queueIdx = queue.findIndex(a => a.id === article.id);
  const prevId = queueIdx > 0 ? queue[queueIdx - 1].id : null;
  const nextId = queueIdx >= 0 && queueIdx < queue.length - 1 ? queue[queueIdx + 1].id : null;

  const loadContent = useCallback(async () => {
    setContentLoading(true);
    setContentError(null);
    try {
      const [raw, logs] = await Promise.all([
        articlesApi.getReview(article.id),
        articlesApi.getAuditLogs(article.id),
      ]);
      setContent(enrichReviewContent(raw));
      setAuditLogs(logs);
    } catch {
      setContentError("검수 데이터를 불러오지 못했습니다.");
    } finally {
      setContentLoading(false);
    }
  }, [article.id]);

  useEffect(() => { loadContent(); }, [loadContent]);

  const voteCount = [1, 2, 3, 4, 5].map(s => votes.filter(v => v === s).length);
  const avg = votes.length ? (votes.reduce((a, b) => a + b, 0) / votes.length).toFixed(1) : null;
  const finalMode = modeScore(votes);

  const confirm = useCallback(async () => {
    if (votes.length === 0 || !editing) return;
    setConfirming(true);
    setConfirmError(null);
    try {
      const updated = await articlesApi.confirm(article.id, { finalScore: finalMode, votes, isRereview: confirmedScore != null });
      setArticles(prev => prev.map(a => (a.id === article.id ? updated : a)));
      setConfirmedScore(finalMode);
      setEditing(false);
      const logs = await articlesApi.getAuditLogs(article.id);
      setAuditLogs(logs);
    } catch {
      setConfirmError("점수 확정에 실패했습니다.");
    } finally {
      setConfirming(false);
    }
  }, [votes, editing, article.id, finalMode, confirmedScore, setArticles]);

  const handleExcludeDuplicate = useCallback(async (keepId: string, excludeId: string) => {
    setDupLoading(true);
    try {
      const [kept, excluded] = await articlesApi.excludeDuplicate({ keepId, excludeId });
      setArticles(prev => prev.map(a => {
        if (a.id === kept.id) return kept;
        if (a.id === excluded.id) return excluded;
        return a;
      }));
      if (article.id === excludeId) onNavigate(keepId);
      const logs = await articlesApi.getAuditLogs(article.id);
      setAuditLogs(logs);
    } finally {
      setDupLoading(false);
    }
  }, [article.id, setArticles, onNavigate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key >= "1" && e.key <= "5" && editing) { setVotes(v => [...v, +e.key]); return; }
      if (e.key === "Enter" && editing && votes.length) { e.preventDefault(); confirm(); return; }
      if (e.key === "n" && nextId) onNavigate(nextId);
      if (e.key === "p" && prevId) onNavigate(prevId);
      if (e.key === "?") setShowShortcuts(s => !s);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing, votes.length, confirm, nextId, prevId, onNavigate]);

  if (contentLoading) return <div className="flex-1 flex items-center justify-center"><LoadingState message="검수 데이터 로딩..." /></div>;
  if (contentError || !content) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-4">
        <ErrorBanner message={contentError ?? "오류"} onRetry={loadContent} />
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onBack}>목록</Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-4 sm:px-6 py-3 border-b bg-card flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <button onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={15} />목록</button>
          <span className="text-sm font-semibold">{article.id}</span>
          <StatusTag status={article.status} size="md" />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowShortcuts(s => !s)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground" title="단축키"><Keyboard size={15} /></button>
          {prevId && <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => onNavigate(prevId)}>이전</Button>}
          {nextId && <Button variant="ghost" size="sm" onClick={() => onNavigate(nextId)}>다음<ArrowRight size={14} className="ml-1" /></Button>}
        </div>
      </div>

      {showShortcuts && (
        <div className="px-4 py-2 bg-muted/50 border-b text-[11px] text-muted-foreground flex flex-wrap gap-4">
          <span><kbd className="px-1 bg-card rounded border">1-5</kbd> 투표</span>
          <span><kbd className="px-1 bg-card rounded border">Enter</kbd> 확정</span>
          <span><kbd className="px-1 bg-card rounded border">N</kbd> 다음</span>
          <span><kbd className="px-1 bg-card rounded border">P</kbd> 이전</span>
        </div>
      )}

      {article.flagReason && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-200/80 text-xs text-amber-800 flex items-center gap-2">
          <AlertTriangle size={14} />{article.flagReason}
        </div>
      )}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] overflow-hidden">
        <div className="flex flex-col border-b lg:border-b-0 lg:border-r overflow-hidden min-h-[240px]">
          <div className="px-4 py-2.5 border-b bg-muted/30 flex justify-between items-center">
            <span className="text-xs font-semibold text-muted-foreground uppercase">원본 · 성심당 사보</span>
            <div className="flex gap-1">
              <button onClick={() => setZoom(z => Math.max(70, z - 10))} className="p-1.5 rounded-lg hover:bg-muted"><ZoomOut size={13} /></button>
              <span className="text-xs font-mono w-10 text-center pt-1.5">{zoom}%</span>
              <button onClick={() => setZoom(z => Math.min(220, z + 10))} className="p-1.5 rounded-lg hover:bg-muted"><ZoomIn size={13} /></button>
              <button onClick={() => setZoom(120)} className="p-1.5 rounded-lg hover:bg-muted"><RotateCcw size={13} /></button>
            </div>
          </div>
          <div className="flex-1 overflow-auto bg-[#E8E0D8] flex justify-center p-4">
            <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center", transition: "transform 0.2s" }}>
              <div className="w-[min(440px,88vw)] bg-[#FDFBF8] border border-[#D4C8BC] rounded-lg shadow-lg overflow-hidden">
                <div className="bg-[#2C1A0E] text-[#F7EEE8] text-center py-3 text-sm font-semibold tracking-[0.35em]">성 심 당 사 보</div>
                <div className="p-5 space-y-2">
                  <div className="text-xs text-center text-[#8A7060]">{article.edition}호 · 사랑기사란</div>
                  <div className="border-t border-[#DDD0C8] pt-3">
                    <div className="text-base font-bold mb-2">{content.title}</div>
                    <div className="text-[13px] leading-[1.85] text-[#3C2A1E]">{content.body}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t max-h-32 overflow-auto px-4 py-3 text-xs font-mono bg-card whitespace-pre-line">{content.ocr}</div>
        </div>

        <div className="flex-1 overflow-auto px-4 py-4 space-y-4">
          {partner && (
            <DuplicateComparePanel
              current={article}
              partner={partner}
              loading={dupLoading}
              onKeepCurrent={() => partner && handleExcludeDuplicate(article.id, partner.id)}
              onKeepPartner={() => partner && handleExcludeDuplicate(partner.id, article.id)}
              onExcludePartner={() => partner && handleExcludeDuplicate(article.id, partner.id)}
            />
          )}

          {confirmedScore != null && (
            <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-4">
              <div className="flex justify-between items-start gap-3">
                <div>
                  <div className="text-xs font-semibold text-emerald-700 mb-1 flex items-center gap-1"><CheckCircle2 size={12} />확정 점수</div>
                  <ScoreDots score={confirmedScore} size="md" />
                </div>
                {!editing && (
                  <Button variant="secondary" size="sm" icon={History} onClick={() => { setEditing(true); setVotes([]); }} className="border-emerald-300 text-emerald-700">
                    재검수
                  </Button>
                )}
              </div>
              {editing && <p className="text-xs text-emerald-700 mt-2 flex items-center gap-1"><Pencil size={11} />재검수 모드</p>}
            </div>
          )}

          <Card padding="md">
            <div className="text-xs font-semibold text-muted-foreground uppercase mb-3">인식 정보</div>
            {content.recognized.map(row => (
              <div key={row.label} className="flex justify-between text-sm py-1.5">
                <span className="flex items-center gap-1.5 text-muted-foreground">{row.icon}{row.label}</span>
                <span className="font-medium">{row.value}</span>
              </div>
            ))}
          </Card>

          <Card padding="md">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase">AI 제안</span>
              <span className="text-xs text-muted-foreground">신뢰도 {content.confidence}%</span>
            </div>
            <ScoreDots score={article.aiScore} size="md" />
            <div className="mt-2 h-1.5 bg-muted rounded-full"><div className="h-full bg-brand rounded-full" style={{ width: `${content.confidence}%` }} /></div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-muted-foreground uppercase mb-3 flex items-center gap-1"><ThumbsUp size={12} />다수결 투표</div>
            <div className="flex gap-2 mb-3">
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => editing && setVotes(v => [...v, s])} disabled={!editing}
                  className={`flex-1 py-3 rounded-xl border text-sm font-semibold ${!editing ? "opacity-50" : "hover:border-brand hover:bg-accent active:scale-95"}`}>{s}</button>
              ))}
            </div>
            {votes.length > 0 && (
              <p className="text-xs text-muted-foreground mb-3">{votes.length}표 · 평균 {avg} · 다수결 <strong className="text-brand">{finalMode}</strong></p>
            )}
            {confirmError && <p className="text-xs text-red-600 mb-2">{confirmError}</p>}
            <div className="flex gap-2">
              <Button className="flex-1" onClick={confirm} disabled={!votes.length || !editing || confirming} loading={confirming} icon={confirming ? Loader2 : undefined}>
                {confirming ? "확정 중..." : confirmedScore != null && editing ? "수정 확정" : "점수 확정"}
              </Button>
              <Button variant="ghost" onClick={() => setVotes([])} disabled={!editing}>초기화</Button>
            </div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-muted-foreground uppercase mb-3">검수 이력</div>
            <AuditTimeline logs={auditLogs} compact />
          </Card>
        </div>
      </div>
    </div>
  );
}
