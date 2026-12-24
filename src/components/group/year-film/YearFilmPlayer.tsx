import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Search, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useRef, useState } from 'react';
import { assignWishes, chapters, drawBroadcast, type FilmStats, type FilmMember } from '@/lib/group/annualFilm';
import { YearFilmScenes } from './YearFilmScenes';
import { WindowLift } from './WindowLift';
import { ChorusOverlay, type Overlay } from './ChorusOverlay';
const durations=[7200,8500,10500,0,10000,0];
export function YearFilmPlayer({stats,members,name,year,years,selectYear,demo}:{
 stats:FilmStats;members:FilmMember[];name:string;year:string;years:string[];selectYear:(y:string)=>void;demo:boolean;
}){
 const [run,setRun]=useState(()=>({letters:assignWishes(members),broadcast:drawBroadcast()}));
 const [step,setStep]=useState(0),[overlay,setOverlay]=useState<Overlay|null>(null),[target,setTarget]=useState<{index:number;sequence:number}|null>(null);
 const [hidden,setHidden]=useState(document.hidden),[paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const stopped=paused||hidden||!!overlay,clock=useRef({step:-1,remaining:0});
 useEffect(()=>{const fn=()=>setHidden(document.hidden);document.addEventListener('visibilitychange',fn);return()=>document.removeEventListener('visibilitychange',fn);},[]);
 useEffect(()=>{if(clock.current.step!==step)clock.current={step,remaining:durations[step]};
   if(stopped||!durations[step])return;
   const start=performance.now(),timer=setTimeout(()=>setStep(step+1),clock.current.remaining);
   return()=>{clearTimeout(timer);clock.current.remaining=Math.max(0,clock.current.remaining-(performance.now()-start));};
 },[step,stopped]);
 function go(s:number){setTarget(null);setStep(Math.max(0,Math.min(chapters.length-1,s)));}
 function replay(){setRun({letters:assignWishes(members),broadcast:drawBroadcast()});setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches);go(0);}
 const wide=()=>setOverlay({kind:'wide'}),search=()=>setOverlay({kind:'find'}),stop=()=>setPaused(true);
 return <div className="yf-cinema" data-paused={stopped} onKeyDown={e=>{if(overlay||(e.target as HTMLElement).closest('input,select,textarea'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(step+(e.key==='ArrowLeft'?-1:1));}}}>
   <header className="yf-head"><div className="roof-mast">天台照相馆 <span>· 年度短片</span></div><div className="yf-head-actions">
    {years.length>1?<select aria-label="短片年份" value={year} onChange={e=>selectYear(e.target.value)}>{years.map(y=><option key={y}>{y}</option>)}</select>:<small>{year}</small>}
    {!!members.length&&<button className="yf-icon" aria-label="在名册中找群友" onClick={search}><Search size={16}/></button>}<Dialog.Close className="yf-x" aria-label="退出短片"><X size={16}/></Dialog.Close></div></header>
   <div className="yf-screen">
    {step===3?<WindowLift letters={run.letters} stopped={stopped} stop={stop} finish={()=>go(4)} focus={target} search={search} wide={wide} inspect={index=>setOverlay({kind:'member',index})}/>:
     <YearFilmScenes key={step} step={step} s={stats} letters={run.letters} name={name} year={year} demo={demo} broadcast={run.broadcast} stopped={stopped} stop={stop} go={go} wide={wide} words={active=>setOverlay({kind:'words',active})}/>}
   </div>
   <footer className="yf-console"><nav className="yf-chapters" aria-label="短片章节">{chapters.map((c,i)=><button key={c} aria-label={'跳到'+c} aria-current={step===i?'step':undefined} onClick={()=>go(i)}><i data-lit={step>=i}/>{c}</button>)}</nav>
    <div className="yf-transport"><small>第 {step+1} 幕 / 6</small><button className="yf-icon" disabled={!step} onClick={()=>go(step-1)} aria-label="上一镜"><ChevronLeft size={17}/></button>
     <button className="yf-control" onClick={()=>step===5?replay():setPaused(!paused)}>{step===5?<RotateCcw size={14}/>:paused?<Play size={14}/>:<Pause size={14}/>} {step===5?'重播':paused?'继续':'暂停'}</button>
     <button className="yf-icon" disabled={step===5} onClick={()=>go(step+1)} aria-label="下一镜"><ChevronRight size={17}/></button></div></footer>
    {overlay&&<ChorusOverlay overlay={overlay} letters={run.letters} close={()=>setOverlay(null)} locate={index=>{setOverlay(null);setStep(3);setTarget(t=>({index,sequence:(t?.sequence??0)+1}));setPaused(true);}}/>}
 </div>;
}
