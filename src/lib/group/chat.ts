import {
  type Evidence,
  type GroupReport,
  type SemanticResult,
  validateReport,
} from './reportSchema';

export type NormalizedChat = {
  group: GroupReport['group'];
  period: GroupReport['period'];
  messages: Evidence[];
  roster: { id: string; name: string; avatar: string | null }[];
};
type AnyObject = Record<string, any>;
const TYPE_LABELS: Record<Evidence['type'], string> = {
  text: '文本',
  reply: '引用回复',
  emoji: '表情包',
  image: '图片',
  video: '视频',
  share: '分享',
  location: '位置',
  pat: '拍一拍',
  system: '系统',
  other: '其他',
};
const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
const tag = (xml: string, name: string) =>
  decode(
    xml.match(
      new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`),
    )?.[1] || '',
  ).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
const meaningfulName = (s: unknown, fallback: string) =>
  typeof s === 'string' && s.trim() && !/^(null|undefined)$/i.test(s.trim())
    ? s.trim()
    : fallback;
export function readAvatar(value: unknown): string | null {
  if (value && typeof value === 'object') {
    const data = value as AnyObject;
    const base64 = data.data_base64 ?? data.base64;
    if (typeof base64 === 'string') {
      const mime = data.mime_type || data.mimeType || 'image/jpeg';
      return readAvatar(`data:${mime};base64,${base64}`);
    }
    return readAvatar(data.url ?? data.src);
  }
  if (typeof value !== 'string' || value.length >= 500000) return null;
  if (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value))
    return value;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? value
      : null;
  } catch {
    return null;
  }
}
const avatarFrom = (data: AnyObject, sender = false) => {
  const candidates = sender
    ? [data.sender_avatar, data.senderAvatar, data.sender_avatar_url]
    : [
        data.avatar,
        data.avatar_url,
        data.avatarUrl,
        data.headimgurl,
        data.head_img_url,
      ];
  for (const value of candidates) {
    const avatar = readAvatar(value);
    if (avatar) return avatar;
  }
  return null;
};

export function normalizeChat(
  input: unknown,
  name = '未命名群聊',
): NormalizedChat {
  if (!input || typeof input !== 'object')
    throw new Error('聊天记录应为 JSON 对象或消息数组。');
  const root = input as AnyObject;
  const raw: AnyObject[] = Array.isArray(input)
    ? input
    : (root.messages ?? root.items);
  if (!Array.isArray(raw) || !raw.length)
    throw new Error('找不到 messages / items 数组，或聊天记录为空。');
  if (raw.length > 20000)
    throw new Error('单份聊天记录最多支持 20,000 条，请按日期拆分。');
  const roster: NormalizedChat['roster'] = [];
  const sourceIds = new Map<string, string>();
  const names = new Map<string, string>();
  const add = (key: string, label: unknown, avatar: string | null = null) => {
    if (!sourceIds.has(key)) {
      const id = `member_${String(roster.length + 1).padStart(3, '0')}`;
      const display = meaningfulName(label, `群友 ${roster.length + 1}`);
      roster.push({ id, name: display, avatar });
      sourceIds.set(key, id);
      names.set(display, id);
    } else if (avatar) {
      const existing = roster.find(p => p.id === sourceIds.get(key));
      if (existing && !existing.avatar) existing.avatar = avatar;
    }
    return sourceIds.get(key)!;
  };
  if (Array.isArray(root.participants))
    for (const p of root.participants)
      if (p && typeof p === 'object')
        add(String(p.wxid || p.id || p.name), p.name, avatarFrom(p));
  for (const m of raw) {
    if (!m || typeof m !== 'object')
      throw new Error('messages 中存在非对象记录。');
    const key = String(
      m.sender ?? m.memberId ?? m.senderId ?? m.sender_name ?? m.name ?? '',
    );
    if (key && m.msg_type !== 10000 && m.type !== 'system')
      add(
        key,
        m.sender_name ?? m.name ?? m.sender_display_name ?? key,
        avatarFrom(m, true) ||
          avatarFrom(m) ||
          readAvatar(root.sender_avatars?.[key] ?? root.senderAvatars?.[key]),
      );
  }
  const messages: Evidence[] = raw.map((m, index) => {
    const c = typeof m.content === 'object' && m.content ? m.content : {};
    const key = String(
      m.sender ?? m.memberId ?? m.senderId ?? m.sender_name ?? m.name ?? '',
    );
    let type: Evidence['type'] = 'other';
    let body = '';
    let replyToMemberId: string | null = null;
    if ('Text' in c) {
      type = 'text';
      body = String(c.Text);
    } else if ('Quote' in c) {
      type = 'reply';
      body = String(c.Quote.reply_text || '');
      const xml =
        String(c.Quote.raw_xml || '')
          .split('<refermsg>')[1]
          ?.split('</refermsg>')[0] || '';
      replyToMemberId =
        sourceIds.get(tag(xml, 'chatusr')) ||
        names.get(String(c.Quote.refer_sender || '')) ||
        null;
    } else if ('System' in c || m.msg_type === 10000 || m.type === 'system') {
      type = 'system';
      body = String(c.System || m.text || '系统消息');
    } else if ('Emoji' in c || m.msg_type === 47) {
      type = 'emoji';
      body = '[表情包]';
    } else if ('Image' in c || m.msg_type === 3) {
      type = 'image';
      body = '[图片]';
    } else if ('Video' in c || 'ChannelVideo' in c || m.msg_type === 43) {
      type = 'video';
      body = '[视频]';
    } else if ('Pat' in c) {
      type = 'pat';
      body = tag(String(c.Pat.raw_xml || ''), 'title') || '[拍一拍]';
    } else if ('Link' in c || 'AppGeneric' in c) {
      type = 'share';
      body = String(
        c.Link?.title ||
          c.AppGeneric?.title ||
          tag(String(c.AppGeneric?.raw_xml || ''), 'title') ||
          '[分享]',
      );
    } else if ('Location' in c || m.msg_type === 48) {
      type = 'location';
      body = '[位置]';
    } else if (typeof m.text === 'string' || typeof m.content === 'string') {
      const supported = Object.keys(TYPE_LABELS);
      type = supported.includes(m.type) ? m.type : 'text';
      body = String(m.text ?? m.content);
      replyToMemberId = sourceIds.get(String(m.replyToMemberId || '')) || null;
    } else body = `[${TYPE_LABELS[type]}]`;
    let time: string | null = null;
    if (
      typeof m.time === 'string' &&
      /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(m.time)
    )
      time = m.time.replace('T', ' ').slice(0, 19);
    else if (Number.isFinite(m.create_time))
      time = new Date((m.create_time + 8 * 3600) * 1000)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');
    return {
      id: `msg_${String(index + 1).padStart(5, '0')}`,
      memberId:
        type === 'system' || type === 'pat' ? null : sourceIds.get(key) || null,
      time,
      type,
      text: body.split(String.fromCharCode(0)).join('').slice(0, 10000),
      replyToMemberId,
    };
  });
  const dates = messages
    .map(m => m.time?.slice(0, 10))
    .filter((d): d is string => Boolean(d))
    .sort();
  const start = dates[0] || null;
  const end = dates[dates.length - 1] || null;
  const inlineAvatar = root.group?.avatar ?? root.group?.avatar_url;
  const avatar = readAvatar(inlineAvatar) || readAvatar(root.group?.avatar_url);
  return {
    group: {
      id: String(root.group?.chatroom_id || root.group?.id || 'uploaded_group'),
      name: meaningfulName(root.group?.name, name),
      avatar,
      memberCount:
        Number.isInteger(root.group?.memberCount) && root.group.memberCount >= 0
          ? root.group.memberCount
          : null,
    },
    period: {
      start,
      end,
      label: start
        ? start === end
          ? start
          : `${start} — ${end}`
        : '未提供时间',
    },
    messages,
    roster,
  };
}

export function parseChatText(text: string, groupName: string): NormalizedChat {
  const messages: {
    sender: string;
    sender_name: string;
    text: string;
    time: string | null;
  }[] = [];
  for (const line of text.split(/\r?\n/).filter(l => l.trim())) {
    const match = line.match(
      /^(?:(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?)\s+)?([^:：]{1,80})[:：]\s*(.*)$/,
    );
    if (!match)
      throw new Error(
        `无法识别这一行：${line.slice(0, 60)}。请使用「姓名：聊天内容」格式，可在前面加日期时间。`,
      );
    messages.push({
      sender: match[2].trim(),
      sender_name: match[2].trim(),
      text: match[3],
      time: match[1]
        ? `${match[1]}${match[1].length === 16 ? ':00' : ''}`
        : null,
    });
  }
  return normalizeChat({ group: { name: groupName }, messages }, groupName);
}

export function calculateBase(
  chat: NormalizedChat,
): Omit<GroupReport, 'summary' | 'topics' | 'moments' | 'tasks' | 'hotWords'> {
  const valid = chat.messages.filter(m => m.type !== 'system');
  const textual = (m: Evidence) => ['text', 'reply'].includes(m.type);
  const memberMap = new Map(chat.roster.map(p => [p.id, p]));
  const members: GroupReport['members'] = chat.roster.map(p => {
    const messages = valid.filter(m => m.memberId === p.id);
    const texts = messages.filter(textual);
    const textCharacters = texts.reduce((s, m) => s + [...m.text].length, 0);
    return {
      ...p,
      stats: {
        messages: messages.length,
        textMessages: texts.length,
        textCharacters,
        emojiMessages: messages.filter(m => m.type === 'emoji').length,
        imageMessages: messages.filter(m => m.type === 'image').length,
        shareMessages: messages.filter(m => m.type === 'share').length,
        replies: messages.filter(m => m.type === 'reply').length,
        receivedReplies: valid.filter(
          m => m.replyToMemberId === p.id && m.memberId && m.memberId !== p.id,
        ).length,
        nightMessages: messages.filter(
          m => m.time && Number(m.time.slice(11, 13)) < 6,
        ).length,
        morningMessages: messages.filter(
          m =>
            m.time &&
            Number(m.time.slice(11, 13)) >= 6 &&
            Number(m.time.slice(11, 13)) < 9,
        ).length,
        averageTextLength: texts.length
          ? Number((textCharacters / texts.length).toFixed(1))
          : 0,
      },
      profile: null,
    };
  });
  const hourly = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    messages: valid.filter(m => m.time && Number(m.time.slice(11, 13)) === hour)
      .length,
  }));
  const dayMap = new Map<string, Evidence[]>();
  for (const m of valid)
    if (m.time) {
      const d = m.time.slice(0, 10);
      dayMap.set(d, [...(dayMap.get(d) || []), m]);
    }
  const daily = [...dayMap]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, records]) => ({
      date,
      messages: records.length,
      activeMembers: new Set(records.map(m => m.memberId).filter(Boolean)).size,
    }));
  const typeCounts = new Map<Evidence['type'], number>();
  for (const m of valid)
    typeCounts.set(m.type, (typeCounts.get(m.type) || 0) + 1);
  const timestamps = valid
    .flatMap(m =>
      m.time ? [Date.parse(`${m.time.replace(' ', 'T')}+08:00`)] : [],
    )
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  const peak = hourly.reduce(
    (a, b) => (b.messages > a.messages ? b : a),
    hourly[0],
  );
  const definitions = [
    [
      'messages',
      '话痨榜',
      '按有明确发送者的非系统消息数排名；拍一拍不计入个人发言。',
      '条',
      'messages',
    ],
    [
      'emoji',
      '表情包富翁',
      '按独立表情包消息数排名，不把文字中的 Emoji 当表情包消息。',
      '条',
      'emojiMessages',
    ],
    [
      'share',
      '分享达人',
      '按链接与应用分享消息数排名，引用回复不计入分享。',
      '条',
      'shareMessages',
    ],
    [
      'night',
      '深夜战神',
      '按当地时间 00:00—05:59 的消息数排名。',
      '条',
      'nightMessages',
    ],
    [
      'morning',
      '早起选手',
      '按当地时间 06:00—08:59 的消息数排名。',
      '条',
      'morningMessages',
    ],
    ['reply', '接话达人', '按明确引用回复的发送次数排名。', '次', 'replies'],
    [
      'received',
      '互动中心',
      '按其他成员明确引用回复的次数排名；不是性格评分。',
      '次',
      'receivedReplies',
    ],
    ['image', '群摄影师', '按图片消息数排名。', '张', 'imageMessages'],
    [
      'long',
      '长文选手',
      '至少发送 5 条文本或引用回复，按平均文本字符数排名。',
      '字/条',
      'averageTextLength',
    ],
  ];
  const rankings: GroupReport['rankings'] = definitions.map(
    ([id, title, description, unit, key]) => {
      const ranked = members
        .filter(
          m =>
            (id !== 'long' || m.stats.textMessages >= 5) &&
            m.stats[key as keyof typeof m.stats] > 0,
        )
        .sort(
          (a, b) =>
            b.stats[key as keyof typeof b.stats] -
              a.stats[key as keyof typeof a.stats] || a.id.localeCompare(b.id),
        );
      let rank = 1;
      return {
        id,
        title,
        description,
        unit,
        source: 'statistics',
        entries: ranked.map((m, i) => {
          const value = m.stats[key as keyof typeof m.stats];
          if (i && value !== ranked[i - 1].stats[key as keyof typeof m.stats])
            rank = i + 1;
          return {
            rank,
            memberId: m.id,
            value,
            evidenceIds: valid
              .filter(e => {
                if (id === 'received')
                  return (
                    e.replyToMemberId === m.id &&
                    e.memberId !== null &&
                    e.memberId !== m.id
                  );
                if (e.memberId !== m.id) return false;
                if (id === 'emoji') return e.type === 'emoji';
                if (id === 'share') return e.type === 'share';
                if (id === 'image') return e.type === 'image';
                if (id === 'reply') return e.type === 'reply';
                if (id === 'long') return textual(e);
                if (id === 'night')
                  return e.time !== null && Number(e.time.slice(11, 13)) < 6;
                if (id === 'morning')
                  return (
                    e.time !== null &&
                    Number(e.time.slice(11, 13)) >= 6 &&
                    Number(e.time.slice(11, 13)) < 9
                  );
                return true;
              })
              .slice(0, 3)
              .map(e => e.id),
          };
        }),
      };
    },
  );
  const edgeMap = new Map<string, number>();
  for (const m of valid)
    if (
      m.memberId &&
      m.replyToMemberId &&
      m.memberId !== m.replyToMemberId &&
      memberMap.has(m.replyToMemberId)
    ) {
      const key = `${m.memberId}|${m.replyToMemberId}`;
      edgeMap.set(key, (edgeMap.get(key) || 0) + 1);
    }
  return {
    schemaVersion: '1.0.0',
    reportId: `report_${Date.now()}`,
    generatedAt: new Date().toISOString(),
    timezone: 'Asia/Shanghai',
    group: chat.group,
    period: chat.period,
    analysis: {
      engine: 'ai',
      model: '待分析',
      source: 'uploaded_chat',
      sourceMessageCount: chat.messages.length,
      analyzedMessageCount: valid.length,
      notes: [
        '系统消息不计入总聊天消息；拍一拍保留为事件，未计入个人发言榜。',
        '画像仅反映当前时段的群聊表达和互动；不推断健康、身份、收入等未证实信息。',
        '图片、视频和表情包仅识别消息类型，本文件未提供可读取的媒体内容。',
      ],
    },
    stats: {
      rawMessages: chat.messages.length,
      totalMessages: valid.length,
      systemMessages: chat.messages.length - valid.length,
      unassignedMessages: valid.filter(m => !m.memberId).length,
      activeMembers: members.filter(m => m.stats.messages > 0).length,
      activeDays: daily.length || null,
      averageDailyMessages: daily.length
        ? Number((valid.length / daily.length).toFixed(1))
        : null,
      textCharacters: members.reduce((s, m) => s + m.stats.textCharacters, 0),
      peakHour: peak.messages
        ? { hour: peak.hour, count: peak.messages }
        : null,
      longestSilenceMinutes:
        timestamps.length > 1
          ? Math.round(
              Math.max(
                ...timestamps.slice(1).map((n, i) => n - timestamps[i]),
              ) / 60000,
            )
          : null,
    },
    members,
    rankings,
    activity: {
      daily,
      hourly,
      messageTypes: [...typeCounts]
        .map(([type, count]) => ({ type, label: TYPE_LABELS[type], count }))
        .sort((a, b) => b.count - a.count),
    },
    network: {
      method:
        '只统计明确引用回复，箭头由回复者指向被回复者；不把相邻发言视为互动。',
      edges: [...edgeMap]
        .map(([key, count]) => ({
          source: key.split('|')[0],
          target: key.split('|')[1],
          count,
        }))
        .sort((a, b) => b.count - a.count),
    },
    evidence: valid,
  };
}

export function assembleReport(
  chat: NormalizedChat,
  semantics: SemanticResult,
  model: string,
  source: GroupReport['analysis']['source'] = 'uploaded_chat',
): GroupReport {
  const base = calculateBase(chat);
  const validIds = new Set(base.evidence.map(e => e.id));
  const memberIds = new Set(base.members.map(m => m.id));
  if (
    new Set(semantics.memberProfiles.map(p => p.memberId)).size !==
    semantics.memberProfiles.length
  )
    throw new Error('AI 输出存在重复的成员画像');
  const keep = (values: string[]) => {
    for (const id of values)
      if (!validIds.has(id)) throw new Error(`AI 输出引用了不存在的原文 ${id}`);
    return values;
  };
  for (const p of semantics.memberProfiles)
    if (!memberIds.has(p.memberId))
      throw new Error(`AI 输出引用了不存在的成员 ${p.memberId}`);
  for (const t of semantics.topics)
    for (const id of t.memberIds)
      if (!memberIds.has(id))
        throw new Error(`AI 话题引用了不存在的成员 ${id}`);
  for (const t of semantics.tasks)
    if (t.ownerId !== null && !memberIds.has(t.ownerId))
      throw new Error(`AI 行动引用了不存在的成员 ${t.ownerId}`);
  const profiles = new Map(
    semantics.memberProfiles
      .filter(p => memberIds.has(p.memberId))
      .map(p => [
        p.memberId,
        {
          ...p,
          evidenceIds: keep(p.evidenceIds),
          communityEvidenceIds: keep(p.communityEvidenceIds),
          traits: p.traits.map(t => ({
            ...t,
            evidenceIds: keep(t.evidenceIds),
          })),
        },
      ]),
  );
  const result: GroupReport = {
    ...base,
    analysis: { ...base.analysis, model, source },
    summary: {
      ...semantics.summary,
      keyTakeaways: semantics.summary.keyTakeaways.map(t => ({
        ...t,
        evidenceIds: keep(t.evidenceIds),
      })),
    },
    topics: semantics.topics.map(t => ({
      ...t,
      memberIds: t.memberIds.filter(id => memberIds.has(id)),
      evidenceIds: keep(t.evidenceIds),
    })),
    moments: semantics.moments.map(t => ({
      ...t,
      evidenceIds: keep(t.evidenceIds),
    })),
    tasks: semantics.tasks.map(t => ({
      ...t,
      ownerId: t.ownerId && memberIds.has(t.ownerId) ? t.ownerId : null,
      evidenceIds: keep(t.evidenceIds),
    })),
    members: base.members.map(m => ({
      ...m,
      profile: m.stats.textMessages >= 5 ? profiles.get(m.id) || null : null,
    })),
    hotWords: semantics.hotWords
      .map(w => ({
        text: w.text,
        count: base.evidence
          .filter(m => ['text', 'reply'].includes(m.type))
          .reduce((s, m) => s + (m.text.split(w.text).length - 1), 0),
        evidenceIds: keep(w.evidenceIds),
      }))
      .filter(w => w.count > 0),
  };
  return validateReport(result);
}
