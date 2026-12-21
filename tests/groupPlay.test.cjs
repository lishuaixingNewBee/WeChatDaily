const assert = require('node:assert/strict');
const { buildQuiz, quizCandidates, connectionRows, connectionEdges, cleanEdges, recurringPhrases } = require('../.cache/group-schema/groupPlay.js');
const members = ['a', 'b', 'c', 'd'].map((id, i) => ({ id, name: `成员${i + 1}`, stats: { messages: 10 } }));
const e = (id, memberId, text, replyToMemberId = null, type = 'text') => ({ id, memberId, text, replyToMemberId, type, time: null });
const report = { members, moments: [], network: { edges: [
  { source: 'a', target: 'b', count: 4 }, { source: 'a', target: 'b', count: 2 },
  { source: 'b', target: 'a', count: 3 }, { source: 'c', target: 'a', count: 7 },
  { source: 'a', target: 'a', count: 50 }, { source: 'x', target: 'a', count: 99 },
] }, evidence: [
  e('1', 'a', '这事先别着急下结论'), e('2', 'b', '今天的晚饭谁来安排'),
  e('3', 'c', '明天再说吧明天再说'), e('4', 'd', '计划赶不上我们的变化'),
  e('5', 'a', '重复原话不能当作题目'), e('6', 'b', '重复原话不能当作题目'),
  e('7', 'a', '成员1今天也在场'), e('8', 'a', '[图片]', null, 'image'),
  e('9', 'a', '这事先别着急下结论'), e('10', 'a', '保持联系，保持联系', 'b', 'reply'),
  e('11', 'b', '保持联系', 'a', 'reply'), e('12', 'c', '一起努力一起努力', 'a', 'reply'),
] };
const original = JSON.stringify(report);
assert.equal(cleanEdges(report).length, 3);
const outgoing = connectionRows(report, 'a', 'outgoing');
assert.deepEqual(outgoing.map(r => [r.member.id, r.count]), [['b', 6]]);
assert.deepEqual(outgoing[0].evidenceIds, ['10']);
assert.deepEqual(connectionRows(report, 'a', 'incoming').map(r => [r.member.id, r.count]), [['c', 7], ['b', 3]]);
assert.deepEqual(connectionRows(report, 'a', 'mutual').map(r => [r.member.id, r.count]), [['b', 3]]);
assert.equal(connectionEdges(report, 'a', 'mutual').length, 2);
assert.deepEqual(connectionRows(report, 'd', 'mutual'), []);
const candidates = quizCandidates(report);
assert(!candidates.some(e => ['5', '6', '7', '8', '9'].includes(e.id)));
const quiz = buildQuiz(report, () => .5);
assert.equal(quiz.length, 5);
for (const q of quiz) {
  assert.equal(q.answer, q.evidence.memberId);
  assert.equal(new Set(q.options.map(m => m.id)).size, 4);
  assert(q.options.some(m => m.id === q.answer));
}
assert.equal(buildQuiz({ ...report, members: members.slice(0, 1) }).length, 0);
const phrase = recurringPhrases(report).find(p => p.text === '保持联系');
assert.equal(phrase.count, 2);
assert.equal(phrase.speakers.length, 2);
assert.deepEqual(phrase.evidenceIds, ['10', '11']);
assert.equal(JSON.stringify(report), original);
console.log('群聊玩法检查通过：引用方向、重复边、双向排序、原话歧义、选项唯一、口头禅去重和输入保护。');
