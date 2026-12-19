const fs = require('node:fs');
const path = require('node:path');
const {
  materializeAnalysisFile,
  reportToAnalysisFile,
} = require('../.cache/group-schema/analysisFile.js');
const characters = require('./demo/mingCharacters.cjs');
const dates = ['2026-12-18'];
const messages = [];
const code = name => `ming_${name}`;
const avatar = name =>
  `data:image/webp;base64,${fs.readFileSync(path.join(__dirname, '../src/assets/ming', `${name}.webp`)).toString('base64')}`;
function add(day, hour, member, text, type = 'text', target = null) {
  const id = `ming_${day.replaceAll('-', '')}_${String(messages.length + 1).padStart(4, '0')}`;
  const row = {
    id,
    memberId: member,
    time: `${day} ${hour}:00`,
    type,
    text,
    replyToMemberId: target,
  };
  messages.push(row);
  return row;
}
const hours = ['07:05', '09:00', '11:00', '15:00', '19:00', '23:30'];
for (const [d, day] of dates.entries()) {
  add(
    day,
    '06:40',
    null,
    '群公告：此群为《大明王朝1566》人物原创虚构演示，不是电视剧原台词。',
    'system',
  );
  for (let round = 0; round < 6; round++) {
    for (const [index, c] of characters.entries()) {
      const [h, m] = hours[round].split(':').map(Number);
      const minute = h * 60 + m + index;
      const time = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
      const reply = index > 0 && (index + round) % 3 === 1;
      add(
        day,
        time,
        code(c[0]),
        c[9 + d][round],
        reply ? 'reply' : 'text',
        reply ? code(characters[(index + 14) % 15][0]) : null,
      );
    }
  }
  const media = [
    ['yanshifan', 'emoji', '[表情包]'],
    ['hemaocai', 'emoji', '[表情包]'],
    ['zhengmichang', 'image', '[图片]'],
    ['zhangjuzheng', 'share', '账簿模板：来源、去向、经手、凭据'],
    ['huzongxian', 'location', '[位置]'],
    ['shenyishi', 'other', '[文件]'],
    ['lvfang', 'video', '[视频]'],
  ];
  media.forEach(([who, type, text], n) =>
    add(day, `13:${String(10 + n).padStart(2, '0')}`, code(who), text, type),
  );
  add(day, '13:20', null, '[拍一拍]', 'pat');
  [
    'hairui',
    'xujie',
    'zhangjuzheng',
    'gaogong',
    'huzongxian',
    'zhaozhenji',
    'shenyishi',
  ].forEach((who, n) =>
    add(day, `11:${35 + n}`, code(who), '先把账对上，百姓的饭先吃上。'),
  );
  [
    ['jiajing', 4],
    ['lvfang', 3],
    ['hairui', 2],
  ].forEach(([who, count]) => {
    for (let n = 0; n < count; n++)
      add(
        day,
        `00:${String(10 + n * 3).padStart(2, '0')}`,
        code(who),
        who === 'jiajing'
          ? '朕再看一眼粮款预算，明早看账簿。'
          : who === 'hairui'
            ? '口粮和粮款再核对一遍，不能把缺口漏掉。'
            : '夜深了，先核对完这一笔就歇眼。',
      );
  });
  add(
    day,
    '18:20',
    code('lvfang'),
    '张居正把账簿写得清楚，胡宗宪也把前线粮款说得具体。',
  );
  add(
    day,
    '18:22',
    code('xujie'),
    '海瑞追问口粮很直接，这个问题值得逐项回答。',
  );
}
messages.sort(
  (a, b) => a.time.localeCompare(b.time) || a.id.localeCompare(b.id),
);
function own(who, day) {
  return messages.filter(
    m =>
      m.memberId === code(who) &&
      ['text', 'reply'].includes(m.type) &&
      (!day || m.time.startsWith(day)),
  );
}
function profile(c, day) {
  const rows = own(c[0], day);
  if (rows.length < 5) return null;
  const community = messages.find(
    m =>
      (!day || m.time.startsWith(day)) &&
      m.memberId !== code(c[0]) &&
      m.type === 'text' &&
      m.text.includes(
        `${c[1]}${c[0] === 'hairui' ? '追问' : c[0] === 'zhangjuzheng' ? '把账簿' : c[0] === 'huzongxian' ? '也把' : ''}`,
      ) &&
      ['hairui', 'zhangjuzheng', 'huzongxian'].includes(c[0]),
  );
  const evidence = rows.slice(0, 6).map(m => m.id);
  return {
    memberId: code(c[0]),
    status: 'ready',
    label: c[2],
    description: `围绕${c[5]}发言，表现出${c[3]}与${c[4]}的沟通倾向；表达习惯是${c[6]}。这是虚构聊天中的角色画像。`,
    roast: {
      label: {
        jiajing: '已读圣旨制造机',
        hairui: '空话拆迁队',
        yansong: '稳妥包装大师',
        yanshifan: '进度条承包商',
        xujie: '群聊静音按钮',
        zhangjuzheng: '朝廷Excel总监',
        gaogong: '限时抢答裁判',
        huzongxian: '全群兜底总管',
        zhaozhenji: '纪要铺垫大师',
        shenyishi: '雄心价格标注员',
        lvfang: '朝会恒温器',
        yangjinshui: '三重口径门禁',
        zhengmichang: '待核实钉子户',
        hemaocai: '收到护身符持有人',
        lishizhen: '玄学单元格终结者',
      }[c[0]],
      description: c[day === dates[0] ? 7 : 8],
      evidenceIds: evidence,
    },
    traits: [
      {
        label: c[3],
        description: `用具体问题推动${c[5]}的讨论。`,
        evidenceIds: evidence.slice(0, 3),
      },
      {
        label: c[4],
        description: `以${c[6]}的方式回应其他角色。`,
        evidenceIds: evidence.slice(3, 6),
      },
    ],
    interests: c[5].split('与'),
    communicationStyle: c[6].split('、'),
    communityView: community ? community.text : null,
    communityEvidenceIds: community ? [community.id] : [],
    confidence: 'medium',
    evidenceIds: evidence,
  };
}
function semantic(day) {
  const scope = messages.filter(m => !day || m.time.startsWith(day));
  const evidence = (ids, needle) =>
    scope
      .filter(
        m =>
          ids.includes(m.memberId) &&
          ['text', 'reply'].includes(m.type) &&
          (!needle || m.text.includes(needle)),
      )
      .slice(0, 8)
      .map(m => m.id);
  const prefix = day ? `day_${day}` : 'period';
  const topics = [
    [
      '改稻为桑：先缓一缓',
      '桑田进度与口粮保障产生分歧，讨论转向先保赈济、再核收益。',
      ['改稻为桑', '口粮'],
      ['hairui', 'yanshifan', 'yansong', 'huzongxian'],
      '口粮',
    ],
    [
      '账簿大战：空格不是零',
      '张居正给出统一模板，徐阶拆分争议，郑泌昌和何茂才补交凭据。',
      ['账簿', '凭据'],
      ['zhangjuzheng', 'xujie', 'zhengmichang', 'hemaocai'],
      '账簿',
    ],
    [
      '粮款不能只有漂亮话',
      '嘉靖催数字，海瑞问落地，沈一石补上粮价和运费。',
      ['粮款', '预算'],
      ['jiajing', 'hairui', 'shenyishi'],
      '粮款',
    ],
    [
      '前线与县里都要有饭吃',
      '胡宗宪协调军需与赈济，提醒运输安排和统计口径同样关键。',
      ['前线', '赈济'],
      ['huzongxian', 'zhaozhenji', 'shenyishi'],
      '前线',
    ],
    [
      '药方不能替饭，浓茶不能替觉',
      '李时珍解释药方和作息，吕芳调停情绪，嘉靖仍在深夜看预算。',
      ['药方', '歇眼'],
      ['lishizhen', 'lvfang', 'jiajing'],
      '药方',
    ],
  ]
    .map(([title, summary, keywords, who, needle], n) => ({
      id: `${prefix}_topic_${n + 1}`,
      title,
      summary,
      keywords,
      memberIds: who.map(code),
      evidenceIds: evidence(who.map(code), needle),
    }))
    .filter(t => t.evidenceIds.length);
  const repeated = scope.filter(m => m.text === '先把账对上，百姓的饭先吃上。');
  const hairui = evidence([code('hairui')], '口粮');
  const template = evidence([code('zhangjuzheng')], '账簿');
  const sleep = evidence([code('lishizhen')], '药方');
  const moments = [
    {
      id: `${prefix}_moment_1`,
      title: '百姓不能吃方案',
      description: '海瑞把讨论从纸面收益拉回眼前口粮。',
      kind: 'quote',
      evidenceIds: hairui.slice(0, 2),
    },
    {
      id: `${prefix}_moment_2`,
      title: '账簿终于有了统一模板',
      description: '讨论从争措辞转向核凭据与负责人。',
      kind: 'decision',
      evidenceIds: template.slice(0, 3),
    },
    {
      id: `${prefix}_moment_3`,
      title: '七位角色集体接话',
      description: '“先把账对上，百姓的饭先吃上。”成为群内共同回应。',
      kind: 'event',
      evidenceIds: repeated.slice(0, 7).map(m => m.id),
    },
    {
      id: `${prefix}_moment_4`,
      title: '药方也有专业边界',
      description: '李时珍提醒剂量要复核，药方不能代替吃饭与休息。',
      kind: 'quote',
      evidenceIds: sleep.slice(0, 2),
    },
  ];
  const taskWords =
    day === dates[0]
      ? ['明早九点', '我负责模板', '我负责前线']
      : ['我确认今天', '十七点交总表', '我确认协调粮运'];
  const tasks = [
    ['核对口粮与名单', '核对粮仓、口粮缺口与赈济名单。', 'hairui'],
    ['整理统一账簿', '按统一模板汇总，未核实项单列。', 'zhangjuzheng'],
    ['核对粮运安排', '协调前线与赈济粮运，补充路线和凭据。', 'huzongxian'],
  ]
    .map(([title, description, who], n) => ({
      id: `${prefix}_task_${n + 1}`,
      title,
      description,
      ownerId: code(who),
      status: 'confirmed',
      evidenceIds: evidence([code(who)], taskWords[n]),
    }))
    .filter(t => t.evidenceIds.length);
  const hotWords = [
    '账簿',
    '口粮',
    '粮款',
    '改稻为桑',
    '赈济',
    '凭据',
    '前线',
    '药方',
    '核实',
    '收到',
  ]
    .map(text => ({
      text,
      evidenceIds: scope
        .filter(
          m => ['text', 'reply'].includes(m.type) && m.text.includes(text),
        )
        .slice(0, 5)
        .map(m => m.id),
    }))
    .filter(w => w.evidenceIds.length);
  return {
    summary: {
      headline:
        day === dates[0] ? '桑田先缓，饭碗先保' : '把账对上，把饭发下去',
      overview:
        day === dates[0]
          ? '嘉靖追问预算，海瑞坚持先保口粮，严世蕃紧盯桑田进度。讨论从改稻为桑转到核账与赈济：张居正给模板，徐阶拆争议，胡宗宪补前线缺口。入夜大家又聊到药方与歇眼，七位角色用同一句话把议题拉回百姓的饭。'
          : '两天的朝会被开成了项目群：桑田收益与眼前口粮产生分歧，核账成了共同抓手。嘉靖催结果，海瑞催落地，张居正统一模板，胡宗宪协调前线，沈一石核算运费。群里最终把赈济、账簿和粮运拆成三件明确约定；药方与作息则由李时珍把住专业边界。',
      mood: '严肃较真 · 暗潮接梗',
      keyTakeaways: [
        {
          title: '口粮先行',
          content: '先保眼前口粮，桑田收益另行核算。',
          evidenceIds: hairui.slice(0, 3),
        },
        {
          title: '账簿统一',
          content: '按统一模板核凭据，空格不当作零。',
          evidenceIds: template.slice(0, 3),
        },
        {
          title: '专业分工',
          content: '粮运看路线与成本，药方看用途与复核。',
          evidenceIds: [
            ...evidence([code('huzongxian')], '前线').slice(0, 2),
            ...sleep.slice(0, 2),
          ],
        },
      ],
    },
    topics,
    moments,
    tasks,
    hotWords,
  };
}
const members = characters.map(c => ({
  id: code(c[0]),
  name: c[1],
  avatar: avatar(c[0]),
  profile: profile(c, dates[0]),
}));
const file = {
  schemaVersion: '2.0.0',
  reportId: 'ming-dynasty-1566-20261218-mock-v2',
  generatedAt: '2026-12-20T09:00:00+08:00',
  timezone: 'Asia/Shanghai',
  group: {
    id: 'ming-dynasty-1566',
    name: '大明王朝1566',
    avatar: avatar('group'),
    memberCount: 15,
  },
  period: {
    start: dates[0],
    end: dates[0],
    label: dates[0],
  },
  analysis: {
    model: '原创 Mock 编剧与分析',
    notes: [
      '所有角色聊天与评价为原创虚构演示，不是电视剧原台词或历史事实。',
      '头像为原创明代人物插画；媒体消息只提供类型占位。',
      '统计、榜单、互动关系和热词次数由网页根据消息计算。',
    ],
  },
  members,
  messages,
  ...semantic(dates[0]),
  extensions: {
    demo: true,
    dailyReports: dates.map(date => ({
      date,
      ...semantic(date),
      memberProfiles: characters.map(c => profile(c, date)).filter(Boolean),
    })),
  },
};
const report = materializeAnalysisFile(file);
fs.writeFileSync(
  path.join(__dirname, '../src/data/groupReport.json'),
  `${JSON.stringify(file, null, 2)}\n`,
);
fs.mkdirSync(path.join(__dirname, '../examples'), { recursive: true });
fs.writeFileSync(
  path.join(__dirname, '../examples/大明王朝1566.json'),
  `${JSON.stringify(reportToAnalysisFile(report), null, 2)}\n`,
);
fs.mkdirSync(path.join(__dirname, '../public'), { recursive: true });
fs.writeFileSync(
  path.join(__dirname, '../public/大明王朝1566.json'),
  JSON.stringify(reportToAnalysisFile(report)),
);
console.log(
  JSON.stringify({
    members: members.length,
    messages: messages.length,
    profiles: members.filter(m => m.profile).length,
    days: report.activity.daily,
    types: report.activity.messageTypes.map(t => t.type),
    bytes: fs.statSync(path.join(__dirname, '../examples/大明王朝1566.json'))
      .size,
  }),
);
