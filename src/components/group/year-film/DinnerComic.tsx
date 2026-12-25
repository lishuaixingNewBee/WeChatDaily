import { useMemo,useRef } from 'react';
import type { FilmMember } from '@/lib/group/annualFilm';
import { avatarRoster,fillAvatarSlots } from '@/lib/group/portraitShapes';
import { Avatar } from '../shared';
import { SharePicture } from './SharePicture';
// The offline image exporter can reliably paint the raster version of dinnerPot.svg.
import dinnerPot from './dinnerPot.png?inline';
import './ArcadeStages.css';
import './DinnerComic.css';

const beats = [
  { tag: '发起邀约', line: '下次一起吃饭！', reply: '好啊，哪天？', seats: 5 },
  { tag: '正在选日子', line: '那就星期八。', reply: '我翻翻日历……', seats: 5 },
  { tag: '订座成功？', line: '行，32 号见！', reply: '下次 ＝ 星期八 ＝ 32 号', seats: 6 },
];

function DinnerProp({ beat }: { beat: number }) {
  if (beat > 0) return <div className={'dc-calendar prop-'+beat} aria-hidden="true">
    <i/><i/><small>{beat === 1 ? '每周日历' : '订座日期'}</small>
    <strong>{beat === 1 ? '星期八' : '32'}</strong>
    <span>{beat === 1 ? '一 二 三 四 五 六 日 …' : '号　·　留好位啦'}</span>
  </div>;
  return <img className="dc-pot" src={dinnerPot} alt="" />;
}

export function DinnerComic({ members, name, year, onSharing, inspect }: {
  members: FilmMember[]; name: string; year: string; onSharing: (v: boolean) => void; inspect: (i: number) => void;
}) {
  const scene=useRef<HTMLElement>(null);
  const cast=useMemo(()=>beats.map(({seats},i)=>fillAvatarSlots(
    avatarRoster(members.length).map(j=>(j+i*5)%members.length),seats)),[members.length]);
  return <section ref={scene} className="ad-page dinner-comic" aria-label="第二幕：下次一起吃饭">
    <header><small>02 / 群友小剧场</small><h2>下次一起吃饭</h2></header>
    <ol className="dc-strip">{beats.map((b,i) => <li key={i}>
      <div className={'dc-panel dc-p'+i}>
        <div className="dc-lines"><small><span>0{i+1} · {b.tag}</span></small><strong><span>{b.line}</span></strong><em><span>{b.reply}</span></em></div>
        <DinnerProp beat={i}/><div className="dc-faces">{cast[i].map((k,j)=>
          <button key={j} type="button" title={members[k].name} aria-label={'查看'+members[k].name+'的印象'} onClick={()=>inspect(k)}><Avatar member={members[k]}/></button>
        )}</div>
      </div>
    </li>)}</ol>
    <footer><span className="dc-caption">群友客串 · 虚构小剧场</span>
      <SharePicture label="保存饭局漫画" onChange={onSharing} snapshot={()=>({kind:'dinner',name,year,scene:scene.current!})}/></footer>
  </section>;
}
