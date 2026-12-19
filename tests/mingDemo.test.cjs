const assert = require('node:assert/strict');
const fs = require('node:fs');
const { parseReportText } = require('../.cache/group-schema/reportImport.js');
const { reportForDate } = require('../.cache/group-schema/reportDates.js');
const file = JSON.parse(fs.readFileSync('examples/大明王朝1566.json', 'utf8'));
const report = parseReportText(JSON.stringify(file));
assert.equal(report.group.name, '大明王朝1566');
assert.equal(file.extensions.demo, true);
assert.equal(report.members.length, 15);
assert.equal(file.messages.length, 117);
assert.equal(new Set(file.messages.map(m => m.type)).size, 10);
assert.ok(
  report.members.every(
    m =>
      m.avatar.startsWith('data:image/webp;base64,') &&
      m.profile.status === 'ready',
  ),
);
assert.equal(report.activity.daily.length, 1);
assert.equal(file.extensions.dailyReports.length, 1);
for (const date of ['2026-12-18']) {
  const day = reportForDate(report, date);
  assert.equal(day.stats.rawMessages, 117);
  assert.equal(day.stats.totalMessages, 116);
  assert.equal(day.members.filter(m => m.profile).length, 15);
  assert.ok(day.evidence.every(m => m.time.startsWith(date)));
  assert.ok(day.tasks.length >= 2);
  assert.ok(day.hotWords.length >= 5);
}
console.log(
  '大明王朝示例验证通过：15 人、117 条消息、10 种类型、单日完整分析和内嵌头像。',
);
