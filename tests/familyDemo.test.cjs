const assert = require('node:assert/strict');
const fs = require('node:fs');
const { parseReportText } = require('../.cache/group-schema/reportImport.js');
const { reportForDate } = require('../.cache/group-schema/reportDates.js');
const { buildQuiz, recurringPhrases, connectionRows } = require('../.cache/group-schema/groupPlay.js');

const name = '相亲相爱一家人';
const date = '2026-12-21';
const file = JSON.parse(fs.readFileSync('examples/' + name + '.json', 'utf8'));
assert.deepEqual(JSON.parse(fs.readFileSync('public/' + name + '.json', 'utf8')), file);
const report = parseReportText(JSON.stringify(file));
assert.equal(report.group.name, name);
assert.equal(file.extensions.demo, true);
assert.equal(report.group.memberCount, 20);
assert.equal(report.members.length, 20);
const protagonist = report.members.find(m => m.id === 'family_pang');
assert.equal(protagonist?.name, '李胖醒', '主人公的名称要与指定头像和母子对话对应');
const dataUri = key => 'data:image/webp;base64,' +
  fs.readFileSync('src/assets/family/' + key + '.webp').toString('base64');
assert.equal(report.group.avatar, dataUri('group'));
assert.equal(protagonist.avatar, dataUri('pang'));
assert.ok(report.members.every(m => m.avatar.startsWith('data:image/webp;base64,')));
assert.equal(new Set(report.members.map(m => m.avatar)).size, 20);
assert.deepEqual(Object.keys(file.extensions.avatarCredits).sort(),
  file.members.filter(m => m.id !== protagonist.id).map(m => m.id).sort());
const byId = new Map(file.messages.map(m => [m.id, m]));
for (const m of file.members) {
  const own = file.messages.filter(row => row.memberId === m.id && ['text', 'reply'].includes(row.type));
  if (own.length < 5) assert.equal(m.profile, null, '不足五条本人文字时不得画像');
  const p = m.profile;
  if (!p) continue;
  assert.notEqual(p.label, file.extensions.familyRelations[m.id], '亲属称谓不能当成沟通风格标签');
  for (const item of [p, ...p.traits, p.roast]) {
    assert.ok(item.evidenceIds.length && item.evidenceIds.every(id => own.some(row => row.id === id)));
  }
  for (const t of p.traits) {
    assert.ok(!own.some(row => row.text === t.description), '特点描述不能只是复制一条原话');
  }
  assert.equal(Boolean(p.communityView), p.communityEvidenceIds.length > 0);
  assert.ok(p.communityEvidenceIds.every(id => byId.get(id)?.memberId && byId.get(id).memberId !== m.id));
}
// 文本/回复按真实消息计数，排行不能靠图片或重复刷屏撑起来。
const talkers = file.members.map(m => {
  const rows = file.messages.filter(row => row.memberId === m.id && ['text', 'reply'].includes(row.type));
  return { name: m.name, rows };
}).sort((a, b) => b.rows.length - a.rows.length);
assert.deepEqual(talkers.slice(0, 2).map(t => t.name).sort(), ['范德彪','马大帅'].sort());
for (const {rows} of talkers.slice(0, 2)) {
  assert.ok(rows.length >= 18);
  assert.equal(new Set(rows.map(r => r.text)).size, rows.length);
  assert.ok(new Set(rows.map(r => r.time.slice(11,13))).size >= 5);
  assert.ok(new Set(rows.map(r => r.replyToMemberId).filter(Boolean)).size >= 4);
}
assert.ok(file.members.some(m => m.profile === null));
const highlight = file.moments.find(m => m.id === 'family_moment_invite');
const exchange = highlight.evidenceIds.map(id => byId.get(id));
const mom = file.members.find(m => m.id === 'family_xiuqin');
assert.deepEqual(exchange.map(m => [m.memberId, m.replyToMemberId, m.text]), [
  [protagonist.id, mom.id, '妈，我想了一晚上，这次我听你们的话，昨天相亲的女孩虽然是哑巴，但只要人品好就行，合适的话选个日子订婚吧！'],
  [mom.id, protagonist.id, '刚打电话问媒人了，那女孩不是哑巴，她是没看上你，所以没跟你说话。'],
], '相亲高光须按顺序保留母子两句完整原话');
assert.equal(highlight.title + highlight.description, '我：“' + exchange[0].text + '”我妈：“' + exchange[1].text + '”');
assert.ok(!file.tasks.some(t => (t.title + t.description).includes('订婚')));
assert.ok(file.messages.filter(m => m.type === 'image').every(m => m.text === '[图片]'));
for (const m of file.members.filter(m => m.id !== protagonist.id)) {
  const c = file.extensions.avatarCredits[m.id];
  assert.equal(c.series, '马大帅');
  assert.equal(c.imageType, '电视剧真人剧照');
  assert.equal(m.name, c.character, '角色名须与头像署名一致');
  assert.ok(c.source);
  assert.equal(new URL(c.sourceUrl).protocol, 'https:');
  assert.equal(new URL(c.imageUrl).protocol, 'https:');
  assert.equal(m.avatar, dataUri(m.id.slice('family_'.length)), '示例必须内嵌分配给该家人的本地剧照');
}
assert.deepEqual(file.extensions.dailyReports[0].memberProfiles, file.members.flatMap(m => m.profile ? [m.profile] : []));
assert.equal(report.activity.daily.length, 1);
assert.equal(file.extensions.dailyReports.length, 1);
const day = reportForDate(report, date);
assert.equal(day.stats.rawMessages, file.messages.length);
assert.ok(day.stats.totalMessages > 100);
assert.ok(day.evidence.every(m => m.time.startsWith(date)));
assert.ok(day.tasks.length >= 3);
assert.ok(day.hotWords.length >= 8);
const engaged = day.members.find(m => m.id === protagonist.id);
assert.ok(engaged.stats.textMessages >= 10);
assert.ok(connectionRows(day, protagonist.id, 'mutual').length);
assert.equal(buildQuiz(day).length, 5);
assert.ok(recurringPhrases(day).some(p => p.text === '一件一件来' && p.speakers.length >= 3));
console.log('家族群示例验证通过：20 位成员、单日完整对话、原文证据、互动网络、猜题及离线头像。');
