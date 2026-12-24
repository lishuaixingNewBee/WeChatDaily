const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const skill = path.resolve(process.argv[2] || path.join(__dirname, '../.agents/skills/wechat-daily'));
const prepare = require(path.join(skill, 'scripts/prepare_wechat.cjs'));
const { lintReport } = require(path.join(skill, 'scripts/lint_analysis.cjs'));

const members = {
  group: '测试群',
  username: '1@chatroom',
  member_count: 3,
  owner: '阿甲',
  members: [
    { username: 'wx_a', nick_name: '阿甲', remark: '', display_name: '阿甲' },
    { username: 'wx_b', nick_name: '小乙', remark: '', display_name: '小乙' },
    { username: 'wx_self', nick_name: '本人', remark: '', display_name: '本人' },
  ],
};
const history = {
  chat: '测试群', username: '1@chatroom', is_group: true, count: 11,
  messages: [
    '[2026-12-24 09:00] 阿甲: 早上好',
    '[2026-12-24 09:01] me: 我到公司了',
    '[2026-12-24 09:02] 阿甲: 欢迎\n  ↳ 回复 本人: 我到公司了',
    '[2026-12-24 09:03] 小乙: [图片] (local_id=12)',
    '[2026-12-24 09:04] 小乙: [表情]',
    '[2026-12-24 09:05] 小乙: [链接] 一个链接',
    '[2026-12-24 09:06] 小乙: [视频] <videomsg length="1" />',
    '[2026-12-24 09:07] [系统] <?xml version="1.0"?><sysmsg type="revokemsg"><revokemsg><content>"阿甲" 撤回了一条消息</content></revokemsg></sysmsg>',
    '[2026-12-24 09:08] [链接/文件] "小乙" 拍了拍 "阿甲"',
    '[2026-12-24 09:09] me: 回你\n  ↳ 回复 阿甲: 早上好',
    '[2026-12-24 09:10] 阿甲: 这个图\n  ↳ 回复: <?xml version="1.0"?><msg><img hash="1" /></msg>',
  ],
};

const normalized = prepare.normalizeHistory(history, members);
assert.equal(normalized.messages.length, 11);
assert.equal(normalized.review.selfAlias.name, '本人');
assert.equal(normalized.review.selfAlias.method, 'quoted-reply');
assert.equal(normalized.review.selfAlias.resolvedMemberId, 'wx_self');
assert.equal(normalized.messages[1].memberId, 'wx_self', 'me sender must be merged into the real member id');
assert.equal(normalized.messages[2].type, 'reply');
assert.equal(normalized.messages[2].replyToMemberId, 'wx_self');
assert.equal(normalized.messages[3].type, 'image');
assert.equal(normalized.messages[3].text, '[图片]');
assert.equal(normalized.messages[4].type, 'emoji');
assert.equal(normalized.messages[5].type, 'share');
assert.equal(normalized.messages[5].text, '一个链接');
assert.equal(normalized.messages[6].type, 'video');
assert.equal(normalized.messages[7].type, 'system');
assert.equal(normalized.messages[7].memberId, null);
assert(normalized.messages[7].text.includes('撤回了一条消息'));
assert.equal(normalized.messages[8].type, 'pat');
assert.equal(normalized.messages[8].memberId, null);
assert.equal(normalized.messages[8].text, '[拍一拍]');
assert.equal(normalized.messages[9].type, 'reply');
assert.equal(normalized.messages[9].replyToMemberId, 'wx_a');
assert.equal(normalized.messages[10].type, 'reply');
assert.equal(normalized.messages[10].replyToMemberId, null, 'reply without a target name must be null');
assert.equal(normalized.review.replyWithoutNameCount, 1);
assert.equal(normalized.review.selfAlias.candidates[0].name, '本人');
assert.equal(normalized.members.some(m => m.name === 'me'), false, 'never expose me as a member display name');
assert.equal(normalized.members.find(m => m.id === 'wx_self').name, '本人');
assert.deepEqual(normalized.review.typeCounts, { text: 2, reply: 3, image: 1, emoji: 1, share: 1, video: 1, system: 1, pat: 1 });

const forced = prepare.normalizeHistory(history, members, { selfName: '本人' });
assert.equal(forced.review.selfAlias.method, 'explicit');
assert.equal(forced.messages[1].memberId, 'wx_self');

assert.equal(prepare.classifyContent('[链接/文件] 当前微信版本不支持展示该内容，请升级至最新版本。').text, '[分享]');
assert.equal(prepare.classifyContent('[位置] 某处').type, 'location');
assert.equal(prepare.classifyContent('[文件] 报告.pdf').type, 'other');

const sample = JSON.parse(fs.readFileSync(path.join(skill, 'references/example-report.json'), 'utf8'));
let lint = lintReport(sample);
assert.deepEqual(lint.errors, []);
assert.deepEqual(lint.warnings, []);
const bad = structuredClone(sample);
bad.summary.headline = '超'.repeat(21);
bad.topics[0].evidenceIds = ['does-not-exist'];
bad.hotWords[0].evidenceIds = ['does-not-exist'];
lint = lintReport(bad);
assert(lint.errors.length >= 2);
const badProfile = structuredClone(sample);
const withProfile = badProfile.members.find(member => member.profile);
withProfile.profile.evidenceIds = ['does-not-exist'];
lint = lintReport(badProfile);
assert(lint.errors.some(error => error.includes('does-not-exist')));

const cli = spawnSync(process.execPath, [path.join(skill, 'scripts/lint_analysis.cjs'), '--input', path.join(skill, 'references/example-report.json')], { encoding: 'utf8' });
assert.equal(cli.status, 0, cli.stderr);
assert.equal(JSON.parse(cli.stdout).ok, true);

console.log('Skill 辅助脚本测试通过：me 昵称归一、消息类型解析、证据归属与语义预检。');
