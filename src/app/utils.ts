import * as XLSX from "xlsx";
import type { Article } from "./types";

export function exportArticlesToExcel(articles: Article[], scope: string, editionLabel = "") {
  const rows = articles.map(a => ({
    "호수": a.edition,
    "기사 ID": a.id,
    "작성자": a.author,
    "실천자": a.subject,
    "부서": a.department,
    "점수 근거 (실천 내용)": a.basis ?? "",
    "AI 제안 점수": a.aiScore,
    "최종 점수": a.status === "중복 제외" ? "제외" : a.finalScore ?? "",
    "검수 상태": a.status,
    "날짜": a.date,
    "비고": a.flagReason ?? "",
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [
    { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 50 },
    { wch: 12 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 44 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "사랑기사 평가");
  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `사랑기사_평가결과_${editionLabel || "전체"}_${scope}_${stamp}.xlsx`);
}

export function modeScore(votes: number[]): number {
  if (votes.length === 0) return 0;
  const counts = [1, 2, 3, 4, 5].map(s => votes.filter(v => v === s).length);
  return counts.reduce((best, count, i) => (count >= counts[best - 1] ? i + 1 : best), 1);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
