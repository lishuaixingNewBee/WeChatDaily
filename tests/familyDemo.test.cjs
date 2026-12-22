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
const protagonist = report.members.find(m => m.name === '李胖醒');
assert.ok(protagonist);
const dataUri = key => 'data:image/webp;base64,' +
  fs.readFileSync('src/assets/family/' + key + '.webp').toString('base64');
assert.equal(report.group.avatar, dataUri('group'));
assert.equal(protagonist.avatar, dataUri('pang'));
assert.ok(report.members.every(m => m.avatar.startsWith('data:image/webp;base64,') && m.profile?.roast));
assert.equal(new Set(report.members.map(m => m.avatar)).size, 20);
assert.deepEqual(Object.keys(file.extensions.avatarCredits).sort(),
  file.members.filter(m => m.id !== protagonist.id).map(m => m.id).sort());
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
