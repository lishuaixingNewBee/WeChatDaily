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
  return row;
}
add('00:01:00', null, '群公告：此群聊、人物关系和点评为虚构演示；李胖醒和借用《马大帅》角色名的亲戚们演一家人，亲属称呼按本群设定，对白不是电视剧台词。', 'system');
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
  ['matchmaking','刚提订婚，妈妈带来媒人的回话','李胖醒答应考虑订婚，玉芬转述姑娘没看上他。桂英还想问对象，最后答应不再去找媒人。','相亲、媒人、订婚','aunt proposal punchline noFollow slowmatch'],
  ['raise','涨薪先看房租，开心不用审批','余富贵涨薪先看房租。范德彪说该请客，被问谁掏钱后，改口自己买肉。','涨薪、房租、加班','raise workload salaryPrivacy feast pork'],
  ['car','新车有掌声，也有停车账单','钢子把实价、月供和没排上的车位都说明白，范德彪删掉了虚高的报价。','提车、月供、停车','car monthly bill roundUp correctCar ride'],
  ['home','收藏夹里有房，出租屋还在漏水','马大帅承认只看了朝向，没算外甥的通勤。买房没定，漏水先找维修师傅、借水盆。','买房、通勤、漏水','home favorites choice commute basin maPeer leak'],
  ['school','数学卷归孩子，焦虑归大人','“别人家孩子”又成了参照，小翠要求别晒卷子；妈妈同意先一起找做题卡点。','数学、报班、成绩','score screenshot contest comparison review'],
  ['dinner','周六只接菜，不接人生任务','大姨把话收回，不在饭桌继续问相亲；大家把话题转成接人、椅子和收桌。','家宴、分工、边界','lunch boundary chairs cleanup closing'],
];
// 每条画像结论都绑定本人确实说过的文字。找不到或含糊地匹配多条时，要求编者修订。
const peerViews = {
  jianguo: ['李胖醒说大舅送盆比发楼盘链接有用，认可他解决漏水的实际帮助。', 'maPeer'],
  zhiqiang: ['桂英拿找西装的事回敬他，叫他别抢着主持别人的婚事。', 'fanPeer'],
  guifen: ['马大帅认为桂英问得急，是怕李胖醒以后没人照应。', 'auntView'],
  kai: ['婷婷觉得钢子实在：问月供就讲月供，问搭车就报时间。', 'kaiView'],
};
const members = memberSources.map(source => {
  const { key, name, label, description, interests, traits, roast } = source;
  const id = memberId(key);
  const member = { id, name, avatar: avatar(key), profile: null };
  const own = messages.filter(row => row.memberId === id && readable(row));
  if (own.length < 5 || !traits || !roast) return member;
  function cite(quote) {
    const match = own.filter(row => row.text.includes(quote));
    if (match.length !== 1) throw new Error(name + ' 的引文缺失或不唯一：' + quote);
    return match[0].id;
  }
  const annotated = item => ({
    label: item.label, description: item.description,
    evidenceIds: [...new Set(item.quotes.map(cite))],
  });
  const supportedTraits = traits.map(annotated);
  const supportedRoast = annotated(roast);
  const evidenceIds = [...new Set(supportedTraits.flatMap(t => t.evidenceIds).concat(supportedRoast.evidenceIds))];
  const peer = peerViews[key];
  member.profile = {
    memberId: id, status: 'ready', label, description,
    roast: supportedRoast, traits: supportedTraits, interests,
    communicationStyle: source.communicationStyle,
    communityView: peer?.[0] ?? null, communityEvidenceIds: peer ? evidence(peer[1]) : [],
    confidence: 'medium', evidenceIds,
  };
  return member;
});
const summary = {
  headline: '喜事归谁，谁有发言权',
  overview: '李胖醒一早点头想订婚，玉芬给媒人打的那通电话却带回了女方的意思。钢子提了十六万八的车，范德彪差点替他报成二十来万；马大帅劝买房，才发现自己只看过客厅，没问过外甥在哪儿上班。晚上小翠没让试卷进群，桂英也撤了饭桌上的相亲追问。周六谁买肉、谁接人，倒是人人给了准话。',
  mood: '起哄、较劲、自嘲、体谅',
  showoffAward: {
    memberId: memberId('zhiqiang'),
    reason: '外甥涨薪，他先亮出“饭店我熟”；钢子买车，他又差点把十六万八报成二十来万。这排场，一半靠嘴添的。',
    evidenceIds: evidence('feast roundUp correctCar'),
  },
  keyTakeaways: [
    { title: '一桌人愿意，也替不了姑娘点头', content: '李胖醒的“合适”问的是家里人的意见；玉芬转述的才是当事人的答复。桂英最后把饭桌上的追问收了回去。', evidenceIds: evidence('proposal punchline noFollow boundary') },
    { title: '体面有人代报，月供没人代还', content: '钢子报实价十六万八，范德彪承认差点转成二十来万。多出来的三万二，一分也没进钢子的口袋。', evidenceIds: evidence('bill roundUp carCompare correctCar') },
    { title: '接水的盆比看房链接管用', content: '马大帅从问买不买改成问在哪儿上班，李胖醒真正接下的是水盆。小翠也说得清要什么：帮她看题，别把卷子传一圈。', evidenceIds: evidence('commute basin maPeer score review') },
  ],
};
const topics = matters.map(([key, title, description, keywords, refs]) => ({
  id: 'family_topic_' + key, title, summary: description,
  keywords: keywords.split('、'),
  memberIds: [...new Set(sceneMessages.get(key).map(m => m.memberId))],
  evidenceIds: evidence(refs),
}));
const moments = [
  ['invite',`我：“${anchors.get('proposal').text}”`,`我妈：“${anchors.get('punchline').text}”`,'quote','proposal punchline'],
  ['car','朋友圈没发的两件事','家人追问后，钢子自己报出月供两千四，也承认地库车位还没排上。','event','car monthly bill'],
  ['score','分数是学习的截屏','小翠不愿晒卷子，李胖醒用一句话把考试结果和人的价值拆开。','quote','score screenshot'],
  ['dinner','家宴不考人生进度','大姨明确不在饭桌提相亲，群里转而确认周末分工。','decision','lunch boundary chairs cleanup closing'],
].map(([key, title, description, kind, refs]) => ({
  id: 'family_moment_' + key, title, description, kind, evidenceIds: evidence(refs),
}));
const tasks = [
  ['pork','家宴的锅包肉由范德彪买肉','原先说让涨薪的人请客，改成自己买肉在家里吃。','zhiqiang'],
  ['basin','给李胖醒带接水盆','马大帅周六带过去，李胖醒回复说正需要。','jianguo'],
  ['ride','周六十点到地铁口接人','到地铁口接两位家人，一起去参加家宴。','kai'],
  ['review','周日一起复盘两道数学题','先和小翠找卡点，再决定要不要问老师。','min'],
  ['chairs','借两把折叠椅','周六十点半把椅子送到。','zhiqiang'],
  ['drinks','家宴饮料补缺','先看剩下的一箱可乐，再买饮料，避免重复。','jianmin'],
  ['boxes','备好打包盒','家宴剩菜打包用，由小云负责。','jia'],
  ['cleanup','饭后收桌','买垃圾袋，饭后负责收桌。','jun'],
].map(([key, title, description, who]) => ({
  id: 'family_task_' + key, title, description, ownerId: memberId(who), status: 'confirmed', evidenceIds: evidence(key),
}));
const hotWords = ['对象','媒人','订婚','工资','月供','买房','漏水','卷子','周六','一件一件来']
  .map(text => ({
    text, evidenceIds: messages.filter(m => readable(m) && m.text.includes(text)).slice(0, 12).map(m => m.id),
  }));
const semantic = { summary, topics, moments, tasks, hotWords };
const file = {
  schemaVersion: '2.0.0', reportId: 'family-together-20261221-demo-v3',
  generatedAt: date + 'T23:30:00+08:00', timezone: 'Asia/Shanghai',
  group: {
    id: 'family-together-demo', name: '相亲相爱一家人', avatar: avatar('group'),
    memberCount: members.length,
  },
  period: { start: date, end: date, label: date },
  analysis: {
    model: 'ChatGPT（虚构群聊示例）',
    notes: [
      '“我”是李胖醒，其余 19 位家人借用《马大帅》系列角色名。“我妈”是玉芬。亲属关系、当日对白和点评均为本示例创作，不代表电视剧剧情或演员本人。',
      '群头像与“我”（李胖醒）的头像保留用户指定的图片。其余 19 张头像裁自《马大帅》系列真人剧照。聊天和点评指向虚构家人，与剧中人物和演员无关。每张剧照的出处和原图链接见 extensions.avatarCredits。',
      '画像只使用当天本人的文字和明确回复；发言不足五条或证据不足不画像。群友评价单列并引用评价人的原话。',
      '图片消息仅保留类型占位，不推断画面内容；统计和榜单由网页根据对白计算。',
    ],
  },
  members, messages, ...semantic,
  extensions: {
    demo: true,
    avatarCredits: credits,
    familyRelations: Object.fromEntries(memberSources.map(m => [memberId(m.key), m.relation])),
    dailyReports: [{ date, ...semantic, memberProfiles: members.flatMap(m => m.profile ? [m.profile] : []) }],
  },
};
const report = materializeAnalysisFile(file);
fs.writeFileSync(path.join(root, 'examples', demoFile), JSON.stringify(file, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'public', demoFile), JSON.stringify(file));
console.log(JSON.stringify({ group: report.group.name, members: members.length, messages: messages.length, profiles: members.filter(m => m.profile).length }));
