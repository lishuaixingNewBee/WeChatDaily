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
  ['matchmaking','订婚一句话，相亲当场反转','李胖醒松口愿意订婚，玉芬带回媒人的回话：姑娘不是哑巴，是没看上他。大姨还追问有没有对象。','催婚、相亲、订婚、媒人','aunt proposal punchline noFollow asksAgain'],
  ['raise','涨薪六百，房租涨三百','余富贵工资涨六百、到手五百三，房租要涨三百。范德彪起哄请客，被问谁掏钱才改口买肉。','涨薪、房租、请客、工资','raise rent salaryBoast feast pork'],
  ['car','提车十六万八，亲戚说二十万','钢子晒新车，被追问月供、保险和停车费；范德彪嘴上把车价抬高，被发票拆穿后只求留面子。','提车、月供、保险、停车','car roundUp bill cost ride'],
  ['home','客厅朝南，通勤一小时','马大帅劝外甥买房，才发现没问他在哪上班；李胖醒算完通勤和房租，决定先修好漏水的窗。','买房、通勤、房租、漏水','home commute south leak basin maPeer'],
  ['school','别人家孩子，比不完的亲戚','小翠数学考了六十八，刘经理搬出邻居孙子。婷婷点破比较的滋味，阿薇决定不晒卷子，只陪做两道题。','教育、成绩、补习班、攀比','score contest privacy review screenshot'],
  ['dinner','周六家宴，不接人生任务','大姨撤回相亲追问，一家人分头买肉、借椅子、收桌；李胖醒定下规矩：谁问收入、房子、对象，谁刷碗。','家宴、家务、边界、周六','lunch dinnerBoundary chairs cleanup closing'],
];
// 每条画像结论都绑定本人确实说过的文字。找不到或含糊地匹配多条时，要求编者修订。
const peerViews = {
  jianguo: ['李胖醒说大舅送盆比发楼盘链接实在，认可他解决了漏水这个燃眉之急。', 'maPeer'],
  zhiqiang: ['桂英回怼：他上回介绍的两对连面都没见，还爱替别人主持。', 'fanPeer'],
  guifen: ['马大帅替桂英解释：她不是坏心，是怕李胖醒以后没人照应。', 'auntView'],
  kai: ['婷婷说钢子实在：问月供就报月供，问带不带人就给时间，不藏着掖着。', 'kaiView'],
};
const members = memberSources.map(source => {
  const { key, name, label, description, interests, traits, roast, confidence } = source;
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
    confidence: confidence || 'medium', evidenceIds,
  };
  return member;
});
const summary = {
  headline: '一桌亲戚，个个都是人生导师',
  overview: '李胖醒一句“合适就订婚”，被妈妈转述的“她没看上你”当场打回。随后大姨追问对象，范德彪把十六万八的车说成二十多万；余富贵涨薪先算房租，马大帅劝买房却连外甥在哪上班都没问。小翠的试卷、邻居家的孩子和周六二十口人的家宴，让催婚、攀比和琐事轮番上桌。好在有人把话挑明：饭可以吃，人生进度别替别人安排。',
  mood: '热闹、扎心、嘴硬、心软',
  showoffAward: {
    memberId: memberId('zhiqiang'),
    reason: '涨薪先吹“一个月挣的顶你半年”，看车又喊“二十多万”夸“眼光随我”；被发票打脸还想着让人高看一眼。',
    evidenceIds: evidence('salaryBoast roundUp carBoast worldly'),
  },
  keyTakeaways: [
    { title: '别替别人应下终身大事', content: '李胖醒刚说“合适就订婚”，玉芬就带回女方“没看上”的回话。他随后承认：连人家愿不愿意都没问。', evidenceIds: evidence('proposal punchline noFollow') },
    { title: '车价能吹大，月供不能', content: '钢子报出落地十六万八、月供两千四；范德彪张口就是二十多万，还把“眼光随我”挂在嘴边。', evidenceIds: evidence('bill roundUp cost carBoast') },
    { title: '涨的工资，先交给房东', content: '余富贵涨了六百，到手五百三，房租要涨三百；有人起哄请客，他算完账只肯换一个加厚垃圾袋。', evidenceIds: evidence('raise rent cleanup pork') },
    { title: '长辈的关心，得先问一句', content: '马大帅劝买房却没问外甥在哪上班；小翠被问分数，只想要回卷子隐私。关心若越过边界，也成了压力。', evidenceIds: evidence('home south privacy closing reviewAgree') },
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
  ['car','被亲戚抬高的三万二','十六万八的车，范德彪张口就是二十多万；被发票拆穿，还得给自己找台阶。','event','roundUp bill carBoast'],
  ['score','分数是学习的截屏','小翠要回卷子隐私，李胖醒把分数和人分开；阿薇答应周日只做两道题。','quote','screenshot privacy review reviewAgree'],
  ['dinner','谁问谁刷碗','大姨先承认早上的话重了，李胖醒把规矩摆上桌：饭可以续，人生进度不续。','decision','dinnerBoundary boundary closing'],
].map(([key, title, description, kind, refs]) => ({
  id: 'family_moment_' + key, title, description, kind, evidenceIds: evidence(refs),
}));
const tasks = [
  ['pork','家宴的锅包肉由范德彪买肉','涨薪请客改成周六家宴，范德彪认领锅包肉，自己买肉。','zhiqiang','pork'],
  ['basin','给李胖醒带接水盆','马大帅周六给李胖醒带一个没用过的大塑料盆，李胖醒说正用得上。','jianguo','basin maPeer'],
  ['ride','周六十点去地铁口接人','钢子答应周六十点去地铁口接小云和老钱，后座能坐三人。','kai','ride rideDinner'],
  ['review','周日陪小翠过两道数学题','阿薇答应卷子不发群，周日只过两道题，小翠说行。','min','review reviewAgree'],
  ['chairs','借两把折叠椅','范德彪周六十点半把两把折叠椅送到。','zhiqiang','chairs'],
  ['drinks','家宴饮料补缺','吴德荣负责买饮料，先看上次剩的一箱可乐，别买重。','jianmin','drinks'],
  ['boxes','备好打包盒','家宴剩菜打包用，由小云负责带打包盒。','jia','boxes'],
  ['cleanup','饭后收桌','余富贵买垃圾袋，饭后负责收桌。','jun','cleanup'],
].map(([key, title, description, who, refs]) => ({
  id: 'family_task_' + key, title, description, ownerId: memberId(who), status: 'confirmed', evidenceIds: evidence(refs),
}));
const hotWords = ['相亲','订婚','对象','催婚','涨薪','月供','买房','补习班','攀比','一件一件来']
  .map(text => ({
    text, evidenceIds: messages.filter(m => readable(m) && m.text.includes(text)).slice(0, 12).map(m => m.id),
  }));
const semantic = { summary, topics, moments, tasks, hotWords };
const file = {
  schemaVersion: '2.0.0', reportId: 'family-together-20261221-demo-v4',
  generatedAt: date + 'T23:30:00+08:00', timezone: 'Asia/Shanghai',
  group: {
    id: 'family-together-demo', name: '相亲相爱一家人', avatar: avatar('group'),
    memberCount: members.length,
  },
  period: { start: date, end: date, label: date },
  analysis: {
    model: 'DeepSeek（虚构群聊示例）',
    notes: [
      '“我”是李胖醒，其余 19 位家人借用《马大帅》系列角色名。“我妈”是玉芬。亲属关系、当日对白和点评均为本示例创作，不代表电视剧剧情或演员本人。',
      '群头像与“我”（李胖醒）的头像保留用户指定的图片。其余 19 张头像裁自《马大帅》系列真人剧照。聊天和点评指向虚构家人，与剧中人物和演员无关。每张剧照的出处和原图链接见 extensions.avatarCredits。',
      '画像只使用当天本人的文字和明确回复；老钱、牛二发言不足五条，不生成画像。群友评价单列并引用评价人的原话。',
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
