const assert = require('node:assert/strict');
const { indexFilm, filmStats, assignWishes, wishes, makeFrames } = require('../.cache/group-schema/annualFilm.js');
const msg = (id,time,type='text')=>({id,time,type});
const report={evidence:[msg('later','2026-04-09 20:00:00'),msg('first','2025-12-31T18:02:00Z'),msg('outside','2025-12-20 11:00:00'),msg('system','2027-01-01 10:00:00','system'),msg('missing',null)],
  topics:[{title:'往事',evidenceIds:['outside']},{title:'春天',evidenceIds:['later','first','later']}]};
const idx=indexFilm(report), stats=filmStats(report,idx,'2026');
assert.deepEqual(idx.years,['2026','2025']);
assert.equal(stats.first.msg.id,'first');assert.equal(stats.first.stamp,'2026-01-01 02:02:00');
assert.deepEqual(stats.peaks,[2,20]);assert.equal(stats.days,2);assert.equal(stats.count,2);
assert.deepEqual(stats.topics,[{title:'春天',count:2}]);
const empty=filmStats(report,idx,'2024');assert.equal(empty.first,null);assert.deepEqual(empty.peaks,[]);
for(const size of [0,1,9,20,57,501]){
  const members=Array.from({length:size},(_,i)=>({id:String(i),name:'同名群友',avatar:null}));
  const letters=assignWishes(members,()=>0.25),frames=makeFrames(size);
  assert.deepEqual(letters.map(l=>l.member.id),members.map(m=>m.id));
  assert.equal(new Set(letters.slice(0,wishes.length).map(l=>l.text)).size,Math.min(wishes.length,size));
  for(const [ch,n] of [[3,9],[4,3]]) assert.deepEqual(frames.filter(f=>f.chapter===ch).flatMap(f=>letters.slice(f.page*n,(f.page+1)*n)),letters);
  assert.equal(frames.at(-1).duration,0);
}
console.log('年度短片通过：跨年、时区、并列高峰、缺失日期、话题证据及 0–501 人全员合影和祝福。');
