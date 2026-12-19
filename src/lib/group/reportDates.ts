import { dailyAnalysisSchema } from './analysisSchema';
import { calculateBase } from './chat';
import {
  type Evidence,
  type GroupReport,
  validateReport,
} from './reportSchema';

export const UNDATED = 'undated';

function allMessages(report: GroupReport): Evidence[] {
  const systems = report.extensions?.sourceSystemMessages;
  const rows = Array.isArray(systems)
    ? [
        ...report.evidence,
        ...systems.filter((m): m is Evidence => m?.type === 'system'),
      ]
    : report.evidence;
  return [...new Map(rows.map(m => [m.id, m])).values()];
}

export function reportDates(report: GroupReport): string[] {
  return [
    ...new Set(
      allMessages(report).flatMap(m => (m.time ? [m.time.slice(0, 10)] : [])),
    ),
  ].sort();
}

export function isMultiDayReport(report: GroupReport) {
  return (
    reportDates(report).length > 1 ||
    !!(
      report.period.start &&
      report.period.end &&
      report.period.start !== report.period.end
    )
  );
}

export function hasUndatedMessages(report: GroupReport) {
  return allMessages(report).some(m => !m.time);
}

export function hasDailyAnalysis(report: GroupReport) {
  return report.extensions?.dateViewMissingAnalysis !== true;
}

export function reportForDate(
  report: GroupReport,
  date: string | null,
): GroupReport {
  if (!date) return report;
  const messages = allMessages(report).filter(m =>
    date === UNDATED ? !m.time : m.time?.slice(0, 10) === date,
  );
  const period =
    date === UNDATED
      ? { start: null, end: null, label: '时间未知' }
      : { start: date, end: date, label: date };
  const base = calculateBase({
    group: report.group,
    period,
    roster: report.members.map(({ id, name, avatar }) => ({
      id,
      name,
      avatar,
    })),
    messages,
  });
  const stored = report.extensions?.dailyReports;
  const candidate = Array.isArray(stored)
    ? stored.find(day => day?.date === date)
    : null;
  const daily = dailyAnalysisSchema.safeParse(candidate);
  const ids = new Set(messages.map(m => m.id));
  // 区间分析只保留证据完全来自选中日期的片段，不将跨日结论挪作单日结论。
  const belongs = (item: { evidenceIds: string[] }) =>
    item.evidenceIds.length > 0 && item.evidenceIds.every(id => ids.has(id));
  const words = daily.success ? daily.data.hotWords : report.hotWords;
  const readable = messages.filter(
    m => m.type === 'text' || m.type === 'reply',
  );
  const hotWords = words.flatMap(word => {
    const evidence = readable.filter(m => m.text.includes(word.text));
    return evidence.length
      ? [
          {
            text: word.text,
            count: evidence.reduce(
              (n, m) => n + m.text.split(word.text).length - 1,
              0,
            ),
            evidenceIds: evidence.slice(0, 5).map(m => m.id),
          },
        ]
      : [];
  });
  const profiles = new Map(
    daily.success ? daily.data.memberProfiles.map(p => [p.memberId, p]) : [],
  );
  const extensions = { ...report.extensions };
  delete extensions.dailyReports;
  return validateReport({
    ...base,
    reportId: `${report.reportId}::${date}`,
    generatedAt: report.generatedAt,
    evidence: messages,
    analysis: {
      ...base.analysis,
      model: report.analysis.model,
      source: report.analysis.source,
      notes: [
        ...report.analysis.notes,
        `当前展示${period.label}的消息与统计。`,
        ...(!daily.success
          ? ['当前文件未提供该日期的独立 AI 分析，区间画像未用于单日。']
          : []),
      ],
    },
    summary: daily.success
      ? daily.data.summary
      : {
          headline:
            date === UNDATED ? '这些消息未提供时间' : '当天独立群报尚未提供',
          overview: `当前筛选包含 ${base.stats.totalMessages} 条聊天消息，${base.stats.activeMembers} 位群友发言。统计和榜单已更新，可切换“全部日期”查看完整区间群报。`,
          mood: '',
          keyTakeaways: report.summary.keyTakeaways.filter(belongs),
        },
    topics: daily.success ? daily.data.topics : report.topics.filter(belongs),
    moments: daily.success
      ? daily.data.moments
      : report.moments.filter(belongs),
    tasks: daily.success ? daily.data.tasks : report.tasks.filter(belongs),
    hotWords,
    members: base.members.map(m => ({
      ...m,
      profile: profiles.get(m.id) || null,
    })),
    extensions: {
      ...extensions,
      sourceSystemMessages: messages.filter(m => m.type === 'system'),
      dateViewMissingAnalysis: !daily.success,
    },
  });
}
