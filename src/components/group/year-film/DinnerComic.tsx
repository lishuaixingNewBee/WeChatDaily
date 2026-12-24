import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { FilmMember } from '@/lib/group/annualFilm';
import { Avatar } from '../shared';
import './ArcadeStages.css';
import './DinnerComic.css';

const beats = [
  { tag: '发起邀约', line: '下次一起吃饭！', reply: '好啊，哪天？' },
  { tag: '正在选日子', line: '那就星期八。', reply: '我翻翻日历……' },
  { tag: '订座成功？', line: '行，32 号见！', reply: '下次 ＝ 星期八 ＝ 32 号' },
];

function DinnerProp({ beat }: { beat: number }) {
  if (beat > 0) return <div className={'dc-calendar prop-'+beat} aria-hidden="true">
    <i/><i/><small>{beat === 1 ? '每周日历' : '订座日期'}</small>
    <strong>{beat === 1 ? '星期八' : '32'}</strong>
    <span>{beat === 1 ? '一 二 三 四 五 六 日 …' : '号　·　留好位啦'}</span>
  </div>;
  return <svg className="dc-pot" viewBox="0 0 120 98" aria-hidden="true">
    <g fill="none" stroke="#fff4d6" strokeWidth="3" strokeLinecap="round"><path d="M47 37q-7-7 0-13t0-13M62 35q7-7 0-14t0-12M77 37q-6-6 0-12"/></g>
    <g stroke="#342e34" strokeWidth="3" strokeLinejoin="round"><ellipse cx="59" cy="84" rx="48" ry="7" fill="#6a4f53"/><path d="M32 47 10 25l3-3 29 25m33-1 24-32 3 2-18 33" fill="#f8d79c"/>
    <path d="M15 51q2 22 30 29l-2 4h35l-2-5q26-7 29-28" fill="#db7457"/><ellipse cx="60" cy="51" rx="46" ry="12" fill="#f5c977"/>
    <path d="M34 52q2-16 12-10l5 9m15 0q5-21 15-11l6 9" fill="#8eab76"/><path d="M49 52q7-19 16-6l1 6" fill="#f0aa7c"/></g>
  </svg>;
}

export function DinnerComic({ members, next, inspect }: {
  members: FilmMember[]; next: () => void; inspect: (i: number) => void;
}) {
  const [take,setTake]=useState(0);
  return <section className="ad-page dinner-comic" aria-label="第二幕：下次一起吃饭">
    <header><small>02 / 群友小剧场</small><h2>下次一起吃饭</h2></header>
    <ol className="dc-strip" key={take}>{beats.map((b,i) => <li key={i}>
      <div className={'dc-panel dc-p'+i}>
        <div className="dc-lines"><small>0{i+1} · {b.tag}</small><strong>{b.line}</strong><em>{b.reply}</em></div>
        <DinnerProp beat={i}/><div className="dc-faces">{Array.from({length:Math.min(i===2?4:2,members.length)},(_,j)=>{
          const k=(i+j)%members.length;
          return <button key={members[k].id} type="button" title={members[k].name} aria-label={'查看'+members[k].name+'的印象'} onClick={()=>inspect(k)}><Avatar member={members[k]}/></button>;
        })}</div>
      </div>
    </li>)}</ol>
    <footer><span>群友客串 · 虚构小剧场</span><button aria-label="重放三格漫画" onClick={()=>setTake(n=>n+1)}><RotateCcw size={14}/></button>
      <button onClick={next}>去回忆墙 <ArrowRight size={13}/></button></footer>
  </section>;
}
