import { useState } from "react";
import { Heart, Upload, Users } from "lucide-react";
import type { Employee } from "../types";
import { employeesApi } from "../api";
import { PageHeader, StatCard } from "../components/ui/PageHeader";
import { SearchInput } from "../components/ui/DataTable";
import { DataTable, TH_CLS } from "../components/ui/DataTable";
import { EmptyState, ErrorBanner } from "../components/ui/Feedback";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
export function EmployeePage({
  employees,
  setEmployees,
}: {
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
}) {
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<Employee | null>(null);
  const [relationType, setRelationType] = useState("");
  const [relationName, setRelationName] = useState("");
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const filtered = employees.filter(
    e => e.name.includes(search) || e.department.includes(search) || e.position.includes(search),
  );
  const relationCount = employees.filter(e => e.relation).length;

  const openEdit = (emp: Employee) => {
    setEditTarget(emp);
    setRelationType(emp.relation ?? "");
    setRelationName(emp.relationName ?? "");
  };

  const saveRelation = async () => {
    if (!editTarget) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await employeesApi.updateRelation(
        editTarget.id,
        relationType || undefined,
        relationName || undefined,
      );
      setEmployees(prev => prev.map(e => (e.id === updated.id ? updated : e)));
      setEditTarget(null);
    } catch {
      setError("관계 정보 저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  const handleImport = async () => {
    setImporting(true);
    setError(null);
    try {
      await new Promise(r => setTimeout(r, 1200));
      const list = await employeesApi.list();
      setEmployees(list);
    } catch {
      setError("인사 데이터 가져오기에 실패했습니다.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="page-container max-w-5xl">
        <PageHeader
          title="사원 및 관계 데이터 관리"
          description="사내 관계 정보를 등록하여 AI 오판을 방지합니다"
          action={
            <Button variant="primary" size="sm" icon={Upload} onClick={handleImport} disabled={importing}>
              {importing ? "가져오는 중..." : "인사 엑셀 가져오기"}
            </Button>
          }
        />

        {error && (
          <div className="mb-5">
            <ErrorBanner message={error} onRetry={() => setError(null)} />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <StatCard label="전체 사원" value={employees.length} sub="등록된 인사 데이터" icon={Users} />
          <StatCard label="관계 등록" value={relationCount} sub="커플·가족 관계 등록" tone="warning" icon={Heart} />
        </div>

        <div className="mb-5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="이름, 부서, 직위 검색..."
            className="max-w-sm"
          />
        </div>

        {filtered.length === 0 ? (
          <Card padding="none">
            <EmptyState
              icon={Users}
              title="검색 결과가 없습니다"
              description="다른 검색어를 입력하거나 인사 데이터를 가져와 보세요."
            />
          </Card>
        ) : (
          <DataTable>
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["사번", "이름", "부서", "직위", "가족/커플 관계", ""].map(h => (
                  <th key={h || "action"} className={TH_CLS}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((emp, idx) => (
                <tr key={emp.id} className={`hover:bg-accent/30 transition-colors ${idx % 2 === 1 ? "bg-muted/10" : ""}`}>
                  <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">{emp.id}</td>
                  <td className="px-4 py-3.5 font-medium text-foreground">{emp.name}</td>
                  <td className="px-4 py-3.5 text-foreground">{emp.department}</td>
                  <td className="px-4 py-3.5 text-muted-foreground">{emp.position}</td>
                  <td className="px-4 py-3.5">
                    {emp.relation ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 border border-rose-200/80 text-rose-700">
                        <Heart size={10} className="fill-rose-400 text-rose-400" />
                        {emp.relation} — {emp.relationName}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => openEdit(emp)}
                      className="text-xs font-medium text-muted-foreground hover:text-brand transition-colors"
                    >
                      관계 설정
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}

        <div className="mt-5 px-4 py-3 border-t border-border bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-b-2xl -mt-0">
          <span className="text-xs text-muted-foreground">{filtered.length}명 표시 / 전체 {employees.length}명</span>
          <span className="text-xs text-muted-foreground">
            관계 등록: <span className="font-semibold text-rose-600">{relationCount}명</span>
          </span>
        </div>

        <Card padding="md" className="mt-5">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">관계 유형 안내</div>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5"><Heart size={10} className="fill-rose-400 text-rose-400" />커플 — 점수 평가 제외</div>
            <div className="flex items-center gap-1.5"><Heart size={10} className="fill-amber-400 text-amber-400" />가족 — 점수 평가 제외</div>
            <div className="flex items-center gap-1.5"><Heart size={10} className="fill-blue-400 text-blue-400" />상급자 — 가중치 검토</div>
          </div>
        </Card>
      </div>

      {editTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setEditTarget(null)} />
          <div className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 pt-5 pb-4 border-b border-border">
              <div className="text-sm font-semibold text-foreground">관계 설정 — {editTarget.name}</div>
              <div className="text-xs text-muted-foreground mt-1">{editTarget.department} · {editTarget.position}</div>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">관계 유형</label>
                <select
                  value={relationType}
                  onChange={e => setRelationType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-sm focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                >
                  <option value="">없음</option>
                  <option value="커플">커플</option>
                  <option value="가족">가족</option>
                  <option value="상급자">상급자</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">관련 사원명</label>
                <input
                  value={relationName}
                  onChange={e => setRelationName(e.target.value)}
                  placeholder="관련 사원 이름"
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-sm focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
            </div>
            <div className="flex gap-2 px-5 pb-5">
              <Button variant="secondary" className="flex-1" onClick={() => setEditTarget(null)}>취소</Button>
              <Button className="flex-1" onClick={saveRelation} disabled={saving}>
                {saving ? "저장 중..." : "저장"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
