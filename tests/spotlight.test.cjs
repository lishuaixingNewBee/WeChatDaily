const assert = require('node:assert/strict');
const { parseReportText } = require('../.cache/group-schema/reportImport.js');
const { reportForDate } = require('../.cache/group-schema/reportDates.js');
const { reportToAnalysisFile } = require('../.cache/group-schema/analysisFile.js');
const { spotlightFor } = require('../.cache/group-schema/spotlight.js');
const sample = require('../examples/相亲相爱一家人.json');
const read = data => parseReportText(JSON.stringify(data));
const report = read(sample);
const badge = spotlightFor(report);
assert.deepEqual(badge.leaders.map(l => [l.member.name, l.count]), [['范德彪', 23]]);
assert.equal(badge.special.member.name, '范德彪');
assert.equal(spotlightFor(read(reportToAnalysisFile(report))).special.reason, badge.special.reason);
const old = structuredClone(sample);
delete old.summary.showoffAward;
assert.equal(spotlightFor(read(old)).special, null);
const row = report.summary.showoffAward;
const check = award => spotlightFor(read({...sample, summary:{...sample.summary,showoffAward:award}}));
for (const invalid of [null, {}, {...row, memberId:'nobody'}, {...row,evidenceIds:[row.evidenceIds[0],row.evidenceIds[0]]},
  {...row,evidenceIds:[row.evidenceIds[0],sample.messages.find(m=>m.memberId==='family_pang').id]},
  {...row,evidenceIds:[row.evidenceIds[0],'missing-message']}]) {
  assert.equal(check(invalid).special, null);
  assert.equal(check(invalid).leaders[0].count, 23);
}
const firstDay=sample.period.start;
const multi=structuredClone(sample);
multi.period.end='2026-12-22';
multi.messages.push({...sample.messages.find(m=>m.memberId==='family_pang'), id:'next-day',time:'2026-12-22 09:00:00'});
multi.extensions.dailyReports.push({date:multi.period.end, summary:{headline:'次日',overview:'',mood:'',keyTakeaways:[]},topics:[],moments:[],tasks:[],hotWords:[],memberProfiles:[]});
const aggregate=read(multi);
assert.equal(spotlightFor(reportForDate(aggregate,firstDay)).special.member.id, row.memberId);
const second=spotlightFor(reportForDate(aggregate,multi.period.end));
assert.equal(second.special,null);
assert.deepEqual(second.leaders.map(l=>[l.member.name,l.count]),[['李胖醒',1]]);
assert.equal(spotlightFor(reportForDate(aggregate,'2026-12-23')).leaders.length,0);
const tied=structuredClone(multi);
tied.messages.push({...tied.messages.at(-1),memberId:'family_jianguo',id:'tie'});
assert.deepEqual(spotlightFor(reportForDate(read(tied), multi.period.end)).leaders.map(l=>l.member.name).sort(),['李胖醒','马大帅'].sort());
console.log('颁奖验证通过：原文归属、旧报告回退、并列、分日、空榜及导出再导入。');
