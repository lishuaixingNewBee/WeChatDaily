import {
  type AnalysisFile,
  analysisFileSchema,
  validateAnalysisFile,
} from './analysisSchema';
import { calculateBase, readAvatar } from './chat';
import {
  type Evidence,
  type GroupReport,
  validateReport,
} from './reportSchema';

const SYSTEM_KEY = 'sourceSystemMessages';

function wordCounts(words: AnalysisFile['hotWords'], messages: Evidence[]) {
  const texts = messages.filter(m => ['text', 'reply'].includes(m.type));
  return words.map(w => ({
    ...w,
    count: texts.reduce((s, m) => s + m.text.split(w.text).length - 1, 0),
  }));
}

export function materializeAnalysisFile(input: unknown): GroupReport {
  const file = validateAnalysisFile(input);
  const ids = new Set(file.members.map(m => m.id));
  if (ids.size !== file.members.length)
    throw new Error('members 中存在重复 ID');
  if (new Set(file.messages.map(m => m.id)).size !== file.messages.length)
    throw new Error('messages 中存在重复 ID');
  for (const m of file.messages) {
    for (const id of [m.memberId, m.replyToMemberId])
      if (id !== null && !ids.has(id))
        throw new Error(`messages.${m.id} 引用了不存在的成员 ${id}`);
    if (m.time !== null) {
      const timestamp = Date.parse(`${m.time.replace(' ', 'T')}+08:00`);
      if (
        !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(m.time) ||
        !Number.isFinite(timestamp) ||
        new Date(timestamp + 8 * 3600 * 1000)
          .toISOString()
          .slice(0, 19)
          .replace('T', ' ') !== m.time
      )
        throw new Error(`messages.${m.id}.time 应为有效北京时间或 null`);
      const date = m.time.slice(0, 10);
      if (
        (file.period.start && date < file.period.start) ||
        (file.period.end && date > file.period.end)
      )
        throw new Error(`messages.${m.id}.time 超出 period 日期区间`);
    }
    if ((m.type === 'system' || m.type === 'pat') && m.memberId !== null)
      throw new Error(`messages.${m.id} 的系统/拍一拍消息 memberId 应为 null`);
    if (m.type !== 'reply' && m.replyToMemberId !== null)
      throw new Error(`messages.${m.id} 只有 reply 类型可填写 replyToMemberId`);
  }
  const messageById = new Map(file.messages.map(m => [m.id, m]));
  const readableMessages = file.messages.filter(
    m => m.type === 'text' || m.type === 'reply',
  );
  const seenHotWords = new Set<string>();
  for (const word of file.hotWords) {
    if (seenHotWords.has(word.text))
      throw new Error(`hotWords 中存在重复热词：${word.text}`);
    seenHotWords.add(word.text);
    const supporting = readableMessages.filter(m => m.text.includes(word.text));
    if (!supporting.length)
      throw new Error(
        `hotWords：${word.text} 未出现在 text / reply 消息中，无法计算次数`,
      );
    if (!word.evidenceIds.some(id => supporting.some(m => m.id === id)))
      throw new Error(
        `hotWords：${word.text}.evidenceIds 至少应包含一条含该词的 text / reply 原文`,
      );
  }
  for (const member of file.members) {
    const profile = member.profile;
    if (!profile) continue;
    const ownIds = new Set(
      file.messages
        .filter(message => message.memberId === member.id)
        .map(message => message.id),
    );
    if (profile.evidenceIds.some(id => !ownIds.has(id)))
      throw new Error(
        `members.${member.id}.profile.evidenceIds 只能引用该成员自己的消息`,
      );
    for (const trait of profile.traits)
      if (trait.evidenceIds.some(id => !ownIds.has(id)))
        throw new Error(
          `members.${member.id}.profile.traits 只能引用该成员自己的消息`,
        );
    if (profile.communityView) {
      if (!profile.communityEvidenceIds.length)
        throw new Error(
          `members.${member.id}.profile.communityView 需要提供 communityEvidenceIds`,
        );
      if (
        profile.communityEvidenceIds.some(id => {
          const author = messageById.get(id)?.memberId;
          return !author || author === member.id;
        })
      )
        throw new Error(
          `members.${member.id}.profile.communityEvidenceIds 应引用其他成员的评价`,
        );
    }
  }
  const base = calculateBase({
    group: { ...file.group, avatar: readAvatar(file.group.avatar) },
    period: file.period,
    roster: file.members.map(m => ({
      id: m.id,
      name: m.name,
      avatar: readAvatar(m.avatar),
    })),
    messages: file.messages,
  });
  const profiles = new Map(file.members.map(m => [m.id, m.profile]));
  for (const member of file.members)
    if (member.profile?.status === 'ready' && !member.profile.roast)
      throw new Error(
        `members.${member.id}.profile：status 为 ready 时必须提供 roast 毒舌评价`,
      );
  for (const m of base.members)
    if (profiles.get(m.id)?.status === 'ready' && m.stats.textMessages < 5)
      throw new Error(
        `members.${m.id}.profile：不足 5 条文字发言或引用回复，画像应为 null`,
      );
  const dailyReports = file.extensions?.dailyReports;
  if (dailyReports) {
    const dates = new Set<string>();
    const datedMessages = new Map<string, Evidence[]>();
    for (const message of file.messages) {
      if (!message.time) continue;
      const date = message.time.slice(0, 10);
      const rows = datedMessages.get(date) || [];
      rows.push(message);
      datedMessages.set(date, rows);
    }
    for (const day of dailyReports) {
      const path = `extensions.dailyReports.${day.date}`;
      if (dates.has(day.date)) throw new Error(`${path}：日期重复`);
      dates.add(day.date);
      const rows = datedMessages.get(day.date);
      if (!rows?.length) throw new Error(`${path}：当天没有消息`);
      const dailyProfiles = new Map(
        day.memberProfiles.map(p => [p.memberId, p]),
      );
      if (dailyProfiles.size !== day.memberProfiles.length)
        throw new Error(`${path}.memberProfiles：成员 ID 重复`);
      for (const memberId of dailyProfiles.keys())
        if (!ids.has(memberId))
          throw new Error(`${path}.memberProfiles：成员 ${memberId} 不存在`);
      try {
        materializeAnalysisFile({
          ...file,
          reportId: `${file.reportId}::${day.date}`,
          period: { start: day.date, end: day.date, label: day.date },
          messages: rows,
          members: file.members.map(m => ({
            ...m,
            profile: dailyProfiles.get(m.id) || null,
          })),
          summary: day.summary,
          topics: day.topics,
          moments: day.moments,
          tasks: day.tasks,
          hotWords: day.hotWords,
          extensions: undefined,
        });
      } catch (error) {
        throw new Error(
          `${path}：${error instanceof Error ? error.message : '日报无效'}`,
        );
      }
    }
  }
  const report: GroupReport = {
    ...base,
    evidence: file.messages,
    reportId: file.reportId,
    generatedAt: file.generatedAt,
    analysis: {
      ...base.analysis,
      model: file.analysis.model,
      source: 'imported_report',
      notes: [
        ...new Set([
          ...file.analysis.notes,
          '榜单、统计、互动关系与热词次数由前端按消息明细计算。',
        ]),
      ],
    },
    members: base.members.map(m => ({
      ...m,
      profile: profiles.get(m.id) || null,
    })),
    summary: file.summary,
    topics: file.topics,
    moments: file.moments,
    tasks: file.tasks,
    hotWords: wordCounts(file.hotWords, base.evidence),
    extensions: {
      ...file.extensions,
      [SYSTEM_KEY]: file.messages.filter(m => m.type === 'system'),
    },
  };
  return validateReport(report);
}

// 旧版仍可读；对可从原文复算的数据统一采用前端结果。
export function recalculateLegacyReport(input: unknown): GroupReport {
  const report = validateReport(input);
  const base = calculateBase({
    group: report.group,
    period: report.period,
    roster: report.members.map(({ id, name, avatar }) => ({
      id,
      name,
      avatar,
    })),
    messages: report.evidence.filter(m => m.type !== 'system'),
  });
  return validateReport({
    ...report,
    stats: {
      ...base.stats,
      rawMessages: base.stats.totalMessages + report.stats.systemMessages,
      systemMessages: report.stats.systemMessages,
    },
    members: base.members.map(m => ({
      ...m,
      profile: report.members.find(p => p.id === m.id)?.profile || null,
    })),
    rankings: base.rankings,
    activity: base.activity,
    network: base.network,
    hotWords: wordCounts(report.hotWords, base.evidence),
  });
}

export function reportToAnalysisFile(
  report: GroupReport,
): AnalysisFile | GroupReport {
  const stored = report.extensions?.[SYSTEM_KEY];
  const systems = Array.isArray(stored)
    ? stored.filter((m): m is Evidence => !!m && m.type === 'system')
    : report.evidence.filter(m => m.type === 'system');
  // 旧版未保留系统原文时继续按旧格式下载，避免捏造原记录。
  if (systems.length !== report.stats.systemMessages) return report;
  const extensions = { ...report.extensions };
  delete extensions[SYSTEM_KEY];
  const candidate = analysisFileSchema.safeParse({
    schemaVersion: '2.0.0',
    reportId: report.reportId,
    generatedAt: report.generatedAt,
    timezone: report.timezone,
    group: report.group,
    period: report.period,
    analysis: { model: report.analysis.model, notes: report.analysis.notes },
    members: report.members.map(({ stats: _stats, ...m }) => m),
    messages: [
      ...report.evidence.filter(m => m.type !== 'system'),
      ...systems,
    ].sort(
      (a, b) =>
        (a.time || '').localeCompare(b.time || '') || a.id.localeCompare(b.id),
    ),
    summary: report.summary,
    topics: report.topics,
    moments: report.moments,
    tasks: report.tasks,
    hotWords: report.hotWords.map(({ count: _count, ...w }) => w),
    ...(Object.keys(extensions).length ? { extensions } : {}),
  });
  // 旧版画像不符合更严格的 v2 约定时，继续下载原格式，避免丢失分析内容。
  return candidate.success ? candidate.data : report;
}
