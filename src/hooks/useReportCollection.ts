import type { GroupReport } from '@/lib/group/reportSchema';
import { loadReportSession } from '@/lib/group/reportSession';
import { useState } from 'react';

export function useReportCollection(initialReport: GroupReport, embedded = false) {
  const [initialSession] = useState(() => {
    if (embedded) return loadReportSession(initialReport);
    try {
      return loadReportSession(initialReport, window.sessionStorage);
    } catch {
      return loadReportSession(initialReport);
    }
  });
  const [report, setReport] = useState(initialSession.report);
  // 本次打开导入的报告留在内存；刷新只恢复最后导入的文件。
  const [reports, setReports] = useState(() =>
    [initialSession.report, initialReport].filter(
      (item, index, all) =>
        all.findIndex(previous => previous.reportId === item.reportId) ===
        index,
    ),
  );
  const [latestImportedId, setLatestImportedId] = useState<string | null>(
    initialSession.restored ? initialSession.report.reportId : null,
  );
  function importReport(next: GroupReport) {
    setReports(previous => [
      next,
      ...previous.filter(item => item.reportId !== next.reportId),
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
    initialDate: initialSession.date,
    restored: initialSession.restored,
  };
}
