import type { Evidence, GroupReport } from './reportSchema';

export const CONNECTION_MODES = [
  ['outgoing', 'TA 最爱找谁'], ['incoming', '谁最爱找 TA'], ['mutual', '双向奔赴'],
] as const;
export type ConnectionMode = typeof CONNECTION_MODES[number][0];
export function cleanEdges(report: GroupReport) {
  const ids = new Set(report.members.map(m => m.id));
  const edges = new Map<string, GroupReport['network']['edges'][number]>();
  for (const e of report.network.edges) {
    if (!ids.has(e.source) || !ids.has(e.target) || e.source === e.target || !Number.isFinite(e.count) || e.count <= 0) continue;
    const key = JSON.stringify([e.source, e.target]);
    const old = edges.get(key);
    edges.set(key, { ...e, count: (old?.count || 0) + e.count });
  }
  return [...edges.values()];
}
export function connectionRows(report: GroupReport, id: string, mode: ConnectionMode) {
  const edges = cleanEdges(report);
  const out = new Map(edges.filter(e => e.source === id).map(e => [e.target, e.count]));
  const incoming = new Map(edges.filter(e => e.target === id).map(e => [e.source, e.count]));
  const partners = new Set([...out.keys(), ...incoming.keys()]);
  return [...partners].flatMap(partnerId => {
    const sent = out.get(partnerId) || 0;
    const received = incoming.get(partnerId) || 0;
    const count = mode === 'outgoing' ? sent : mode === 'incoming' ? received : Math.min(sent, received);
    if (!count) return [];
    const evidenceIds = report.evidence.filter(e =>
      (mode !== 'incoming' && e.memberId === id && e.replyToMemberId === partnerId) ||
      (mode !== 'outgoing' && e.memberId === partnerId && e.replyToMemberId === id),
    ).map(e => e.id);
    return [{ member: report.members.find(m => m.id === partnerId)!, sent, received, count, evidenceIds }];
  }).sort((a, b) => b.count - a.count || b.sent + b.received - a.sent - a.received || a.member.id.localeCompare(b.member.id));
}
export function connectionEdges(report: GroupReport, id: string, mode: ConnectionMode) {
  const partners = new Set(connectionRows(report, id, mode).map(row => row.member.id));
  return cleanEdges(report).filter(e => mode === 'outgoing' ? e.source === id : mode === 'incoming' ? e.target === id :
    (e.source === id && partners.has(e.target)) || (e.target === id && partners.has(e.source)));
}
const normalized = (text: string) => text.trim().replace(/\s+/g, ' ');
const textual = (e: Evidence) => (e.type === 'text' || e.type === 'reply') && !!e.memberId;
function shuffled<T>(items: T[], random: () => number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function quizCandidates(report: GroupReport) {
  const known = new Set(report.members.map(m => m.id));
  const authors = new Map<string, Set<string>>();
  for (const e of report.evidence) {
    if (!textual(e) || !known.has(e.memberId!)) continue;
    const text = normalized(e.text);
    const set = authors.get(text) || new Set<string>();
    set.add(e.memberId!); authors.set(text, set);
  }
  const seen = new Set<string>();
  return report.evidence.filter(e => {
    const text = normalized(e.text);
    if (!textual(e) || !known.has(e.memberId!) || text.length < 6 || text.length > 100 ||
      authors.get(text)?.size !== 1 || seen.has(text) || /https?:\/\/|wxid_|@|\n/.test(e.text) ||
      report.members.some(m => m.name.length >= 2 && text.includes(m.name))) return false;
    seen.add(text); return true;
  });
}
export function buildQuiz(report: GroupReport, random = Math.random) {
  if (report.members.length < 2) return [];
  const featured = new Set(report.moments.flatMap(m => m.evidenceIds));
  const candidates = shuffled(quizCandidates(report), random).sort((a, b) => Number(featured.has(b.id)) - Number(featured.has(a.id)));
  return candidates.slice(0, 5).map(e => {
    const correct = report.members.find(m => m.id === e.memberId)!;
    const others = shuffled(report.members.filter(m => m.id !== correct.id), random).slice(0, 3);
    return { evidence: e, options: shuffled([correct, ...others], random), answer: correct.id };
  });
}
export function recurringPhrases(report: GroupReport) {
  const known = new Set(report.members.map(m => m.id));
  const phrases = new Map<string, { text: string; evidenceIds: string[]; counts: Map<string, number> }>();
  for (const e of report.evidence) {
    if (!textual(e) || !known.has(e.memberId!) || /https?:\/\/|wxid_/.test(e.text)) continue;
    const parts = new Set(e.text.split(/[，。！？!?；;\n]+/).map(normalized).filter(text =>
      text.length >= 4 && text.length <= 24 && /[\p{L}]/u.test(text) && !/^[@\[【]/.test(text),
    ));
    for (const text of parts) {
      const item = phrases.get(text) || { text, evidenceIds: [], counts: new Map<string, number>() };
      item.evidenceIds.push(e.id);
      item.counts.set(e.memberId!, (item.counts.get(e.memberId!) || 0) + 1);
      phrases.set(text, item);
    }
  }
  return [...phrases.values()].filter(p => p.evidenceIds.length >= 2).map(p => ({
    text: p.text, count: p.evidenceIds.length, evidenceIds: p.evidenceIds,
    speakers: [...p.counts].map(([id, count]) => ({ member: report.members.find(m => m.id === id)!, count }))
      .sort((a, b) => b.count - a.count || a.member.id.localeCompare(b.member.id)),
  })).sort((a, b) => b.count - a.count || b.speakers.length - a.speakers.length || a.text.localeCompare(b.text)).slice(0, 12);
}
