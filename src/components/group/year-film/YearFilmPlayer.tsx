import { Ellipsis,MoveHorizontal,Pause,Play,Search,Volume2,VolumeX,X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { useEffect,useRef,useState } from 'react';
import { assignWishes,chapters,drawBroadcast,type FilmStats,type FilmMember } from '@/lib/group/annualFilm';
import { YearFilmScenes } from './YearFilmScenes';
import { PeopleFlight } from './PeopleFlight';
import { FLIGHT_CAPACITY, flightPeriod } from '@/lib/group/portraitShapes';
import { ChorusOverlay,type Overlay } from './ChorusOverlay';
import { useFilmAudio,type FilmAudioBus } from './useFilmAudio';
import { usePageGestures } from './usePageGestures';

export function YearFilmPlayer({audio,stats,members,name,year,years,selectYear,demo,initialPerson}:{
 audio:FilmAudioBus;initialPerson:number|null;stats:FilmStats;members:FilmMember[];name:string;year:string;years:string[];selectYear:(y:string)=>void;demo:boolean;
}){
 const [run,setRun]=useState(()=>({letters:assignWishes(members),broadcast:drawBroadcast()}));
 const [step,setStep]=useState(0),[overlay,setOverlay]=useState<Overlay|null>(initialPerson===null?null:{kind:'member',index:initialPerson});
 const canvas=useRef<HTMLDivElement>(null), controls=useRef<HTMLDivElement>(null);
 const [menu,setMenu]=useState(false),[hint,setHint]=useState(true);
 const back=useRef<Overlay|null>(null);
 const duration=[55000,15500,13500,Math.max(3,Math.ceil(members.length/FLIGHT_CAPACITY)+1)*flightPeriod(2),16500,0][step];
 const [hidden,setHidden]=useState(document.hidden),[paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [sharing,setSharing]=useState(false);
 const [reading,setReading]=useState(false);
 const stopped=menu||sharing||paused||hidden||!!overlay,clock=useRef({step:-1,remaining:0});
 const sound=useFilmAudio(audio,menu||sharing||paused||hidden||(!!overlay&&overlay.kind!=='words'));
 function go(n:number){const s=Math.min(5,Math.max(0,n));if(s===step)return;setReading(false);setStep(s);sound.accent(s);}
 function turn(d:number){if(overlay||sharing||menu)return;setHint(false);if(step===5&&d>0){setRun({letters:assignWishes(members),broadcast:drawBroadcast()});go(0);}else go(step+d);}
 const ref=usePageGestures(turn);
 useEffect(()=>{const fn=()=>setHidden(document.hidden);document.addEventListener('visibilitychange',fn);return()=>document.removeEventListener('visibilitychange',fn);},[]);
 useEffect(()=>{if(clock.current.step!==step)clock.current={step,remaining:duration};
   if(stopped||reading||!duration)return;const start=performance.now(),timer=setTimeout(()=>setStep(step+1),clock.current.remaining);
   return()=>{clearTimeout(timer);clock.current.remaining=Math.max(0,clock.current.remaining-(performance.now()-start));};
 },[step,stopped,reading,duration]);
 useEffect(()=>{if(!hint||overlay||sharing||menu)return;const t=setTimeout(()=>setHint(false),2900);return()=>clearTimeout(t);},[hint,overlay,sharing,menu]);
 useEffect(()=>{if(!menu)return;
  const outside=(e:PointerEvent)=>{if(!controls.current?.contains(e.target as Node))setMenu(false);};
  const esc=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();setMenu(false);controls.current?.querySelector<HTMLButtonElement>('.film-menu-toggle')?.focus();}};
  document.addEventListener('pointerdown',outside,true);window.addEventListener('keydown',esc,true);return()=>{document.removeEventListener('pointerdown',outside,true);window.removeEventListener('keydown',esc,true);};
 },[menu]);
 const wide=()=>setOverlay({kind:'wide'}),search=()=>setOverlay({kind:'find'}),stop=()=>setReading(true),inspect=(index:number)=>{sound.accent(index);setOverlay({kind:'member',index});};
 return <div className="yf-cinema" ref={canvas} data-paused={stopped} onKeyDown={e=>{if(overlay||(e.target as HTMLElement).closest('input,select,textarea'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}}}>
   <div ref={controls} className="film-corner"><button className="film-menu-toggle" aria-label="放映设置" aria-expanded={menu} onClick={()=>{setHint(false);setMenu(!menu);}}><Ellipsis size={19}/></button><Dialog.Close aria-label="退出短片"><X size={16}/></Dialog.Close>
    {menu&&<div className="film-menu"><small>{name} · {year}</small>
    {years.length>1&&<select aria-label="短片年份" value={year} onChange={e=>selectYear(e.target.value)}>{years.map(y=><option key={y}>{y}</option>)}</select>}
    <button aria-pressed={sound.enabled} onClick={()=>{void sound.toggle();setMenu(false);}}>{sound.enabled?<Volume2/>:<VolumeX/>}{sound.enabled?'关闭声音':'开启声音'}</button>
    <button onClick={()=>{if(reading){setReading(false);setPaused(false);}else setPaused(!paused);setMenu(false);}}>{paused||reading?<Play/>:<Pause/>}{paused||reading?'继续播放':'暂停播放'}</button>
    {!!members.length&&<button onClick={()=>{setMenu(false);search();}}><Search/>找群友</button>}</div>}
   </div>
   <div className="ad-progress" aria-hidden="true">{chapters.map((c,i)=><i key={c} data-active={i<=step}/>)}</div>
   <div className="yf-screen ad-screen" ref={ref} data-step={step} tabIndex={0} aria-label="年度总结画面，左右滑动或用方向键翻页">
    {step===3?<PeopleFlight s={stats} letters={run.letters} wide={wide} inspect={inspect}/>:
    <YearFilmScenes onSharing={setSharing} key={step} step={step} s={stats} letters={run.letters} name={name} year={year} demo={demo} broadcast={run.broadcast} stopped={stopped||reading} stop={stop} next={()=>go(step+1)} wide={wide} words={active=>setOverlay({kind:'words',active})} inspect={inspect} tone={()=>sound.accent(step+1)} chime={sound.chime}/>}
   </div>
   {hint&&step===0&&!overlay&&<div className="film-gesture"><MoveHorizontal size={17}/> 左右切剧情 · 上下擦雪</div>}
   {overlay&&<ChorusOverlay host={canvas.current?.parentElement??undefined} key={overlay.kind} overlay={overlay} year={year} letters={run.letters} name={name} close={()=>{setOverlay(back.current);back.current=null;}} locate={i=>{back.current=overlay;inspect(i);}}/>}
 </div>;
}
