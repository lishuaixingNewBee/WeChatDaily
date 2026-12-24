const assert = require('node:assert/strict');
const { indexFilm, filmStats, assignWishes, wishes, liftView, FLOOR_HEIGHT, drawBroadcast, chorusLine } = require('../.cache/group-schema/annualFilm.js');
const msg = (id,time,type='text')=>({id,time,type});
const report={evidence:[msg('later','2026-04-09 20:00:00'),msg('first','2025-12-31T18:02:00Z'),msg('outside','2025-12-20 11:00:00'),msg('system','2027-01-01 10:00:00','system'),msg('missing',null)],
  topics:[{title:'往事',evidenceIds:['outside']},{title:'春天',evidenceIds:['later','first','later']}]};
const idx=indexFilm(report), stats=filmStats(report,idx,'2026');
assert.deepEqual(idx.years,['2026','2025']);
assert.equal(stats.first.msg.id,'first');assert.equal(stats.first.stamp,'2026-01-01 02:02:00');
assert.deepEqual(stats.peaks,[2,20]);assert.equal(stats.days,2);assert.equal(stats.count,2);
assert.deepEqual(stats.topics,[{title:'春天',count:2}]);
const empty=filmStats(report,idx,'2024');assert.equal(empty.first,null);assert.deepEqual(empty.peaks,[]);
for(const size of [0,1,9,20,57,500,501,2000]){
  const members=Array.from({length:size},(_,i)=>({id:String(i),name:'同名群友',avatar:null}));
  const letters=assignWishes(members,()=>0.25);
  assert.deepEqual(letters.map(l=>l.member.id),members.map(m=>m.id));
  for(const [w,h] of [[320,430],[390,680],[1040,600],[728,216]]){
    const initial=liftView(size,w,h,0),seen=new Set();
    for(let row=0;row<initial.floors;row++) {
      const v=liftView(size,w,h,row*FLOOR_HEIGHT);
      assert(v.to-v.from<=Math.ceil(h/FLOOR_HEIGHT)+4);
      members.slice(v.from*v.columns,v.to*v.columns).forEach(m=>seen.add(m.id));
    }
    assert.equal(seen.size,size);
    const last=liftView(size,w,h,Math.max(0,initial.floors*FLOOR_HEIGHT-h));
    assert.equal(last.to,last.floors);
  }
}
assert.deepEqual(drawBroadcast(()=>0),[wishes[2],wishes[0]]);
assert.equal(drawBroadcast(()=>.999)[1],wishes[1]);
assert(chorusLine(wishes[0]).includes('大家'));assert(chorusLine(wishes[1]).includes('全群'));
console.log('年度群像通过：分年统计、不同画幅、0–2000 人名册无遗漏、两段长祝词和全群祝福。');
