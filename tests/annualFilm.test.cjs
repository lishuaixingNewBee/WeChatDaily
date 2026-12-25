const assert = require('node:assert/strict');
const { indexFilm, filmStats, assignWishes, wishes, drawBroadcast, chorusLine, letterFragments, originalLetters } = require('../.cache/group-schema/annualFilm.js');
const { yearPortraits, inkCells, treePortraits, themePortraits, portraitThemes, drawPortraitThemes,
  fillAvatarSlots, seededRandom, scatterFrames, FLIGHT_CAPACITY, flyerIndex } = require('../.cache/group-schema/portraitShapes.js');
const smilePortraits = n => themePortraits(n, 'smile', seededRandom(100));
const msg = (id,time,type='text')=>({id,time,type});
const report={members:[],evidence:[msg('later','2026-04-09 20:00:00'),msg('first','2025-12-31T18:02:00Z'),msg('outside','2025-12-20 11:00:00'),msg('system','2027-01-01 10:00:00','system'),msg('missing',null)],
  topics:[{title:'往事',evidenceIds:['outside']},{title:'春天',evidenceIds:['later','first','later']}]};
const idx=indexFilm(report), stats=filmStats(report,idx,'2026');
assert.deepEqual(idx.years,['2026','2025']);
assert.equal(stats.first.msg.id,'first');assert.equal(stats.first.stamp,'2026-01-01 02:02:00');
assert.deepEqual(stats.peaks,[2,20]);assert.equal(stats.days,2);assert.equal(stats.count,2);
assert.deepEqual(stats.topics.map(({title,count})=>({title,count})),[{title:'春天',count:2}]);
const empty=filmStats(report,idx,'2024');assert.equal(empty.first,null);assert.deepEqual(empty.peaks,[]);
for(const size of [0,1,9,20,57,500,501,2000]){
  const members=Array.from({length:size},(_,i)=>({id:String(i),name:'同名群友',avatar:null}));
  const letters=assignWishes(members,()=>0.25);
  assert.deepEqual(letters.map(l=>l.member.id),members.map(m=>m.id));
  const year=yearPortraits(size), tree=treePortraits(size,0), smile=smilePortraits(size);
  assert.equal(new Set(year.map(p=>p.member)).size,size);assert.equal(new Set(smile.map(p=>p.member)).size,size);
  assert.equal(year.length,size?Math.max(inkCells.length,size):0);
  assert.deepEqual(new Set(year.map(p=>Math.floor(p.x)+':'+Math.floor(p.y))),new Set(size?inkCells.map(p=>p.x+':'+p.y):[]));
  assert.equal(tree.length,size?21:0);assert.equal(new Set(tree.map(p=>p.member)).size,Math.min(21,size));
  const flown=new Set();for(let lap=0;lap<Math.ceil(size/FLIGHT_CAPACITY);lap++)for(let lane=0;lane<Math.min(size,FLIGHT_CAPACITY);lane++)flown.add(flyerIndex(size,lane,lap));assert.equal(flown.size,size);
}
for(const r of [0,.43,.999])assert.deepEqual(new Set(drawBroadcast(()=>r)),new Set(wishes));
assert.notDeepEqual(drawBroadcast(()=>0),drawBroadcast(()=>.999));
assert.deepEqual(originalLetters.map(l=>l.text),wishes.slice(0,2));
for(const {text} of originalLetters){
  assert.equal(chorusLine(text),text);
  const lines=letterFragments(text);assert.equal(lines.join(''),text);
  assert(lines.length>1&&lines[0].length>=16&&lines.every(s=>s.length<=44));
}
console.log('年度群像通过：分年统计、不同画幅、0–2000 人名册无遗漏、两段长祝词和全群祝福。');

const sample={members:[{id:'a',name:'同名'},{id:'b',name:'同名'},{id:'c',name:'静静'}],topics:[],evidence:[
 {...msg('2','2026-01-02 01:00:00'),memberId:'a',text:'第二句'},
 {...msg('1','2026-01-01 08:00:00'),memberId:'a',text:'第一句'},
 {...msg('3','2026-02-01 10:00:00','reply'),memberId:'b',text:'另一位原话'},
 {...msg('4','2025-01-01 10:00:00'),memberId:'c',text:'去年'},
 {...msg('5','2026-01-01 10:00:00'),memberId:null,text:'无法核实作者'},
 {...msg('6','2026-01-01 10:00:00','image'),memberId:'a',text:'[图片]'}]};
const ss=filmStats(sample,indexFilm(sample),'2026');assert.deepEqual(ss.counts,[3,1,0]);
assert.deepEqual(ss.voices.map(q=>[q.id,q.person]),[['1',0],['3',1],['2',0]]);assert.equal(ss.byMember.get(1)[0].text,'另一位原话');assert.equal(ss.byHour[10][0].person,1);

const phraseReport={members:sample.members,topics:[],evidence:[
 {...msg('p1','2026-01-01 12:00:00'),memberId:'a',text:'早点回家，早点回家。'},
 {...msg('p2','2026-01-02 14:00:00'),memberId:'a',text:'早点回家，记得带伞。'},
 {...msg('p3','2026-01-03 13:00:00'),memberId:'b',text:'早点回家。'},
 {...msg('p4','2025-01-02 13:00:00'),memberId:'b',text:'早点回家。'}]};
const phrases=filmStats(phraseReport,indexFilm(phraseReport),'2026').phrases;
assert.deepEqual(phrases.get(0),{text:'早点回家',count:2});assert(!phrases.has(1)&&!phrases.has(2));
const mosaic=smilePortraits(20);assert(mosaic.length===150&&mosaic[0].size>=4&&mosaic.some(d=>d.y>82)&&mosaic.some(d=>d.y<35));

assert.deepEqual(fillAvatarSlots([], 12), []);
assert.deepEqual(fillAvatarSlots([8], 5), [8,8,8,8,8]);
const pool=[1,3,7], filled=fillAvatarSlots(pool, 16, seededRandom(714));
assert.equal(filled.length,16);
assert.deepEqual(filled.slice(0,3),pool);
for(let i=3;i+3<=filled.length;i+=3)assert.deepEqual([...filled.slice(i,i+3)].sort(),pool);
assert(filled.every((person,i)=>!i||filled[i-1]!==person));
assert.notDeepEqual(filled,fillAvatarSlots(pool,16,seededRandom(371)));
const deck=drawPortraitThemes(undefined,seededRandom(50));
assert.deepEqual(new Set(deck),new Set(portraitThemes));
assert.notEqual(drawPortraitThemes(deck[0],seededRandom(50))[0],deck[0]);
const patterns=[];
for(const theme of portraitThemes){
  assert.deepEqual(themePortraits(0,theme.shape),[]);
  for(const count of [1,3,1200]){
    const dots=themePortraits(count,theme.shape,seededRandom(8));
    assert.equal(new Set(dots.map(dot=>dot.member)).size,count);
    assert(dots.every(({x,y,size})=>x-size/2>=0&&x+size/2<=100&&y-size/2>=0&&y+size/2<=118));
    const digits=dots.filter(d=>d.part==='year'), main=dots.filter(d=>d.part!=='year');
    assert(main.every(d=>d.y+d.size/2<digits[0].y));
    const top=theme.shape==='smile'?81:73;
    assert.deepEqual(new Set(digits.map(d=>Math.floor((d.x-3)/3.76)+':'+Math.floor((d.y-top)/3.95))),
      new Set(inkCells.map(d=>d.x+':'+d.y)));
    if(count===1)patterns.push(JSON.stringify(main.map(({x,y})=>[x,y])));
  }
}
assert.equal(new Set(patterns).size,5);

for(const count of [0,1,20,500,2000]){
  const dots=smilePortraits(count),start=scatterFrames(dots,1212);
  assert.equal(start.length,dots.length);
  assert(start.every(s=>s.x-s.size/2>=0&&s.x+s.size/2<=100&&s.y-s.size/2>=0&&s.y+s.size/2<=118));
  if(count){const moved=start.filter((s,i)=>Math.hypot(s.x-dots[i].x,s.y-dots[i].y)>8);
    assert(moved.length>.85*dots.length);assert.notDeepEqual(start,scatterFrames(dots,1213));}
}

// Merge report/day duplicates by evidenced dates. A cross-year roster may not leak into this year.
const wallPeople=[{id:'m'},{id:'n'},{id:'old'}];
const wallEvidence=[{...msg('a','2026-03-01 09:00:00'),memberId:'m'},
 {...msg('b','2026-03-02 12:00:00','image'),memberId:'n'},{...msg('old','2025-11-02 10:00:00'),memberId:'old'}];
const item=(id,title,refs,memberIds)=>({id,title,evidenceIds:refs,memberIds,summary:title+'的回忆',keywords:[]});
const wallReport={members:wallPeople,evidence:wallEvidence,topics:[item('t','聚餐',['a','old'],['old','m']),item('u','散步',['a'],['m','n'])],
 extensions:{dailyReports:[{date:'2026-03-01',topics:[item('1','聚餐',['a'],['m'])]},{date:'2026-03-02',topics:[item('2','聚餐',['b'],['n'])]}]}};
const wallTopics=filmStats(wallReport,indexFilm(wallReport),'2026').topics;
assert.deepEqual(wallTopics.map(t=>[t.title,t.count,t.days,t.people]),[['聚餐',2,2,[0,1]],['散步',1,1,[0,1]]]);
