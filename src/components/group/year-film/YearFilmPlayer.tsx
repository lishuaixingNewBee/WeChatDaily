import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Search, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { assignWishes, chapters, drawBroadcast, makeFrames, wallLayout, type FilmStats, type FilmMember } from '@/lib/group/annualFilm';
import { YearFilmScenes } from './YearFilmScenes';
import { ChorusOverlay, type Overlay } from './ChorusOverlay';
type Position={chapter:number;anchor:number};
export function YearFilmPlayer({stats,members,name,year,years,selectYear,demo}:{
 stats:FilmStats;members:FilmMember[];name:string;year:string;years:string[];selectYear:(y:string)=>void;demo:boolean;
}){
 const [run,setRun]=useState(()=>({letters:assignWishes(members),broadcast:drawBroadcast()}));
 const [pos,setPos]=useState<Position>({chapter:0,anchor:0}),[overlay,setOverlay]=useState<Overlay|null>(null);
 const [highlight,setHighlight]=useState<number|null>(null),[hidden,setHidden]=useState(document.hidden);
 const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const screen=useRef<HTMLDivElement>(null),nextRef=useRef<()=>void>(()=>{}),focusControl=useRef<HTMLButtonElement>(null);
 const [layout,setLayout]=useState(()=>wallLayout(window.innerWidth,window.innerHeight-130,members.length));
 useLayoutEffect(()=>{
   const node=screen.current;if(!node)return;
   const measure=()=>{const next=wallLayout(node.clientWidth,node.clientHeight,members.length);
     setLayout(p=>p.columns===next.columns&&p.rows===next.rows?p:next);};
   measure();const ro=new ResizeObserver(measure);ro.observe(node);return()=>ro.disconnect();
 },[members.length]);
 const frames=useMemo(()=>makeFrames(members.length,layout.capacity),[members.length,layout.capacity]);
 const page=pos.chapter===3?Math.floor(pos.anchor/layout.capacity):pos.anchor;
 const step=Math.max(0,frames.findIndex(f=>f.chapter===pos.chapter&&f.page===page));
 const f=frames[step],stopped=paused||hidden||!!overlay;
 function jump(chapter:number,anchor=0){setHighlight(null);setPos({chapter,anchor});}
 function go(delta:number){const n=frames[Math.min(frames.length-1,Math.max(0,step+delta))];jump(n.chapter,n.chapter===3?n.page*layout.capacity:n.page);}
 nextRef.current=()=>go(1);
 const clock=useRef({key:'',remaining:0});const frameKey=f.chapter+'/'+f.page;
 useEffect(()=>{const fn=()=>setHidden(document.hidden);document.addEventListener('visibilitychange',fn);return()=>document.removeEventListener('visibilitychange',fn);},[]);
 useEffect(()=>{
   if(clock.current.key!==frameKey)clock.current={key:frameKey,remaining:f.duration};
   if(stopped||!f.duration)return;
   const start=performance.now(),t=setTimeout(()=>nextRef.current(),clock.current.remaining);
   return()=>{clearTimeout(t);clock.current.remaining=Math.max(0,clock.current.remaining-(performance.now()-start));};
 },[frameKey,f.duration,stopped]);
 function replay(){setRun({letters:assignWishes(members),broadcast:drawBroadcast()});setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches);jump(0);}
 return <div className="yf-cinema" data-paused={stopped} onKeyDown={e=>{
   if(overlay||e.altKey||e.ctrlKey||e.metaKey||(e.target as HTMLElement).closest('input,select,textarea'))return;
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(e.key==='ArrowLeft'?-1:1);}
 }}>
   <header className="yf-head"><div className="yf-label"><i/>群聊影像档案</div><div className="yf-head-actions">
     {years.length>1?<select aria-label="短片年份" value={year} onChange={e=>selectYear(e.target.value)}>{years.map(y=><option key={y}>{y}</option>)}</select>:<small>{year||'群聊'} / 放映中</small>}
     {members.length>0&&<button className="yf-icon" aria-label="在名册中找群友" onClick={()=>setOverlay({kind:'find'})}><Search size={16}/></button>}
     <Dialog.Close className="yf-x" aria-label="退出短片"><X size={17}/></Dialog.Close></div></header>
   <div className="yf-screen" ref={screen}><YearFilmScenes key={frameKey} frame={f} stats={stats} letters={run.letters} name={name} year={year} demo={demo} paused={stopped}
      columns={layout.columns} capacity={layout.capacity} highlight={highlight} broadcast={run.broadcast} panorama={()=>setOverlay({kind:'wide'})} search={()=>setOverlay({kind:'find'})} wishes={()=>setOverlay({kind:'words',active:run.broadcast[f.page]})} inspect={index=>setOverlay({kind:'member',index})}/></div>
   <footer className="yf-console"><nav className="yf-chapters" aria-label="短片章节">{chapters.map((c,i)=><button key={c} aria-label={'跳到'+c} aria-current={f.chapter===i?'step':undefined} onClick={()=>jump(i)}><i data-lit={f.chapter>=i}/>{c}</button>)}</nav>
    <div className="yf-transport"><small>{String(step+1).padStart(2,'0')} / {String(frames.length).padStart(2,'0')}</small>
      <button className="yf-icon" disabled={!step} onClick={()=>go(-1)} aria-label="上一镜"><ChevronLeft size={17}/></button>
      <button ref={focusControl} className="yf-control" onClick={()=>f.duration?setPaused(!paused):replay()}>{!f.duration?<RotateCcw size={14}/>:paused?<Play size={14}/>:<Pause size={14}/>}
      {!f.duration?'重播':paused?'继续':'暂停'}</button>
      <button className="yf-icon" disabled={step===frames.length-1} onClick={()=>go(1)} aria-label="下一镜"><ChevronRight size={17}/></button></div></footer>
   {overlay&&<ChorusOverlay overlay={overlay} letters={run.letters} close={()=>setOverlay(null)} locate={i=>{setOverlay(null);setPos({chapter:3,anchor:i});setHighlight(i);setPaused(true);requestAnimationFrame(()=>screen.current?.querySelector<HTMLElement>('[data-highlight=true]')?.focus({preventScroll:true}));}}/>}
 </div>;
}
