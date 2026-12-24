import type { Evidence, GroupMember, GroupReport } from './reportSchema';

export type FilmMember = Pick<GroupMember, 'id' | 'name' | 'avatar'>;
export const wishes = [
  '先生，我知天高任鸟飞，也知话说三遍淡如水，人生南北多歧路，君向潇湘我向秦。只是这人生冗长…… 一想到以后此后不会再相逢，内心难免失落。人生路漫长，我想我们应该不会再见了。从此山高路远，我都祝福你。',
  '祝我最美的家人身体健康，万事如意，发东南西北旋风财，顺风顺水顺财神，朝朝暮暮有人疼，黄金铺满地、八方来财，早日成为社会精英、行业中流砥柱，事业一路长虹、前程似锦，开上保时捷，住进大平层，实现财富自由，随时随地环游世界，长生不老，永远不死。',
  '愿你每次说「到家了」，另一头都有人回一句「好」。',
  '愿你点的半糖刚好甜，选的西瓜一拍就对。',
  '祝你赶得上末班车，也舍得为一场好看的晚霞走慢一点。',
  '愿你每次掀开锅盖，都有人拿着碗在旁边等。',
  '祝你有空睡个回笼觉，醒来早餐还热着。',
  '愿你口袋里常有零钱，路上总有想买的烤红薯。',
  '愿你发出去的冷笑话，总有一个人慢半拍笑出声。',
  '祝你的耳机线自己解开，周五的下午自己快进。',
  '愿你拍糊的照片里，也能认出当时笑得最开心的自己。',
  '愿你说「改天见」之后，真的能约到同一张饭桌。',
  '祝你每次抢红包，手速都比家里的网速快一点。',
  '愿你的假期比闹钟先到，快乐比未读消息还多。',
  '愿每一趟出门都带对伞；没带的时候，正好有人同路。',
  '祝你买到的每袋薯片，最后一片都特别大。',
  '愿你能放心说「今天有点累」，也等得到一句「那就歇会儿」。',
  '祝你在平平常常的星期二，也能收到一件值得往群里发的小事。',
  '愿你每年翻到这张合影，都还叫得出大家的昵称。',
  '祝你在下一场大合照里，刚好睁着眼，刚好笑得甜。',
] as const;

// 带偏移的 ISO 时间统一到上海；无偏移的报告时间本身就是上海本地时间。
function localStamp(value: string | null) {
  if (!value) return null;
  if (/[zZ]$|[+-]\d\d:\d\d$/.test(value)) {
    const t = Date.parse(value.replace(' ', 'T'));
    return Number.isFinite(t) ? new Date(t + 28800000).toISOString().slice(0, 19).replace('T', ' ') : null;
  }
  const m = /^(\d{4}-\d\d-\d\d)[ T]([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(value);
  return m ? m[1] + ' ' + m[2] + ':' + m[3] + ':' + (m[4] || '00') : null;
}

export function indexFilm(report: GroupReport) {
  const rows = report.evidence.flatMap(msg => {
    const stamp = localStamp(msg.time);
    return msg.type !== 'system' && stamp ? [{ msg, stamp }] : [];
  });
  const years = [...new Set(rows.map(row => row.stamp.slice(0, 4)))].sort().reverse();
  return { rows, years };
}

export function filmStats(report: GroupReport, index: ReturnType<typeof indexFilm>, year: string) {
  const hours = Array<number>(24).fill(0);
  const dates = new Set<string>();
  const ids = new Set<string>();
  let first: { msg: Evidence; stamp: string } | null = null;
  for (const row of index.rows) {
    if (row.stamp.slice(0, 4) !== year || ids.has(row.msg.id)) continue;
    ids.add(row.msg.id);
    dates.add(row.stamp.slice(0, 10));
    hours[Number(row.stamp.slice(11, 13))]++;
    if (!first || row.stamp < first.stamp) first = row;
  }
  const orderedDays = [...dates].sort();
  const peakCount = Math.max(...hours);
  const peaks = hours.flatMap((n, h) => n && n === peakCount ? [h] : []);
  const topics = report.topics.map(t => ({
    title: t.title, count: new Set(t.evidenceIds.filter(id => ids.has(id))).size,
  })).filter(t => t.count).sort((a, b) => b.count - a.count).slice(0, 3);
  return { first, hours, peaks, peakCount, topics, count: ids.size, days: dates.size,
    start: orderedDays[0], end: orderedDays[orderedDays.length - 1] };
}
export type FilmStats = ReturnType<typeof filmStats>;

export function assignWishes(members: FilmMember[], random = Math.random) {
  let bag: string[] = [];
  return members.map(member => {
    if (!bag.length) {
      bag = [...wishes];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    return { member, text: bag.pop()! };
  });
}
export type Letter = ReturnType<typeof assignWishes>[number];

export const chapters = ['序幕', '信号', '声场', '群像', '共祝', '片尾'] as const;
export function wallLayout(width: number, height: number, size: number) {
  const compact = width < 650;
  const columns = Math.max(2, Math.min(size > 60 ? 12 : 9, Math.floor((width - (compact ? 32 : 80)) / (compact ? 57 : 68))));
  const rows = Math.max(1, Math.min(6, Math.floor((height - (compact ? 175 : 150)) / (compact ? 65 : 74))));
  return { columns, rows, capacity: columns * rows };
}
export function makeFrames(size: number, capacity: number) {
  const pages = [1, 1, 1, Math.max(1, Math.ceil(size / Math.max(1,capacity))), 2, 1];
  return pages.flatMap((total, chapter) => Array.from({ length: total }, (_, page) => ({
    chapter, page, total, duration: [6500, 7400, 9200, size > 100 ? 3600 : 5100, 8700, 0][chapter],
  })));
}
export type FilmFrame = ReturnType<typeof makeFrames>[number];
export function drawBroadcast(random = Math.random): string[] {
  // 长祝词保留原文；片中署名统一为「我们」，全员同看，成员不是发信人。
  return [wishes[2 + Math.floor(random() * (wishes.length - 2))], wishes[Math.floor(random() * 2)]];
}

export function chorusLine(text: string) {
  if(text===wishes[0]) return '山高路远，愿大家去往各自喜欢的地方，也总有人等你们相聚。';
  if(text===wishes[1]) return '祝全群家人身体健康，朝朝暮暮有人疼，顺风顺水顺财神！';
  return text.replace(/^(愿|祝)你/, '$1大家');
}
