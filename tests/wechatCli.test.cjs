const assert = require('node:assert/strict');
const path = require('node:path');
const {
  classifyMessageType,
  normalizeSource,
  validateDate,
} = require(path.join(__dirname, '../.agents/skills/wechat-daily/scripts/fetch_wechat_cli.cjs'));

assert.equal(classifyMessageType('[图片] (local_id=1)'), 'image');
assert.equal(classifyMessageType('[表情]'), 'emoji');
assert.equal(classifyMessageType('[视频] 12秒'), 'video');
assert.equal(classifyMessageType('[位置] 某地'), 'location');
assert.equal(classifyMessageType('[链接] 文章标题'), 'share');
assert.equal(classifyMessageType('[语音] 3秒'), 'other');
assert.equal(classifyMessageType('普通消息'), 'text');
assert.equal(classifyMessageType('回复\n  ↳ 张三: 原文'), 'reply');
assert.equal(validateDate('2026-12-18', 'start'), '2026-12-18');
assert.throws(() => validateDate('2026-02-30', 'start'), /有效日期/);

const membersPayload = {
  group: '测试群',
  username: '123@chatroom',
  member_count: 3,
  members: [
    { username: 'wxid_a', nick_name: '张三', remark: '', display_name: '张三' },
    { username: 'wxid_b', nick_name: '李四', remark: '', display_name: '李四' },
    { username: 'wxid_c', nick_name: '王五', remark: '', display_name: '王五' },
  ],
};

const historyPayload = {
  messages: [
    '[2026-12-18 00:01] 张三: 大家好',
    '[2026-12-18 00:02] 李四: [图片] (local_id=1)',
    '[2026-12-18 00:03] 王五: 回复\n  ↳ 张三: 大家好',
    '[2026-12-18 00:04] 有人撤回了一条消息',
    '[2026-12-18 00:05] 陌生人: 你好',
    '这行看起来不像 wechat-cli 的 history 条记录',
  ],
  failures: [],
};

const source = normalizeSource({
  group: { username: '123@chatroom', name: '测试群' },
  period: { start: '2026-12-18', end: '2026-12-18' },
  membersPayload,
  historyPayload,
});

assert.equal(source.source, 'wechat-cli');
assert.equal(source.group.id, '123@chatroom');
assert.equal(source.group.name, '测试群');
assert.equal(source.messageCount, 6);
assert.equal(source.messages.length, 6);
assert.equal(source.messages[0].time, '2026-12-18 00:01:00');
assert.equal(source.messages[0].type, 'text');
assert.equal(source.messages[0].memberId, source.members.find(member => member.name === '张三').id);
assert.equal(source.messages[0].sender, '张三');
assert.equal(source.messages[1].type, 'image');
assert.equal(source.messages[2].type, 'reply');
assert.equal(source.messages[2].replyToMemberId, null);
assert.equal(source.messages[3].type, 'system');
assert.equal(source.messages[3].memberId, null);
assert.equal(source.messages[4].sender, '陌生人');
assert.ok(source.members.some(member => member.name === '陌生人'));
assert.equal(source.messages[5].time, null);
assert.ok(source.warnings.some(warning => warning.includes('不在群成员列表')));
assert.ok(source.warnings.some(warning => warning.includes('没有可识别的时间')));
assert.ok(source.warnings.some(warning => warning.includes('看起来是引用回复')));

const duplicate = normalizeSource({
  group: { username: '123@chatroom', name: '测试群' },
  period: { start: '2026-12-18', end: '2026-12-18' },
  membersPayload: {
    username: '123@chatroom',
    member_count: 2,
    members: [
      { display_name: '小明', username: 'wxid_1' },
      { display_name: '小明', username: 'wxid_2' },
    ],
  },
  historyPayload: { messages: ['[2026-12-18 01:00] 小明: 你好'] },
});
assert.equal(duplicate.messages[0].memberId, null);
assert.ok(duplicate.warnings.some(warning => warning.includes('同名成员')));

console.log('wechat-cli 取数解析验证通过：时间、消息类型、未知发送者、同名成员与警告。');
