import { reportToAnalysisFile } from './analysisFile';
import { UNDATED, hasUndatedMessages, reportDates } from './reportDates';
import { parseReportText } from './reportImport';
import type { GroupReport } from './reportSchema';

// 与旧版混合历史隔离，只保存最近一次导入的完整文件。
export const REPORT_SESSION_KEY = 'lidabenshi-report-session-v2';
type Session = {
  report: GroupReport;
  date: string | null;
  restored: boolean;
};

export function clearLegacyReportStorage(
  session?: Pick<Storage, 'removeItem'>,
  local?: Pick<Storage, 'removeItem'>,
) {
  for (const [storage, key] of [
    [session, 'lidabenshi-report-session-v1'],
    [local, 'lidabenshi-reports-v1'],
  ] as const) {
    try {
      storage?.removeItem(key);
    } catch {
      /* 存储禁用时不影响当前报告。 */
    }
  }
}

export function loadReportSession(
  initial: GroupReport,
  session?: Pick<Storage, 'getItem'>,
): Session {
  try {
    const saved = JSON.parse(session?.getItem(REPORT_SESSION_KEY) || 'null');
    if (saved?.report) {
      const report = parseReportText(JSON.stringify(saved.report));
      const date =
        typeof saved.date === 'string' &&
        (reportDates(report).includes(saved.date) ||
          (saved.date === UNDATED && hasUndatedMessages(report)))
          ? saved.date
          : null;
      return { report, date, restored: true };
    }
  } catch {
    /* 无可用会话时加载默认报告。 */
  }
  return { report: initial, date: null, restored: false };
}

export function saveReportSession(
  storage: Pick<Storage, 'setItem'> & Partial<Pick<Storage, 'removeItem'>>,
  report: GroupReport,
  date: string | null,
): boolean {
  try {
    storage.setItem(
      REPORT_SESSION_KEY,
      JSON.stringify({ report: reportToAnalysisFile(report), date }),
    );
    return true;
  } catch {
    // 新文件保存失败时，不让刷新恢复成更早导入的文件。
    try {
      storage.removeItem?.(REPORT_SESSION_KEY);
    } catch {
      /* 存储完全禁用时由页面提示用户自行保存。 */
    }
    return false;
  }
}
