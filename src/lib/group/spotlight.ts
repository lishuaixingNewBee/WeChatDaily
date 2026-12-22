import type { GroupReport } from './reportSchema';

// 始终采用当前日期视图的统计与原文；历史报告不必补 AI 奖项。
export function spotlightFor(report: GroupReport) {
  const board = report.rankings.find(b => b.id === 'messages');
  const members = new Map(report.members.map(m => [m.id, m]));
  const leaders = (board?.entries || []).flatMap(entry => {
    const member = members.get(entry.memberId);
    return member && entry.rank === 1 && entry.value > 0 ? [{ member, count: entry.value }] : [];
  });
  const nomination = report.summary.showoffAward;
  const nominee = nomination && members.get(nomination.memberId);
  if (nomination && nominee) {
    const refs = new Set(nomination.evidenceIds);
    const quotes = report.evidence.filter(e => refs.has(e.id) && e.memberId === nominee.id &&
      (e.type === 'text' || e.type === 'reply') && e.text.trim() && !/^\[[^\]]+\]$/.test(e.text.trim()));
    if (refs.size === nomination.evidenceIds.length && quotes.length === refs.size &&
        new Set(quotes.map(q => q.text.trim())).size >= 2) {
      return { leaders, special: { member: nominee, reason: nomination.reason, evidenceIds: nomination.evidenceIds } };
    }
  }
  return { leaders, special: null };
}
