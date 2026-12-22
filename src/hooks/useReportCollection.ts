import type { GroupReport } from '@/lib/group/reportSchema';
import { loadReportView, rememberReportView } from '@/lib/group/reportSession';
import { useState } from 'react';

export function useReportCollection(initialReport: GroupReport, embedded = false) {
  const [view] = useState(() => {
    if (embedded) return loadReportView(initialReport);
    try {
      return loadReportView(initialReport, window.sessionStorage);
    } catch {
      return loadReportView(initialReport);
    }
  });
  const initialSession = view.imported;
  const [report, setActive] = useState(view.report);
  function setReport(next: GroupReport) {
    setActive(next);
    if (!embedded) {
      try { rememberReportView(window.sessionStorage, next === initialReport); }
      catch { /* 存储禁用时仅在当前页面切换。 */ }
    }
  }
  // 导入文件可以与内置示例同 ID，两个来源仍可分别选择。
  const [reports, setReports] = useState(() =>
    initialSession.restored ? [initialSession.report, initialReport] : [initialReport],
  );
  const [latestImportedId, setLatestImportedId] = useState<string | null>(
    initialSession.restored ? initialSession.report.reportId : null,
  );
  function importReport(next: GroupReport) {
    setReports(previous => [
      next,
      ...previous.filter(item => item === initialReport || item.reportId !== next.reportId),
    ]);
    setLatestImportedId(next.reportId);
    setReport(next);
  }
  return {
    report,
    setReport,
    reports,
    latestImportedId,
    importReport,
    initialDate: view.date,
    skipGuide: view.skipGuide,
  };
}
