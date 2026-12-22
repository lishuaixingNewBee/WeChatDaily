import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  UNDATED,
  hasUndatedMessages,
  isMultiDayReport,
  reportDates,
} from '@/lib/group/reportDates';
import type { GroupReport } from '@/lib/group/reportSchema';
import { CalendarDays, Check, ChevronDown, ChevronRight } from 'lucide-react';
import * as React from 'react';
import './ReportSwitcher.css';

export function ReportSwitcher({
  history,
  initialReport,
  report,
  date,
  onSelect,
}: {
  history: GroupReport[];
  initialReport: GroupReport;
  report: GroupReport;
  date: string | null;
  onSelect: (report: GroupReport, date: string | null) => void;
}) {
  const [open, setOpen] = React.useState(false);
  if (history.length < 2 && !isMultiDayReport(report)) return null;
  const selectionLabel =
    date === UNDATED ? '时间未知' : date || report.period.label;
  function select(next: GroupReport, day: string | null) {
    onSelect(next, day);
    setOpen(false);
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        className="report-switch report-switch-trigger"
        aria-label={`切换报告，当前：${report.group.name}，${selectionLabel}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={`${report.group.name} · ${selectionLabel}`}
        onClick={() => setOpen(true)}
      >
        <CalendarDays size={14} aria-hidden="true" />
        <span className="report-switch-label">切换报告</span>
        <span className="report-switch-current">{selectionLabel}</span>
        <ChevronDown size={13} aria-hidden="true" />
      </button>
      <DialogContent className="g-dialog report-picker-dialog">
        <DialogHeader>
          <DialogTitle>切换报告</DialogTitle>
          <DialogDescription>选择群聊和日期，查看对应群报。</DialogDescription>
        </DialogHeader>
        <div className="report-picker-list">
          {history.map(r => {
            const sameId = history.some(other => other !== r && other.reportId === r.reportId);
            const source = sameId ? (r === initialReport ? ' · 内置报告' : ' · 导入报告') : '';
            const multiDay = isMultiDayReport(r);
            const days = multiDay ? reportDates(r) : [];
            const choices = [
              { day: null, label: multiDay ? '全部日期' : r.period.label },
              ...days.map(day => ({ day, label: day })),
              ...(multiDay && hasUndatedMessages(r)
                ? [{ day: UNDATED, label: '时间未知' }]
                : []),
            ];
            return (
              <section
                className="report-picker-group"
                key={r === initialReport ? 'initial' : 'import:' + r.reportId}
                aria-label={r.group.name}
                data-current={r === report}
              >
                <button
                  type="button"
                  className="report-picker-heading"
                  aria-label={`查看${r.group.name}${source}，${multiDay ? '全部日期' : r.period.label}`}
                  aria-pressed={r === report && date === null}
                  onClick={() => select(r, null)}
                >
                  <span className="report-picker-icon">
                    <CalendarDays size={16} aria-hidden="true" />
                  </span>
                  <span className="report-picker-title">
                    <strong>{r.group.name}</strong>
                    <small>{r.period.label}{source}</small>
                  </span>
                  {r === report && (
                    <span className="report-picker-badge">当前群报</span>
                  )}
                  <ChevronRight className="report-picker-arrow" size={16} aria-hidden="true" />
                </button>
                {multiDay && <div className="report-picker-dates">
                  {choices.map(choice => {
                    const active =
                      r === report && choice.day === date;
                    return (
                      <button
                        type="button"
                        key={choice.day || 'all'}
                        aria-pressed={active}
                        onClick={() => select(r, choice.day)}
                      >
                        {active ? <Check size={12} aria-hidden="true" /> : null}
                        <span>{choice.label}</span>
                      </button>
                    );
                  })}
                </div>}
              </section>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
