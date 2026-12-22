const fs = require('node:fs');
const path = require('node:path');
const { materializeAnalysisFile } = require('../.cache/group-schema/analysisFile.js');
const memberSources = require('./demo/familyMembers.cjs');
const scenes = require('./demo/familyScenes.cjs');
const credits = require('./demo/familyAvatarCredits.json');

const root = path.join(__dirname, '..');
const date = '2026-12-21';
const demoFile = '相亲相爱一家人.json';
const memberId = key => 'family_' + key;
const avatar = key => 'data:image/webp;base64,' +
  fs.readFileSync(path.join(root, 'src/assets/family', key + '.webp')).toString('base64');
const messages = [];
const anchors = new Map();
const messageById = new Map();
const sceneMessages = new Map();
const readable = row => row.type === 'text' || row.type === 'reply';

function add(time, who, text, type, target = null) {
  const row = {
    id: 'family_20261221_' + String(messages.length + 1).padStart(4, '0'),
    memberId: who === null ? null : memberId(who),
    time: date + ' ' + time,
    type, text, replyToMemberId: target === null ? null : memberId(target),
  };
  messages.push(row);
  messageById.set(row.id, row);
  return row;
}
add('00:01:00', null, '群公告：此群聊、人物关系和点评为虚构演示；公众人物肖像只作头像素材，不代表本人发言。', 'system');
for (const [time, scene, lines] of scenes) {
  const [hour, minute] = time.split(':').map(Number);
  sceneMessages.set(scene, lines.map((line, i) => {
    const [speaker, body] = line.split('|');
    const [who, target = null] = speaker.split('>');
    const [text, key] = body.split('#');
    const minutes = hour * 60 + minute + Math.floor((i * 49 + i % 3 * 13) / 60);
    const at = [Math.floor(minutes / 60), minutes % 60, (i * 49 + i % 3 * 13) % 60]
      .map(n => String(n).padStart(2, '0')).join(':');
    const type = target ? 'reply' : text.startsWith('[图片]') ? 'image' : text.startsWith('[表情包]') ? 'emoji' : 'text';
    const row = add(at, who, text, type, target);
    if (key) {
      if (anchors.has(key)) throw new Error('重复的原文锚点：' + key);
      anchors.set(key, row);
    }
    return row;
  }));
}

function evidence(keys) {
  return keys.split(' ').map(key => {
    const row = anchors.get(key);
    if (!row) throw new Error('找不到原文锚点：' + key);
    return row.id;
  });
}
const matters = [
  ['matchmaking','一句“有没有对象”，问出了两种关心','大姨追问牵线的进度，胖醒用闹钟接梗，也说清了见面要由自己决定。','相亲、对象、照应','aunt busy care alarm slowmatch'],
  ['raise','涨薪先看房租，开心不用审批','李俊刚涨薪就去看房租；家人有的劝他知足，也有人提醒：开心一下不用先证明涨得够多。','涨薪、房租、加班','raise workload'],
  ['car','新车有掌声，也有停车账单','表哥发了交车照，群里问到真实月供、停车和接人，最后敲定周六地铁口碰头。','提车、月供、停车','car monthly future ride'],
  ['home','收藏夹里有房，出租屋还在漏水','长辈看重稳定，晚辈担心通勤和现金流。大话题暂时没定，漏水先联系人修。','买房、通勤、漏水','home favorites choice leak'],
  ['school','数学卷归孩子，焦虑归大人','“别人家孩子”又成了参照，悦悦要求别晒卷子；妈妈同意先一起找做题卡点。','数学、报班、成绩','score screenshot comparison review'],
  ['dinner','周六只接菜，不接人生任务','大姨把话收回，不在饭桌继续问相亲；大家把话题转成接人、椅子和收桌。','家宴、分工、边界','boundary chairs cleanup closing'],
];
const members = memberSources.map(([key, name, role, description, roastLabel, roastDescription, first, second, interests, refs]) => {
  const id = memberId(key);
  const own = messages.filter(m => m.memberId === id && readable(m)).map(m => m.id);
  const cited = refs ? evidence(refs) : own;
  const evidenceIds = [...new Set([...cited, ...own])].slice(0, 8);
  return {
    id, name, avatar: avatar(key),
    profile: {
      memberId: id, status: 'ready', label: role, description,
      roast: { label: roastLabel, description: roastDescription, evidenceIds },
      traits: [
        { label: first, description: messageById.get(evidenceIds[0]).text, evidenceIds: evidenceIds.slice(0, 3) },
        { label: second, description: messageById.get(evidenceIds.at(-1)).text, evidenceIds: evidenceIds.slice(-3) },
      ],
      interests: interests.split('、'), communicationStyle: [first, second],
      communityView: null, communityEvidenceIds: [],
      confidence: 'medium', evidenceIds,
    },
  };
});
const summary = {
  headline: '饭可以续，题不加考',
  overview: '早上大姨追问相亲进度，李胖醒拿每天都叫他起床的闹钟当“现任”；中午表哥晒新车，漏在朋友圈外的月供被问了出来。聊涨薪、买房和孩子数学时，一句“别人家”总能把关心推成比较。到晚上，大姨答应不在饭桌再问对象，表姐忙着找人修漏水，大家开始分椅子、分菜、分接送。谁都没把谁的人生劝明白，倒把周六这顿饭安排明白了。',
  mood: '热闹、好笑，有点扎心，最后留了分寸',
  keyTakeaways: [
    { title: '好意可以表达，日程别代签', content: '胖醒承认大姨担心他，仍把见不见面的决定留给自己；大姨最终答应不再在饭桌上提。', evidenceIds: evidence('care slowmatch boundary') },
    { title: '比较只看照片，过日子得看账单', content: '涨薪、提车和买房听起来像喜报，可房租、月供、停车和通勤才是每天重复发生的事。', evidenceIds: evidence('raise monthly future choice') },
    { title: '帮忙时，先问当事人需要什么', content: '比催买房更急的是修屋顶，比发卷子更有效的是问孩子卡在哪两道题。', evidenceIds: evidence('leak score review') },
  ],
};
const topics = matters.map(([key, title, description, keywords, refs]) => ({
  id: 'family_topic_' + key, title, summary: description,
  keywords: keywords.split('、'),
  memberIds: [...new Set(sceneMessages.get(key).map(m => m.memberId))],
  evidenceIds: evidence(refs),
}));
const moments = [
  ['alarm','闹钟被官宣了','大姨追问对象，胖醒把按时叫他起床的闹钟封为现任。','quote','aunt alarm'],
  ['car','朋友圈没发的两件事','新车交付照之外，表哥坦白说出了月供和还在排队的地库位。','event','car newcar monthly future'],
  ['score','分数是学习的截屏','悦悦不愿晒卷子，胖醒用一句话把考试结果和人的价值拆开。','quote','score screenshot'],
  ['dinner','家宴不考人生进度','大姨明确不在饭桌提相亲，群里转而确认周末分工。','decision','boundary chairs cleanup closing'],
].map(([key, title, description, kind, refs]) => ({
  id: 'family_moment_' + key, title, description, kind, evidenceIds: evidence(refs),
}));
const tasks = [
  ['ride','周六十点到地铁口接人','到地铁口接两位家人，一起去参加家宴。','kai'],
  ['review','周日一起复盘两道数学题','先和悦悦找卡点，再决定要不要问老师。','min'],
  ['chairs','借两把折叠椅','周六十点半把椅子送到。','zhiqiang'],
  ['cleanup','饭后收桌','买垃圾袋，饭后负责收桌。','jun'],
].map(([key, title, description, who]) => ({
  id: 'family_task_' + key, title, description, ownerId: memberId(who), status: 'confirmed', evidenceIds: evidence(key),
}));
const hotWords = ['对象','闹钟','加薪','月供','停车','买房','漏水','卷子','周六','一件一件来']
  .map(text => ({
    text, evidenceIds: messages.filter(m => readable(m) && m.text.includes(text)).slice(0, 12).map(m => m.id),
  }));
const semantic = { summary, topics, moments, tasks, hotWords };
const file = {
  schemaVersion: '2.0.0', reportId: 'family-together-20261221-demo-v2',
  generatedAt: date + 'T23:30:00+08:00', timezone: 'Asia/Shanghai',
  group: {
    id: 'family-together-demo', name: '相亲相爱一家人', avatar: avatar('group'),
    memberCount: members.length,
  },
  period: { start: date, end: date, label: date },
  analysis: {
    model: '原创虚构对白与群聊分析',
    notes: [
      '这是虚构家族群演示，不是实际微信聊天记录；名字、人物关系、发言与点评均为虚构。',
      '群头像与李胖醒头像来自用户提供的图片。其余为公开许可的明星或前互联网公司 CEO 肖像，仅作头像素材，不代表本人身份、言论或背书。裁切与压缩后的肖像沿用原许可，署名见 extensions.avatarCredits。',
      '图片消息只保留类型与情境说明；统计和榜单由网页根据对白计算。',
    ],
  },
  members, messages, ...semantic,
  extensions: {
    demo: true,
    avatarCredits: credits,
    dailyReports: [{ date, ...semantic, memberProfiles: members.map(m => m.profile) }],
  },
};
const report = materializeAnalysisFile(file);
fs.writeFileSync(path.join(root, 'examples', demoFile), JSON.stringify(file, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'public', demoFile), JSON.stringify(file));
console.log(JSON.stringify({ group: report.group.name, members: members.length, messages: messages.length, profiles: members.length }));
