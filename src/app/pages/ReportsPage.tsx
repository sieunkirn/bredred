import { useEffect, useState } from "react";
import { BarChart3, Copy, TrendingUp } from "lucide-react";
import { statsApi } from "../api";
import { useApp } from "../context/AppContext";
import { PageHeader, StatCard } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { LoadingState, ErrorBanner } from "../components/ui/Feedback";
import { Button } from "../components/ui/Button";
import type { DashboardStats } from "../types";

export function ReportsPage() {
  const { selectedEdition, openReview, editions } = useApp();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const editionLabel = editions.find(e => e.id === selectedEdition)?.label ?? `${selectedEdition}호`;

  useEffect(() => {
    setLoading(true);
    setError(null);
    statsApi.get(selectedEdition)
      .then(setStats)
      .catch(() => setError("통계를 불러오지 못했습니다."))
      .finally(() => setLoading(false));
  }, [selectedEdition]);

  if (loading) return <LoadingState message="리포트를 생성하는 중..." />;
  if (error || !stats) {
    return (
      <div className="page-container">
        <ErrorBanner message={error ?? "데이터 없음"} onRetry={() => statsApi.get(selectedEdition).then(setStats)} />
      </div>
    );
  }

  const approvalRate = stats.total ? Math.round((stats.approved / stats.total) * 100) : 0;
  const maxDept = Math.max(...stats.byDepartment.map(d => d.count), 1);

  return (
    <div className="flex-1 overflow-auto">
      <div className="page-container">
        <PageHeader
          title="리포트 · 통계"
          description={`${editionLabel} AI 분류 및 검수 결과 분석`}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          <StatCard label="승인률" value={`${approvalRate}%`} sub={`${stats.approved}/${stats.total}건 승인`} tone="success" icon={TrendingUp} />
          <StatCard label="평균 AI 점수" value={stats.avgAiScore} sub="AI 제안 점수 평균" icon={BarChart3} />
          <StatCard label="평균 최종 점수" value={stats.avgFinalScore || "—"} sub="확정된 기사 기준" icon={BarChart3} />
          <StatCard label="중복 의심" value={stats.duplicatePairs.length} sub="비교 검수 필요 쌍" tone="warning" icon={Copy} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card padding="md">
            <h3 className="text-sm font-semibold mb-4">부서별 기사 수</h3>
            <div className="space-y-3">
              {stats.byDepartment.map(d => (
                <div key={d.department}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium">{d.department}</span>
                    <span className="text-muted-foreground font-mono">{d.count}건 · 평균 {d.avgScore}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-brand rounded-full transition-all" style={{ width: `${(d.count / maxDept) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="md">
            <h3 className="text-sm font-semibold mb-4">처리 현황 분포</h3>
            <div className="space-y-4">
              {[
                { label: "승인", value: stats.approved, color: "bg-emerald-500", pct: stats.total ? (stats.approved / stats.total) * 100 : 0 },
                { label: "재확인 필요", value: stats.pending, color: "bg-amber-500", pct: stats.total ? (stats.pending / stats.total) * 100 : 0 },
                { label: "중복 제외", value: stats.excluded, color: "bg-slate-400", pct: stats.total ? (stats.excluded / stats.total) * 100 : 0 },
              ].map(row => (
                <div key={row.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{row.label}</span>
                    <span className="font-mono text-muted-foreground">{row.value}건 ({row.pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {stats.duplicatePairs.length > 0 && (
          <Card padding="md">
            <h3 className="text-sm font-semibold mb-3">중복 의심 쌍</h3>
            <div className="space-y-2">
              {stats.duplicatePairs.map(pair => (
                <div key={pair.ids.join("-")} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-border bg-muted/20">
                  <div className="text-sm">
                    <span className="font-mono text-xs text-muted-foreground">{pair.ids.join(" ↔ ")}</span>
                    <span className="ml-2 text-foreground">실천자: {pair.subject}</span>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => openReview(pair.ids[0])}>
                    비교 검수
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
