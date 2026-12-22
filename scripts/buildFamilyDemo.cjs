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
add('00:01:00', null, '群公告：此群聊、人物关系和点评为虚构演示；亲友头像取自《马大帅》系列真人剧照，聊天内容与演员无关。', 'system');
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
  ['matchmaking','刚提订婚，妈妈带来媒人的回话','大姨问相亲，胖醒把对方没开口当成自己的订婚信号。妈妈转述媒人的回话，他才知道是误会，便请大姨别再追问。','相亲、媒人、订婚','aunt proposal punchline noFollow slowmatch'],
  ['raise','涨薪先看房租，开心不用审批','李俊刚涨薪就去看房租；家人有的劝他知足，也有人提醒：开心一下不用先证明涨得够多。','涨薪、房租、加班','raise workload salaryPrivacy'],
  ['car','新车有掌声，也有停车账单','表哥提车报喜，家人问到月供和车位，也定下周六在地铁口接人的时间。','提车、月供、停车','car monthly bill sat ride'],
  ['home','收藏夹里有房，出租屋还在漏水','长辈看重稳定，晚辈担心通勤和现金流。大话题暂时没定，漏水先联系人修。','买房、通勤、漏水','home favorites choice leak'],
  ['school','数学卷归孩子，焦虑归大人','“别人家孩子”又成了参照，悦悦要求别晒卷子；妈妈同意先一起找做题卡点。','数学、报班、成绩','score screenshot contest comparison review'],
  ['dinner','周六只接菜，不接人生任务','大姨把话收回，不在饭桌继续问相亲；大家把话题转成接人、椅子和收桌。','家宴、分工、边界','lunch boundary chairs cleanup closing'],
];
// 每条画像结论都绑定本人确实说过的文字。找不到或含糊地匹配多条时，要求编者修订。
const peerViews = {
  guifen: ['李建国认为桂芬问得急，是怕胖醒以后没人照应。', 'auntView'],
  kai: ['赵宁觉得周凯实在：问月供就讲月供，问搭车就报时间。', 'kaiView'],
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
    communicationStyle: supportedTraits.map(t => t.label),
    communityView: peer?.[0] ?? null, communityEvidenceIds: peer ? evidence(peer[1]) : [],
    confidence: 'medium', evidenceIds,
  };
  return member;
});
const summary = {
  headline: '早上谈婚事，晚上定饭桌',
  overview: '大姨问相亲，胖醒说想订婚。妈妈转述媒人的回话：姑娘没看上他。胖醒这才承认，自己没问人家愿不愿意。中午表哥晒新车，被问起照片外的月供；晚上悦悦拦住了差点发进群的试卷。家里人一天都在替别人拿主意，真正谈妥的倒是周六十点谁接人、十点半谁送椅子。大姨最后也给了准话：饭桌上不问对象。',
  mood: '起哄、自嘲、体谅',
  keyTakeaways: [
    { title: '好意可以表达，日程别代签', content: '沉默没有给婚事点头。胖醒请大姨别再问，晚上大姨也把相亲话题从饭桌撤下。', evidenceIds: evidence('proposal punchline noFollow boundary') },
    { title: '比较只看照片，过日子得看账单', content: '涨薪、提车和买房听起来像喜报，可房租、月供、停车和通勤才是每天重复发生的事。', evidenceIds: evidence('raise monthly bill choice') },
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
  ['invite',`我：“${anchors.get('proposal').text}”`,`我妈：“${anchors.get('punchline').text}”`,'quote','proposal punchline'],
  ['car','朋友圈没发的两件事','家人追问后，周凯自己报出月供两千四，也承认地库车位还没排上。','event','car monthly bill'],
  ['score','分数是学习的截屏','悦悦不愿晒卷子，胖醒用一句话把考试结果和人的价值拆开。','quote','score screenshot'],
  ['dinner','家宴不考人生进度','大姨明确不在饭桌提相亲，群里转而确认周末分工。','decision','lunch boundary chairs cleanup closing'],
].map(([key, title, description, kind, refs]) => ({
  id: 'family_moment_' + key, title, description, kind, evidenceIds: evidence(refs),
}));
const tasks = [
  ['ride','周六十点到地铁口接人','到地铁口接两位家人，一起去参加家宴。','kai'],
  ['review','周日一起复盘两道数学题','先和悦悦找卡点，再决定要不要问老师。','min'],
  ['chairs','借两把折叠椅','周六十点半把椅子送到。','zhiqiang'],
  ['drinks','家宴饮料补缺','先看剩下的一箱可乐，再买饮料，避免重复。','jianmin'],
  ['boxes','备好打包盒','家宴剩菜打包用，由李佳负责。','jia'],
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
  schemaVersion: '2.0.0', reportId: 'family-together-20261221-demo-v2',
  generatedAt: date + 'T23:30:00+08:00', timezone: 'Asia/Shanghai',
  group: {
    id: 'family-together-demo', name: '相亲相爱一家人', avatar: avatar('group'),
    memberCount: members.length,
  },
  period: { start: date, end: date, label: date },
  analysis: {
    model: 'GPT-5.6（虚构示例分析）',
    notes: [
      '这是虚构家族群演示，不是实际微信聊天记录；名字、人物关系、发言与点评均为虚构。',
      '群头像与李胖醒头像来自用户提供的图片。其余 19 张头像裁自《马大帅》系列真人剧照。聊天和点评指向虚构家人，与剧中人物和演员无关。每张剧照的出处和原图链接见 extensions.avatarCredits。',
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
