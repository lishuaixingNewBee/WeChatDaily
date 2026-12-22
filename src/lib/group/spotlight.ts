import type { GroupMember, GroupReport } from './reportSchema';

type Spotlight =
  | { kind: 'showoff'; member: GroupMember; reason: string; evidenceIds: string[] }
  | { kind: 'talkers'; members: GroupMember[]; count: number }
  | { kind: 'empty' };

export function spotlightFor(report: GroupReport): Spotlight {
  const candidate = report.summary.showoffAward;
  if (candidate) {
    const member = report.members.find(m => m.id === candidate.memberId);
    const refs = new Set(candidate.evidenceIds);
    const quotes = report.evidence.filter(e => refs.has(e.id) && e.memberId === candidate.memberId &&
      (e.type === 'text' || e.type === 'reply') && e.text.trim() && !/^\[[^\]]+\]$/.test(e.text.trim()));
    if (member && refs.size === candidate.evidenceIds.length && quotes.length === refs.size &&
        new Set(quotes.map(q => q.text.trim())).size >= 2) {
      return { kind: 'showoff', member, reason: candidate.reason, evidenceIds: candidate.evidenceIds };
    }
  }

  // 无有效分析时，使用当前日期已计算的发言榜；同分成员都显示。
  const top = report.rankings.find(b => b.id === 'messages')?.entries.filter(e => e.rank === 1 && e.value > 0);
  if (!top?.length) return { kind: 'empty' };
  const ids = new Set(top.map(e => e.memberId));
  const members = report.members.filter(m => ids.has(m.id));
  return members.length ? { kind: 'talkers', members, count: top[0].value } : { kind: 'empty' };
}
