import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCheck, CloudUpload, Cpu, FileText, Loader2, ScanLine, Sparkles, Trash2,
} from "lucide-react";
import type { UploadedFile } from "../types";
import { uploadsApi } from "../api";
import { ConfirmDialog } from "../components/common";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { ProgressBar } from "../components/ui/DataTable";
import { EmptyState, ErrorBanner, LoadingState } from "../components/ui/Feedback";
import { formatFileSize } from "../utils";

type Stage = UploadedFile["stage"];

const STAGE_ORDER: Stage[] = ["uploading", "extracting", "analyzing", "done"];

const STAGE_LABELS: Record<Stage, string> = {
  uploading: "파일 업로드 중...",
  extracting: "OCR 텍스트 추출 중...",
  analyzing: "AI가 이름, 부서를 추출하고 점수를 분석하는 중입니다...",
  done: "분석 완료",
};

const STAGE_STEP_LABELS = ["업로드", "OCR 추출", "AI 분석", "완료"];

const STAGE_ICONS: Record<Stage, React.ReactNode> = {
  uploading: <CloudUpload size={14} className="text-brand" />,
  extracting: <ScanLine size={14} className="text-amber-500" />,
  analyzing: <Cpu size={14} className="text-violet-500" />,
  done: <CheckCheck size={14} className="text-emerald-500" />,
};

export function UploadPage({ edition = 908, onArticlesUpdated }: { edition?: number; onArticlesUpdated?: () => Promise<void> }) {
  const [uploadEdition, setUploadEdition] = useState(edition);
  const [dragging, setDragging] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<UploadedFile | null>(null);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval>>();

  const loadUploads = useCallback(async () => {
    setError(null);
    try {
      const list = await uploadsApi.list();
      setFiles(list);
    } catch {
      setError("업로드 목록을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUploads();
  }, [loadUploads]);

  useEffect(() => {
    const hasActive = files.some(f => f.stage !== "done");
    if (hasActive) {
      pollRef.current = setInterval(loadUploads, 800);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [files, loadUploads]);

  const prevDoneCount = useRef(0);
  useEffect(() => {
    const doneCount = files.filter(f => f.stage === "done").length;
    if (doneCount > prevDoneCount.current && onArticlesUpdated) {
      onArticlesUpdated();
    }
    prevDoneCount.current = doneCount;
  }, [files, onArticlesUpdated]);

  const processFiles = useCallback(async (fileList: FileList | File[]) => {
    setUploading(true);
    setError(null);
    try {
      for (const f of Array.from(fileList)) {
        await uploadsApi.create(f.name, f.size, uploadEdition);
      }
      await loadUploads();
    } catch {
      setError("파일 업로드에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setUploading(false);
    }
  }, [loadUploads]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await uploadsApi.remove(confirmTarget.id);
      setConfirmTarget(null);
      await loadUploads();
    } catch {
      setError("삭제에 실패했습니다.");
    } finally {
      setDeleting(false);
    }
  };

  const doneCount = files.filter(f => f.stage === "done").length;

  return (
    <div className="flex-1 overflow-auto">
      <div className="page-container max-w-3xl">
        <PageHeader
          title="파일 업로드 · AI 분석"
          description="한가족신문 PDF를 업로드하면 AI가 자동으로 사랑기사를 추출합니다"
          action={
            <select
              value={uploadEdition}
              onChange={e => setUploadEdition(+e.target.value)}
              className="px-3 py-2 rounded-xl border border-border bg-card text-sm font-medium focus:outline-none focus:border-brand"
            >
              {[908, 907, 906].map(n => <option key={n} value={n}>{n}호</option>)}
            </select>
          }
        />

        {error && (
          <div className="mb-5">
            <ErrorBanner message={error} onRetry={loadUploads} />
          </div>
        )}

        {/* 드롭 존 */}
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && inputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center py-12 sm:py-14 px-6 sm:px-8 text-center select-none ${
            dragging
              ? "border-brand bg-accent scale-[1.01]"
              : uploading
                ? "border-border bg-muted/30 cursor-wait opacity-70"
                : "border-border hover:border-brand/40 hover:bg-accent/30 bg-card"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,image/*"
            multiple
            className="hidden"
            onChange={e => e.target.files && processFiles(e.target.files)}
          />
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors ${dragging ? "bg-brand-light" : "bg-muted"}`}>
            {uploading ? (
              <Loader2 size={28} className="text-brand animate-spin" />
            ) : (
              <CloudUpload size={28} className={dragging ? "text-brand" : "text-muted-foreground"} />
            )}
          </div>
          <p className="text-base font-semibold text-foreground mb-1">
            {uploading ? "업로드를 시작하는 중..." : dragging ? "여기에 파일을 놓으세요" : "신문 PDF 또는 이미지 파일을 여기에 드래그하세요"}
          </p>
          <p className="text-sm text-muted-foreground mb-4">또는 클릭하여 파일 선택</p>
          <div className="flex gap-2 flex-wrap justify-center">
            {[".pdf", ".jpg", ".png", ".tiff"].map(ext => (
              <span key={ext} className="text-xs px-2.5 py-1 rounded-lg bg-muted text-muted-foreground font-mono">{ext}</span>
            ))}
          </div>
        </div>

        {/* 파일 처리 현황 */}
        {loading ? (
          <LoadingState message="업로드 현황을 불러오는 중..." />
        ) : files.length === 0 ? (
          <Card padding="none" className="mt-6">
            <EmptyState
              icon={FileText}
              title="업로드된 파일이 없습니다"
              description="위 영역에 PDF 또는 이미지 파일을 드래그하여 분석을 시작하세요."
            />
          </Card>
        ) : (
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">처리 현황</h2>
              <span className="text-xs text-muted-foreground font-mono tabular-nums">{doneCount}/{files.length} 완료</span>
            </div>
            {files.map(file => {
              const currentIdx = STAGE_ORDER.indexOf(file.stage);
              return (
                <Card key={file.id} padding="md" className="!p-4">
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                        <FileText size={17} className="text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-foreground truncate">{file.name}</div>
                        <div className="text-xs text-muted-foreground font-mono mt-0.5">
                          {formatFileSize(file.size)}
                          {file.pages != null && ` · ${file.pages}페이지`}
                          {file.found != null && ` · 기사 ${file.found}건 발견`}
                        </div>
                      </div>
                    </div>
                    <button
                      className="text-muted-foreground hover:text-danger transition-colors p-1.5 rounded-lg hover:bg-red-50 flex-shrink-0"
                      onClick={() => setConfirmTarget(file)}
                      aria-label="처리 현황 삭제"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <ProgressBar value={file.progress} done={file.stage === "done"} className="mb-2.5" />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {file.stage !== "done" && <Loader2 size={12} className="text-brand animate-spin flex-shrink-0" />}
                      {STAGE_ICONS[file.stage]}
                      <span className={`text-xs truncate ${file.stage === "done" ? "text-emerald-600 font-medium" : "text-muted-foreground"}`}>
                        {STAGE_LABELS[file.stage]}
                      </span>
                    </div>
                    <span className="text-xs font-mono font-semibold text-muted-foreground tabular-nums">{file.progress}%</span>
                  </div>

                  <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                    {STAGE_ORDER.map((s, i) => {
                      const isActive = currentIdx === i;
                      const isDone = currentIdx > i;
                      return (
                        <div key={s} className="flex items-center gap-1.5 flex-1 min-w-0">
                          <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isDone ? "bg-emerald-500" : isActive ? "bg-brand" : "bg-muted-foreground/25"}`} />
                          <span className={`text-[10px] truncate ${isDone ? "text-emerald-600" : isActive ? "text-brand font-medium" : "text-muted-foreground/50"}`}>
                            {STAGE_STEP_LABELS[i]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <Card padding="md" className="mt-8 border-violet-200/80 bg-violet-50/60">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
              <Sparkles size={16} className="text-violet-600" />
            </div>
            <div>
              <div className="text-sm font-semibold text-violet-800 mb-1">AI 분석 파이프라인</div>
              <div className="text-xs text-violet-700 leading-relaxed">
                업로드된 파일은 OCR 추출 → AI 기사 분류 → 점수 산출 순으로 자동 처리됩니다. 분석이 완료되면 대시보드 기사 목록이 자동으로 갱신됩니다.
              </div>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="처리 현황을 삭제할까요?"
        message={<><span className="font-medium text-foreground">{confirmTarget?.name}</span>의 처리 현황이 목록에서 제거됩니다. 이 작업은 되돌릴 수 없습니다.</>}
        confirmLabel="삭제"
        loading={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
