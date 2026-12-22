import type { AnalysisFile } from './analysisSchema';

export function analysisExample(
  groupName = '示例群',
  date = '2026-12-18',
  endDate = date,
): AnalysisFile {
  const message = (
    id: string,
    hour: string,
    text: string,
    memberId: string | null = 'm1',
    type: AnalysisFile['messages'][number]['type'] = 'text',
    replyToMemberId: string | null = null,
  ) => ({
    id,
    memberId,
    time: `${Number(id.slice(1)) >= 4 ? endDate : date} ${hour}:00`,
    type,
    text,
    replyToMemberId,
  });
  const sample: AnalysisFile = {
    schemaVersion: '2.0.0',
    reportId: `sample_${date}${endDate !== date ? `_${endDate}` : ''}`,
    generatedAt: `${endDate}T19:00:00+08:00`,
    timezone: 'Asia/Shanghai',
    group: {
      id: 'group_demo',
      name: groupName,
      avatar: 'A',
      memberCount: null,
    },
    period: {
      start: date,
      end: endDate,
      label: endDate === date ? date : `${date} — ${endDate}`,
    },
    analysis: {
      model: '示例模型',
      notes: ['结构示例，正式输出请替换为真实内容。'],
    },
    members: [
      {
        id: 'm1',
        name: '群友甲',
        avatar: 'A',
        profile: {
          memberId: 'm1',
          status: 'ready',
          label: 'E 型组织者',
          description:
            '讨论跑步安排，表达直接，主动发起并推动大家定时间；在本次聊天中表现出偏外向、偏计划、愿意承担组织角色的沟通倾向。',
          roast: {
            label: '群内排期总监',
            description:
              '五条消息四个安排，跑步群差点被你开成项目周会，控制欲比配速还稳定。',
            evidenceIds: ['e1', 'e3', 'e4', 'e5'],
          },
          traits: [
            {
              label: '主动组织',
              description: '提出一起跑步并约定时间。',
              evidenceIds: ['e4', 'e5'],
            },
            {
              label: '偏计划型',
              description: '不只聊想法，还把见面时间定到明早7点。',
              evidenceIds: ['e5'],
            },
          ],
          interests: ['跑步'],
          communicationStyle: ['直接', '主动推进'],
          communityView: null,
          communityEvidenceIds: [],
          confidence: 'low',
          evidenceIds: ['e3', 'e4', 'e5'],
        },
      },
      { id: 'm2', name: '群友乙', avatar: 'A', profile: null },
    ],
    messages: [
      message('e1', '00:30', '跑步计划'),
      message('e2', '06:30', '早上好'),
      message('e3', '09:00', '周末跑步吗'),
      message('e4', '10:00', '一起跑步'),
      message('e5', '18:00', '明早7点见'),
      message('e6', '18:01', '同意', 'm2', 'reply', 'm1'),
      message('e7', '18:02', '群公告', null, 'system'),
    ],
    summary: {
      headline: '一起跑步，时间敲定',
      overview: '群友讨论跑步，约定明早7点见。',
      mood: '轻松积极',
      showoffAward: null,
      keyTakeaways: [
        {
          title: '明早集合',
          content: '见面时间为7点。',
          evidenceIds: ['e5', 'e6'],
        },
      ],
    },
    topics: [
      {
        id: 't1',
        title: '跑步安排',
        summary: '讨论一起跑步。',
        keywords: ['跑步'],
        memberIds: ['m1', 'm2'],
        evidenceIds: ['e3', 'e5', 'e6'],
      },
    ],
    moments: [
      {
        id: 'h1',
        title: '约定时间',
        description: '明早7点见。',
        kind: 'decision',
        evidenceIds: ['e5', 'e6'],
      },
    ],
    tasks: [
      {
        id: 'a1',
        title: '明早跑步',
        description: '7点集合。',
        ownerId: 'm1',
        status: 'confirmed',
        evidenceIds: ['e5', 'e6'],
      },
    ],
    hotWords: [{ text: '跑步', evidenceIds: ['e1', 'e3', 'e4'] }],
  };
  if (endDate !== date) {
    sample.extensions = {
      dailyReports: [
        {
          date,
          summary: {
            headline: '聊起跑步计划',
            overview: '从问好聊到周末跑步。',
            mood: '轻松',
            showoffAward: null,
            keyTakeaways: [],
          },
          topics: [
            {
              id: 'day_t1',
              title: '跑步计划',
              summary: '讨论周末跑步。',
              keywords: ['跑步'],
              memberIds: ['m1'],
              evidenceIds: ['e1', 'e3'],
            },
          ],
          moments: [],
          tasks: [],
          hotWords: [{ text: '跑步', evidenceIds: ['e1', 'e3'] }],
          memberProfiles: [],
        },
        {
          date: endDate,
          summary: { ...sample.summary },
          topics: [
            {
              ...sample.topics[0],
              id: 'day_t2',
              evidenceIds: ['e4', 'e5', 'e6'],
            },
          ],
          moments: [{ ...sample.moments[0], id: 'day_h2' }],
          tasks: [{ ...sample.tasks[0], id: 'day_a2' }],
          hotWords: [{ text: '跑步', evidenceIds: ['e4'] }],
          memberProfiles: [],
        },
      ],
    };
  }
  return sample;
}

// 顶层保持分行，嵌套对象紧凑排版；是可 JSON.parse 的完整样例。
export function analysisExampleText(
  groupName?: string,
  date?: string,
  endDate?: string,
) {
  const sample = analysisExample(groupName, date, endDate);
  return `{
${Object.entries(sample)
  .map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`)
  .join(',\n')}
}`;
}
