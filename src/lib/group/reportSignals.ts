import type { GroupReport } from './reportSchema';

export function getReportSignals(report: GroupReport) {
  const groups = new Map<string, GroupReport['evidence']>();
  for (const e of report.evidence) {
    if (!['text', 'reply'].includes(e.type) || !e.memberId) continue;
    const text = e.text.trim().replace(/\s+/g, ' ');
    if ([...text].length < 12 || text.startsWith('[')) continue;
    const records = groups.get(text) || [];
    records.push(e);
    groups.set(text, records);
  }
  const repeated = [...groups]
    .map(([text, records]) => ({
      text,
      records,
      people: new Set(records.map(e => e.memberId)).size,
    }))
    .filter(g => g.people >= 3)
    .sort(
      (a, b) => b.people - a.people || b.records.length - a.records.length,
    )[0];
  const hotWord = [...report.hotWords].sort((a, b) => b.count - a.count)[0];
  return { repeated: repeated || null, hotWord: hotWord || null };
}

export function evidenceQuote(report: GroupReport, ids: string[]) {
  return ids
    .map(id => report.evidence.find(e => e.id === id))
    .find(e => e && ['text', 'reply'].includes(e.type) && e.text.trim());
}

export function durationLabel(minutes: number | null) {
  if (minutes === null) return '未知';
  const whole = Math.floor(minutes);
  return whole >= 60
    ? `${Math.floor(whole / 60)} 小时 ${whole % 60} 分钟`
    : `${whole} 分钟`;
}
