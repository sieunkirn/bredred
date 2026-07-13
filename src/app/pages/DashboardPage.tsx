import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle, Building2, ChevronDown, Download, Eye, FilePlus2,
  Filter, Pencil, Star, CheckCircle2, Clock, Ban, Activity,
} from "lucide-react";
import type { Page, Status } from "../types";
import { useApp } from "../context/AppContext";
import { filterArticles, countByStatus, getDepartments } from "../lib/articleFilters";
import { exportArticlesToExcel } from "../utils";
import { articlesApi } from "../api";
import { ScoreDots, StatusTag } from "../components/common";
import { AuditTimeline } from "../components/AuditTimeline";
import { PageHeader, StatCard } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable, TH_CLS, SearchInput } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/Feedback";
import type { AuditLogEntry } from "../types";

const STATUSES = ["전체", "승인", "재확인 필요", "중복 제외"] as const;

export function DashboardPage({
  search,
  onOpen,
  setPage,
}: {
  search: string;
  onOpen: (id: string) => void;
  setPage: (p: Page) => void;
}) {
  const { articles, selectedEdition, editions } = useApp();
  const [filterStatus, setFilterStatus] = useState<string>("전체");
  const [department, setDepartment] = useState("전체");
  const [localSearch, setLocalSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [recentLogs, setRecentLogs] = useState<AuditLogEntry[]>([]);

  const editionArticles = useMemo(
    () => articles.filter(a => a.edition === selectedEdition),
    [articles, selectedEdition],
  );

  const filtered = useMemo(
    () => filterArticles(editionArticles, {
      status: filterStatus as Status | "전체",
      department,
      search: search || localSearch,
    }),
    [editionArticles, filterStatus, department, search, localSearch],
  );

  const departments = useMemo(() => getDepartments(editionArticles), [editionArticles]);
  const pending = countByStatus(editionArticles, "재확인 필요");
  const editionLabel = editions.find(e => e.id === selectedEdition)?.label ?? `${selectedEdition}호`;

  useEffect(() => {
    articlesApi.getAuditLogs().then(logs => setRecentLogs(logs.slice(0, 5)));
  }, [articles]);

  return (
    <div className="flex-1 overflow-auto">
      <div className="page-container">
        <PageHeader
          title="메인 대시보드"
          description={`AI 분류 결과 검수 현황 — ${editionLabel}`}
        />

        <Card padding="md" hover onClick={() => setPage("upload")} className="mb-6 border-dashed border-brand/25 bg-accent/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center">
                <FilePlus2 size={18} className="text-brand" />
              </div>
              <div>
                <div className="text-sm font-semibold text-brand">새 신문 파일 업로드</div>
                <div className="text-xs text-muted-foreground mt-0.5">PDF 업로드 시 AI가 자동으로 기사를 추출합니다</div>
              </div>
            </div>
            <span className="text-xs text-brand font-medium">파일 업로드 →</span>
          </div>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <StatCard label="전체 기사" value={editionArticles.length} sub={`${editionLabel} 제출`} icon={FilePlus2} />
          <StatCard label="처리 완료" value={countByStatus(editionArticles, "승인")} sub="승인 처리" tone="success" icon={CheckCircle2} />
          <StatCard label="재확인 필요" value={pending} sub="검수 대기" tone="warning" icon={Clock} />
          <StatCard label="중복 제외" value={countByStatus(editionArticles, "중복 제외")} sub="중복 감지" tone="muted" icon={Ban} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card padding="md" className="lg:col-span-2">
            {pending > 0 && (
              <div className="mb-4 flex items-start gap-2.5 p-3 rounded-xl border border-amber-200/80 bg-amber-50/80 text-amber-800">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">
                  <span className="font-semibold">{pending}건</span> 검수 대기 — 사이드바 <strong>기사 검수</strong>에서 처리하세요.
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Filter size={14} /><span>{filtered.length}건</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SearchInput value={localSearch} onChange={setLocalSearch} placeholder="세부 검색..." className="w-40" />
                <select
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-border bg-card text-xs focus:outline-none focus:border-brand"
                >
                  <option value="전체">전체 부서</option>
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <Button variant="success" size="sm" icon={Download} onClick={() => exportArticlesToExcel(filtered, filterStatus, editionLabel)}>
                  엑셀
                </Button>
                <div className="relative">
                  <button onClick={() => setDropdownOpen(o => !o)} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-card text-sm font-medium hover:border-brand/40">
                    <span>{filterStatus}</span><ChevronDown size={14} className={dropdownOpen ? "rotate-180" : ""} />
                  </button>
                  {dropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                      <div className="absolute right-0 mt-1.5 w-40 bg-card rounded-xl border shadow-lg z-20">
                        {STATUSES.map(s => (
                          <button key={s} onClick={() => { setFilterStatus(s); setDropdownOpen(false); }} className={`w-full text-left px-3.5 py-2.5 text-sm hover:bg-muted ${filterStatus === s ? "text-brand bg-accent font-medium" : ""}`}>{s}</button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState icon={Filter} title="표시할 기사 없음" actionLabel="업로드" onAction={() => setPage("upload")} />
            ) : (
              <DataTable>
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {["ID", "작성자", "실천자", "부서", "AI", "최종", "상태", "날짜", ""].map(h => (
                      <th key={h || "a"} className={TH_CLS}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((a, idx) => (
                    <tr key={a.id} className={`hover:bg-accent/30 transition-colors ${idx % 2 ? "bg-muted/10" : ""}`}>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{a.id}</td>
                      <td className="px-4 py-3 font-medium">{a.author}</td>
                      <td className="px-4 py-3">{a.subject}</td>
                      <td className="px-4 py-3"><span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Building2 size={11} />{a.department}</span></td>
                      <td className="px-4 py-3"><ScoreDots score={a.aiScore} /></td>
                      <td className="px-4 py-3">
                        {a.status === "중복 제외" ? <span className="text-xs text-muted-foreground">제외</span>
                          : a.finalScore != null ? <span className="inline-flex items-center gap-1 font-mono font-semibold text-brand"><Star size={11} className="fill-brand text-brand" />{a.finalScore.toFixed(1)}</span>
                          : <span className="text-xs text-muted-foreground">미확정</span>}
                      </td>
                      <td className="px-4 py-3"><StatusTag status={a.status} /></td>
                      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">{a.date}</td>
                      <td className="px-4 py-3">
                        <Button variant={a.status === "재확인 필요" ? "secondary" : "ghost"} size="sm" icon={a.status === "승인" ? Pencil : Eye} onClick={() => onOpen(a.id)}
                          className={a.status === "재확인 필요" ? "border-amber-200 text-amber-700" : ""}>
                          {a.status === "재확인 필요" ? "검수" : a.status === "승인" ? "재검수" : "보기"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            )}
          </Card>

          <Card padding="md">
            <div className="flex items-center gap-2 mb-4">
              <Activity size={16} className="text-brand" />
              <h3 className="text-sm font-semibold">최근 활동</h3>
            </div>
            <AuditTimeline logs={recentLogs} compact />
          </Card>
        </div>
      </div>
    </div>
  );
}
