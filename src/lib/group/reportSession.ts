import { reportToAnalysisFile } from './analysisFile';
import { UNDATED, hasUndatedMessages, reportDates } from './reportDates';
import { parseReportText } from './reportImport';
import type { GroupReport } from './reportSchema';

// 与旧版混合历史隔离，只保存最近一次导入的完整文件。
export const REPORT_SESSION_KEY = 'lidabenshi-report-session-v2';
// 只记录当前选的是内置示例；示例内容始终随发布版本加载。
const PREVIEW_KEY = 'lidabenshi-built-in-preview';
type Session = {
  report: GroupReport;
  date: string | null;
  restored: boolean;
};

export function clearLegacyReportStorage(
  session?: Pick<Storage, 'removeItem'>,
) {
  try {
    session?.removeItem('lidabenshi-report-session-v1');
  } catch {
    /* 存储禁用时不影响当前报告。 */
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

export function loadReportView(initial: GroupReport, storage?: Pick<Storage, 'getItem'>) {
  const imported = loadReportSession(initial, storage);
  let preview = false;
  try { preview = storage?.getItem(PREVIEW_KEY) === '1'; }
  catch { /* 存储不可用时仍可预览。 */ }
  return {
    imported,
    report: preview ? initial : imported.report,
    date: preview ? null : imported.date,
    skipGuide: preview || imported.restored,
  };
}

export function rememberReportView(
  storage: Pick<Storage, 'setItem' | 'removeItem'>,
  preview: boolean,
) {
  if (preview) storage.setItem(PREVIEW_KEY, '1');
  else storage.removeItem(PREVIEW_KEY);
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
