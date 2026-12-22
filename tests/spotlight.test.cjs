const assert = require('node:assert/strict');
const { parseReportText } = require('../.cache/group-schema/reportImport.js');
const { reportForDate } = require('../.cache/group-schema/reportDates.js');
const { reportToAnalysisFile } = require('../.cache/group-schema/analysisFile.js');
const { spotlightFor } = require('../.cache/group-schema/spotlight.js');
const sample = require('../examples/相亲相爱一家人.json');
const read = data => parseReportText(JSON.stringify(data));
const report = read(sample);
const chosen = spotlightFor(report);
assert.equal(chosen.kind, 'showoff');
assert.equal(chosen.member.name, '范德彪');
assert.equal(spotlightFor(read(reportToAnalysisFile(report))).reason, chosen.reason);

function assertTalkers(entry, names, count) {
  assert.equal(entry.kind,'talkers');
  assert.deepEqual(entry.members.map(m => m.name).sort(), [...names].sort());
  assert.equal(entry.count,count);
}
const old = structuredClone(sample);
delete old.summary.showoffAward;
assertTalkers(spotlightFor(read(old)), ['范德彪', '马大帅'], 33);
const row = report.summary.showoffAward;
const check = award => spotlightFor(read({...sample, summary:{...sample.summary,showoffAward:award}}));
// 造一个候选人和统计冠军不同的用例，防止示例两者同名掩盖优先级回归。
const other=sample.members.find(m=>m.id==='family_jianguo');
const evidenceIds=sample.messages.filter(m=>m.memberId===other.id && ['text','reply'].includes(m.type)).slice(0,2).map(m=>m.id);
const alternative=check({...row,memberId:other.id,evidenceIds});
assert.equal(alternative.kind, 'showoff');
assert.equal(alternative.member.id,other.id);
for (const invalid of [null, {}, {...row, memberId:'nobody'}, {...row,evidenceIds:[row.evidenceIds[0],row.evidenceIds[0]]},
  {...row,evidenceIds:[row.evidenceIds[0],sample.messages.find(m=>m.memberId==='family_pang').id]},
  {...row,evidenceIds:[row.evidenceIds[0],'missing-message']}]) {
  assertTalkers(check(invalid), ['范德彪', '马大帅'], 33);
}
const firstDay=sample.period.start;
const multi=structuredClone(sample);
multi.period.end='2026-12-22';
multi.messages.push({...sample.messages.find(m=>m.memberId==='family_pang'), id:'next-day',time:'2026-12-22 09:00:00'});
multi.extensions.dailyReports.push({date:multi.period.end, summary:{headline:'次日',overview:'',mood:'',keyTakeaways:[]},topics:[],moments:[],tasks:[],hotWords:[],memberProfiles:[]});
const aggregate=read(multi);
assert.equal(spotlightFor(reportForDate(aggregate,firstDay)).member.id, row.memberId);
const second=spotlightFor(reportForDate(aggregate,multi.period.end));
assertTalkers(second, ['李胖醒'], 1);
assert.equal(spotlightFor(reportForDate(aggregate,'2026-12-23')).kind,'empty');
const tied=structuredClone(multi);
tied.messages.push({...tied.messages.at(-1),memberId:'family_jianguo',id:'tie'});
assert.deepEqual(spotlightFor(reportForDate(read(tied), multi.period.end)).members.map(m=>m.name).sort(),['李胖醒','马大帅'].sort());
console.log('人物卡验证通过：原文归属、旧报告回退、并列、分日、空榜及导出再导入。');
