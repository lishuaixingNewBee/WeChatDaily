import type { GroupReport } from '@/lib/group/reportSchema';
import { CalendarDays } from 'lucide-react';

export function ReportDateBadge({ period }: { period: GroupReport['period'] }) {
  const start = period.start || period.end;
  const range = period.start && period.end && period.start !== period.end;
  const parsed = start ? new Date(`${start}T12:00:00+08:00`) : null;
  const date = parsed && !Number.isNaN(parsed.getTime()) ? parsed : null;
  const options = { timeZone: 'Asia/Shanghai' };
  const label = date
    ? range
      ? `${period.start?.slice(5).replace('-', '.')}—${period.end?.slice(5).replace('-', '.')}`
      : `${Number(start?.slice(5, 7))}月${Number(start?.slice(8, 10))}日`
    : period.label || '未提供日期';
  const caption = date
    ? range
      ? `${period.start?.slice(0, 4)}${period.start?.slice(0, 4) !== period.end?.slice(0, 4) ? `—${period.end?.slice(0, 4)}` : ''} · 聊天记录区间`
      : `${start?.slice(0, 4)} · ${new Intl.DateTimeFormat('zh-CN', { ...options, weekday: 'long' }).format(date)}`
    : '以导入记录为准';
  return (
    <div
      className={`overview-calendar ${range ? 'is-range' : ''}`}
      aria-label={`聊天日期：${period.label}`}
    >
      <span>
        <CalendarDays size={12} />
        聊天日期
      </span>
      <strong>{label}</strong>
      <small>{caption}</small>
    </div>
  );
}
