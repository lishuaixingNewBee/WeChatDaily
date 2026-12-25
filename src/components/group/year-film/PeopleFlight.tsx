import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {Heart,Radio} from 'lucide-react';
import {Avatar} from '../shared';
import type {Letter,FilmStats} from '@/lib/group/annualFilm';
import {FLIGHT_LANES,FLIGHT_CAPACITY,avatarRoster,fillAvatarSlots,flyerIndex,flightPeriod} from '@/lib/group/portraitShapes';
import {ChristmasBackdrop} from './StageSet';
import {SharePicture} from './SharePicture';
type Cast={letters:Letter[];s:FilmStats;inspect:(i:number)=>void};

function Bullet({slot,slots,letters,s,inspect,start}:{slot:number;slots:number[];start:number}&Cast){
 const [lap,setLap]=useState(0);
 const index=letters.length<FLIGHT_CAPACITY?slots[(slot+lap)%slots.length]:flyerIndex(letters.length,slot,lap+start);
 const m=letters[index].member,p=s.phrases.get(index);
 const samples=s.byMember.get(index),sample=samples?.[(lap+start)%(samples?.length||1)];
 const row=slot%FLIGHT_LANES,period=flightPeriod(row),phase=(row*.137+.15+Math.floor(slot/FLIGHT_LANES)*.5)%1;
 return <button className="cast-pass live-bullet" aria-label={'查看'+m.name+'的 AI 总结'} data-member={index} data-quiet={!p&&!sample||undefined}
 style={{'--lag':-(phase*period)+'ms','--lap':period+'ms','--lane-ink':['#f3b392','#96d4c7','#e1c995','#b5bfe5'][row%4]} as CSSProperties}
 onClick={()=>inspect(index)} onAnimationIteration={e=>{if(e.target===e.currentTarget)setLap(l=>l+1);}}>
 <Avatar member={m}/><span className="comic-dialogue"><b>{m.name}</b>{p?<em data-kind="repeat">“{p.text}”</em>:sample?<span className="live-sample" data-quote-id={sample.id}>{sample.text}</span>:<small>在这张合影里</small>}</span></button>;
}
export function PeopleFlight({letters,s,inspect,name,year,onSharing}:{name:string;year:string;onSharing:(v:boolean)=>void}&Cast){
 const scene=useRef<HTMLElement>(null);
 const slots=useMemo(()=>fillAvatarSlots(avatarRoster(letters.length),FLIGHT_CAPACITY),[letters.length]);
 const [page,setPage]=useState(0),[hearts,setHearts]=useState<number[]>([]),serial=useRef(0),timers=useRef<ReturnType<typeof setTimeout>[]>([]);
 useEffect(()=>()=>{timers.current.forEach(clearTimeout);},[]);
 function react(){const id=++serial.current;setHearts(old=>[...old.slice(-7),id]);const t=setTimeout(()=>{setHearts(old=>old.filter(v=>v!==id));timers.current=timers.current.filter(x=>x!==t);},2100);timers.current.push(t);}
 return <section ref={scene} className="ad-page pa-sky live-room"><ChristmasBackdrop/><div className="ad-kicker"><i/>第 04 格 · 群友弹幕</div><header className="live-head"><div className="live-badge"><Radio size={13}/> 对白回放</div><h2>我们，<br/><em>一个不少。</em></h2><div className="live-meta"><span className="live-heads">{slots.slice(0,4).map((i,k)=><Avatar key={k} member={letters[i].member}/>)}</span><small>{letters.length} 位群友同框</small></div></header>
 <div className="pa-airspace cast-stream live-stream">{slots.slice(0,FLIGHT_LANES).map((_,row)=><div className="cast-track" key={row}>
 {[row,row+FLIGHT_LANES].map(slot=><Bullet key={slot} start={page} slot={slot} slots={slots} letters={letters} s={s} inspect={inspect}/>)}</div>)}{!letters.length&&<span>报告中没有成员名册。</span>}</div>
 <div className="fanshen-prop"><span className="fanshen-sign">
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
   <rect x="4" y="2" width="12" height="12" rx="3"/><path d="M4 8h12M7 14l-3 4m9-4 3 4M7 11h.1m5.9 0h.1"/>
  </svg>
  <span>翻身站<small>Fanshen</small></span>
 </span></div>
 <div className="live-dock"><span className="live-on"><i/> 群聊回放中</span><button className="cast-static-next film-action" onClick={()=>setPage(p=>p+1)} disabled={letters.length<=FLIGHT_CAPACITY}>换一批</button>
 <SharePicture label="保存群友弹幕截屏" onChange={onSharing} snapshot={()=>({kind:'flight',name,year,scene:scene.current!})}/>
 <button className="film-round live-like" aria-label="送一颗心" title="送一颗心" onClick={react}><Heart/></button></div><div className="live-hearts" aria-hidden="true">{hearts.map(i=><span key={i} className="comic-pop" style={{'--sway':((i*29)%54-27)+'px'} as CSSProperties}><Heart/>扑通！</span>)}</div></section>;
}
