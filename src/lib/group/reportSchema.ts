import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';

const count = z.number().int().nonnegative();
const text = z.string();
const ids = z.array(z.string().min(1));
const nullableDate = z.string().date().nullable();
const messageType = z.enum([
  'text',
  'reply',
  'emoji',
  'image',
  'video',
  'share',
  'location',
  'pat',
  'system',
  'other',
]);
export const evidenceSchema = z
  .object({
    id: z.string().min(1),
    memberId: z.string().nullable(),
    time: z.string().nullable(),
    type: messageType,
    text,
    replyToMemberId: z.string().nullable(),
  })
  .strict();
const memberStatsSchema = z
  .object({
    messages: count,
    textMessages: count,
    textCharacters: count,
    emojiMessages: count,
    imageMessages: count,
    shareMessages: count,
    replies: count,
    receivedReplies: count,
    nightMessages: count,
    morningMessages: count,
    averageTextLength: z.number().nonnegative(),
  })
  .strict();
export const roastSchema = z
  .object({
    label: z.string().min(1),
    description: z.string().min(1),
    evidenceIds: ids.min(1),
  })
  .strict();
export const profileSchema = z
  .object({
    memberId: z.string().min(1),
    status: z.enum(['ready', 'insufficient']),
    label: text,
    description: text,
    roast: roastSchema.nullable().optional(),
    traits: z.array(
      z.object({ label: text, description: text, evidenceIds: ids }).strict(),
    ),
    interests: z.array(text),
    communicationStyle: z.array(text),
    communityView: text.nullable(),
    communityEvidenceIds: ids,
    confidence: z.enum(['high', 'medium', 'low']),
    evidenceIds: ids,
  })
  .strict();
export const summarySchema = z
  .object({
    headline: text,
    overview: text,
    mood: text,
    showoffAward: z.object({
      memberId: z.string().min(1),
      reason: z.string().trim().min(1).max(80),
      evidenceIds: ids.min(2).max(4),
    }).strict().nullable().optional().catch(null),
    keyTakeaways: z.array(
      z.object({ title: text, content: text, evidenceIds: ids }).strict(),
    ),
  })
  .strict();
export const topicSchema = z
  .object({
    id: z.string().min(1),
    title: text,
    summary: text,
    keywords: z.array(text),
    memberIds: ids,
    evidenceIds: ids,
  })
  .strict();
export const momentSchema = z
  .object({
    id: z.string().min(1),
    title: text,
    description: text,
    kind: z.enum(['quote', 'event', 'decision']),
    evidenceIds: ids,
  })
  .strict();
export const taskSchema = z
  .object({
    id: z.string().min(1),
    title: text,
    description: text,
    ownerId: z.string().nullable(),
    status: z.enum(['proposed', 'confirmed']),
    evidenceIds: ids,
  })
  .strict();
export const semanticSchema = z
  .object({
    summary: summarySchema,
    topics: z.array(topicSchema),
    moments: z.array(momentSchema),
    memberProfiles: z.array(profileSchema),
    hotWords: z.array(
      z.object({ text: z.string().min(1), evidenceIds: ids }).strict(),
    ),
    tasks: z.array(taskSchema),
  })
  .strict();
export type SemanticResult = z.infer<typeof semanticSchema>;

export const reportSchema = z
  .object({
    schemaVersion: z.literal('1.0.0'),
    reportId: z.string().min(1),
    generatedAt: z.string().datetime({ offset: true }),
    timezone: z.literal('Asia/Shanghai'),
    group: z
      .object({
        id: z.string().min(1),
        name: z.string().min(1),
        avatar: text.nullable(),
        memberCount: count.nullable(),
      })
      .strict(),
    period: z
      .object({ start: nullableDate, end: nullableDate, label: text })
      .strict(),
    analysis: z
      .object({
        engine: z.literal('ai'),
        model: z.string().min(1),
        source: z.enum(['provided_chat', 'uploaded_chat', 'imported_report']),
        sourceMessageCount: count,
        analyzedMessageCount: count,
        notes: z.array(text),
      })
      .strict(),
    stats: z
      .object({
        rawMessages: count,
        totalMessages: count,
        systemMessages: count,
        unassignedMessages: count,
        activeMembers: count,
        activeDays: count.nullable(),
        averageDailyMessages: z.number().nonnegative().nullable(),
        textCharacters: count,
        peakHour: z
          .object({ hour: z.number().int().min(0).max(23), count })
          .strict()
          .nullable(),
        longestSilenceMinutes: z.number().nonnegative().nullable(),
      })
      .strict(),
    summary: summarySchema,
    topics: z.array(topicSchema),
    moments: z.array(momentSchema),
    tasks: z.array(taskSchema),
    members: z.array(
      z
        .object({
          id: z.string().min(1),
          name: z.string().min(1),
          avatar: text.nullable(),
          stats: memberStatsSchema,
          profile: profileSchema.nullable(),
        })
        .strict(),
    ),
    rankings: z.array(
      z
        .object({
          id: z.string().min(1),
          title: text,
          description: text,
          unit: text,
          source: z.literal('statistics'),
          entries: z.array(
            z
              .object({
                rank: z.number().int().positive(),
                memberId: z.string().min(1),
                value: z.number().nonnegative(),
                evidenceIds: ids,
              })
              .strict(),
          ),
        })
        .strict(),
    ),
    activity: z
      .object({
        daily: z.array(
          z
            .object({
              date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
              messages: count,
              activeMembers: count,
            })
            .strict(),
        ),
        hourly: z.array(
          z
            .object({ hour: z.number().int().min(0).max(23), messages: count })
            .strict(),
        ),
        messageTypes: z.array(
          z.object({ type: messageType, label: text, count }).strict(),
        ),
      })
      .strict(),
    hotWords: z.array(
      z.object({ text: z.string().min(1), count, evidenceIds: ids }).strict(),
    ),
    network: z
      .object({
        method: text,
        edges: z.array(
          z
            .object({
              source: z.string().min(1),
              target: z.string().min(1),
              count: count,
            })
            .strict(),
        ),
      })
      .strict(),
    evidence: z.array(evidenceSchema),
    extensions: z.record(z.unknown()).optional(),
  })
  .strict();
export type GroupReport = z.infer<typeof reportSchema>;
export type GroupMember = GroupReport['members'][number];
export type Evidence = z.infer<typeof evidenceSchema>;
export const jsonSchema = zodToJsonSchema(reportSchema, {
  name: 'GroupChatReport',
  target: 'jsonSchema7',
  $refStrategy: 'root',
});
export const semanticJsonSchema = zodToJsonSchema(semanticSchema, {
  name: 'ChatSemantics',
  target: 'jsonSchema7',
});

function issueDescription(issue: z.ZodIssue) {
  if (issue.code === 'invalid_type')
    return issue.received === 'undefined'
      ? '缺少必填字段'
      : `字段类型应为 ${issue.expected}，当前为 ${issue.received}`;
  if (issue.code === 'invalid_literal')
    return `字段必须为 ${JSON.stringify(issue.expected)}`;
  if (issue.code === 'invalid_enum_value')
    return `字段必须是 ${issue.options.join(' / ')} 之一`;
  if (issue.code === 'unrecognized_keys')
    return `存在协议未定义字段：${issue.keys.join('、')}；扩展内容请放入 extensions`;
  if (issue.code === 'invalid_string')
    return '字符串格式不符合协议，请检查日期或时间格式';
  if (issue.code === 'too_small')
    return `数值或内容少于允许的最小值 ${issue.minimum}`;
  if (issue.code === 'too_big')
    return `数值或内容超过允许的最大值 ${issue.maximum}`;
  return issue.message;
}

export function validateReport(input: unknown): GroupReport {
  const result = reportSchema.safeParse(input);
  if (!result.success)
    throw new Error(
      result.error.issues
        .slice(0, 6)
        .map(i => `${i.path.join('.') || 'root'}：${issueDescription(i)}`)
        .join('\n'),
    );
  const report = result.data;
  const memberIds = new Set(report.members.map(m => m.id));
  const evidenceIds = new Set(report.evidence.map(m => m.id));
  const seen = (values: string[], label: string) => {
    if (new Set(values).size !== values.length)
      throw new Error(`${label} 中存在重复 ID`);
  };
  seen(
    report.members.map(m => m.id),
    'members',
  );
  seen(
    report.evidence.map(m => m.id),
    'evidence',
  );
  seen(
    report.rankings.map(m => m.id),
    'rankings',
  );
  seen(
    report.topics.map(m => m.id),
    'topics',
  );
  seen(
    report.moments.map(m => m.id),
    'moments',
  );
  seen(
    report.tasks.map(m => m.id),
    'tasks',
  );
  const checkMembers = (values: (string | null)[], path: string) => {
    for (const id of values)
      if (id !== null && !memberIds.has(id))
        throw new Error(`${path} 引用了不存在的成员 ${id}`);
  };
  const checkEvidence = (values: string[], path: string) => {
    for (const id of values)
      if (!evidenceIds.has(id))
        throw new Error(`${path} 引用了不存在的原文 ${id}`);
  };
  for (const e of report.evidence)
    checkMembers([e.memberId, e.replyToMemberId], `evidence.${e.id}`);
  for (const t of report.topics) {
    checkMembers(t.memberIds, `topics.${t.id}`);
    checkEvidence(t.evidenceIds, `topics.${t.id}`);
  }
  for (const item of [
    ...report.summary.keyTakeaways,
    ...report.moments,
    ...report.tasks,
    ...report.hotWords,
  ])
    checkEvidence(item.evidenceIds, '分析内容');
  for (const item of report.tasks)
    checkMembers([item.ownerId], 'tasks.ownerId');
  for (const m of report.members)
    if (m.profile) {
      if (m.profile.memberId !== m.id)
        throw new Error(`members.${m.id}.profile.memberId 与成员 ID 不一致`);
      checkEvidence(
        [
          ...m.profile.evidenceIds,
          ...(m.profile.roast?.evidenceIds || []),
          ...m.profile.communityEvidenceIds,
          ...m.profile.traits.flatMap(t => t.evidenceIds),
        ],
        `members.${m.id}.profile`,
      );
      if (
        m.profile.roast?.evidenceIds.some(
          id => report.evidence.find(e => e.id === id)?.memberId !== m.id,
        )
      )
        throw new Error(`members.${m.id}.profile.roast 必须引用该成员的原文`);
    }
  for (const r of report.rankings)
    for (const e of r.entries) {
      checkMembers([e.memberId], `rankings.${r.id}`);
      checkEvidence(e.evidenceIds, `rankings.${r.id}`);
    }
  for (const r of report.rankings) {
    seen(
      r.entries.map(e => e.memberId),
      `rankings.${r.id}.entries`,
    );
    let rank = 1;
    r.entries.forEach((e, i) => {
      if (i && e.value > r.entries[i - 1].value)
        throw new Error(`rankings.${r.id}.entries 必须按 value 降序`);
      if (i && e.value !== r.entries[i - 1].value) rank = i + 1;
      if (e.rank !== rank)
        throw new Error(
          `rankings.${r.id}.entries.${i}.rank 应为 ${rank}（同分并列）`,
        );
    });
  }
  seen(
    report.activity.hourly.map(h => String(h.hour)),
    'activity.hourly',
  );
  seen(
    report.activity.daily.map(d => d.date),
    'activity.daily',
  );
  seen(
    report.activity.messageTypes.map(t => t.type),
    'activity.messageTypes',
  );
  for (const edge of report.network.edges)
    checkMembers([edge.source, edge.target], 'network');
  if (
    report.stats.rawMessages !==
    report.stats.totalMessages + report.stats.systemMessages
  )
    throw new Error(
      'stats.rawMessages 必须等于 totalMessages + systemMessages',
    );
  if (
    report.activity.messageTypes.reduce((a, b) => a + b.count, 0) !==
    report.stats.totalMessages
  )
    throw new Error('消息类型计数之和必须等于 stats.totalMessages');
  if (
    report.members.reduce((s, m) => s + m.stats.messages, 0) +
      report.stats.unassignedMessages !==
    report.stats.totalMessages
  )
    throw new Error('成员发言之和 + 未归属消息必须等于 totalMessages');
  if (
    report.stats.activeMembers !==
    report.members.filter(m => m.stats.messages > 0).length
  )
    throw new Error('activeMembers 必须等于至少发言一条的成员数');
  if (
    report.stats.textCharacters !==
    report.members.reduce((s, m) => s + m.stats.textCharacters, 0)
  )
    throw new Error('textCharacters 必须等于成员文本字符之和');
  if (report.stats.unassignedMessages > report.stats.totalMessages)
    throw new Error('unassignedMessages 不能超过 totalMessages');
  if (
    report.activity.hourly.reduce((s, h) => s + h.messages, 0) >
      report.stats.totalMessages ||
    report.activity.daily.reduce((s, d) => s + d.messages, 0) >
      report.stats.totalMessages
  )
    throw new Error('时段分布中的消息数不能超过 totalMessages');
  for (const m of report.members)
    if (
      m.stats.textMessages > m.stats.messages ||
      m.stats.emojiMessages +
        m.stats.imageMessages +
        m.stats.shareMessages +
        m.stats.textMessages >
        m.stats.messages
    )
      throw new Error(`members.${m.id}.stats 的分类计数不能超过个人发言数`);
  if (report.analysis.analyzedMessageCount > report.analysis.sourceMessageCount)
    throw new Error('AI 分析覆盖数不能大于源记录数');
  if (
    report.period.start &&
    report.period.end &&
    report.period.start > report.period.end
  )
    throw new Error('period.start 不能晚于 period.end');
  return report;
}

export const PROTOCOL_NOTES = [
  ['schemaVersion', '固定为 1.0.0；不兼容版本直接提示，不猜测字段。'],
  ['group / period', '群名称、头像、真实日期；未知人数和时间用 null。'],
  ['stats / activity', '系统消息单列；所有统计口径保持一致。'],
  [
    'summary / topics / moments',
    'AI 总结、话题、金句与事件；通过 evidenceIds 引用原文。',
  ],
  [
    'members',
    'id 是稳定身份键，name 是展示名；avatar 为真实图片链接或 Base64 图片，缺失用 null；画像不足可为 null 或 insufficient。',
  ],
  [
    'rankings',
    '数组定义榜单，entries 包含 rank、memberId、value；单位和公式写入榜单。',
  ],
  [
    'members[].profile.roast',
    '可选毒舌评价：label、description、evidenceIds；引用该成员原话。客观评价使用原 profile 字段，旧报告无需补字段即可导入。',
  ],
  [
    'network / hotWords',
    '明确引用形成互动边；热词由 AI 选择，出现次数核对原文。',
  ],
  ['evidence', '被引用的原文必须随报告提供；不需要网页读取原始导出文件。'],
];
