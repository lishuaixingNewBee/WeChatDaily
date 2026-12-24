import { Pause,Play,Search,Volume2,VolumeX,X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { useEffect,useRef,useState } from 'react';
import { assignWishes,chapters,drawBroadcast,type FilmStats,type FilmMember } from '@/lib/group/annualFilm';
import { YearFilmScenes } from './YearFilmScenes';
import { WindowLift } from './WindowLift';
import { ChorusOverlay,type Overlay } from './ChorusOverlay';
import { useFilmAudio } from './useFilmAudio';
import { usePageGestures } from './usePageGestures';
const durations=[9300,15500,13500,0,0,0];
export function YearFilmPlayer({stats,members,name,year,years,selectYear,demo}:{
 stats:FilmStats;members:FilmMember[];name:string;year:string;years:string[];selectYear:(y:string)=>void;demo:boolean;
}){
 const [run,setRun]=useState(()=>({letters:assignWishes(members),broadcast:drawBroadcast()}));
 const [step,setStep]=useState(0),[overlay,setOverlay]=useState<Overlay|null>(null),[target,setTarget]=useState<{index:number;sequence:number}|null>(null);
 const [hidden,setHidden]=useState(document.hidden),[paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const stopped=paused||hidden||!!overlay,clock=useRef({step:-1,remaining:0});
 const sound=useFilmAudio(step,stopped);
 function go(n:number){const s=Math.min(5,Math.max(0,n));if(s===step)return;setTarget(null);setStep(s);sound.accent(s);}
 function turn(d:number){if(overlay)return;if(step===5&&d>0){setRun({letters:assignWishes(members),broadcast:drawBroadcast()});go(0);}else go(step+d);}
 const ref=usePageGestures(turn);
 useEffect(()=>{const fn=()=>setHidden(document.hidden);document.addEventListener('visibilitychange',fn);return()=>document.removeEventListener('visibilitychange',fn);},[]);
 useEffect(()=>{if(clock.current.step!==step)clock.current={step,remaining:durations[step]};
   if(stopped||!durations[step])return;const start=performance.now(),timer=setTimeout(()=>setStep(step+1),clock.current.remaining);
   return()=>{clearTimeout(timer);clock.current.remaining=Math.max(0,clock.current.remaining-(performance.now()-start));};
 },[step,stopped]);
 const wide=()=>setOverlay({kind:'wide'}),search=()=>setOverlay({kind:'find'}),stop=()=>setPaused(true),inspect=(index:number)=>{sound.accent(index);setOverlay({kind:'member',index});};
 return <div className="yf-cinema" data-paused={stopped} onKeyDown={e=>{if(overlay||(e.target as HTMLElement).closest('input,select,textarea'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}}}>
   <header className="ad-head"><div className="ad-identity"><span title={name}>{name}</span><small>{year} 年度总结</small></div>
   <div className="ad-tools">{years.length>1&&<select aria-label="短片年份" value={year} onChange={e=>selectYear(e.target.value)}>{years.map(y=><option key={y}>{y}</option>)}</select>}
   <button aria-label={sound.enabled?'关闭声音':'开启声音'} aria-pressed={sound.enabled} title={sound.enabled?'关闭声音':'开启声音'} onClick={sound.toggle}>{sound.enabled?<Volume2 size={16}/>:<VolumeX size={16}/>}</button>
   <button aria-label={paused?'继续播放':'暂停播放'} title={paused?'继续播放':'暂停播放'} onClick={()=>setPaused(!paused)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>
   {members.length>0&&<button aria-label="在名册中找群友" title="找群友" onClick={search}><Search size={15}/></button>}
   <Dialog.Close aria-label="退出短片"><X size={17}/></Dialog.Close></div></header>
   <div className="ad-progress" aria-hidden="true">{chapters.map((c,i)=><i key={c} data-active={i<=step}/>)}</div>
   <div className="yf-screen ad-screen" ref={ref} data-step={step} tabIndex={0} aria-label="年度总结画面，左右滑动或用方向键翻页">
    {step===3?<WindowLift letters={run.letters} stopped={stopped} stop={stop} finish={()=>go(4)} focus={target} search={search} wide={wide} inspect={inspect}/>:
    <YearFilmScenes key={step} step={step} s={stats} letters={run.letters} name={name} year={year} demo={demo} broadcast={run.broadcast} stopped={stopped} stop={stop} next={()=>go(5)} wide={wide} words={active=>setOverlay({kind:'words',active})} inspect={inspect} tone={()=>sound.accent(step+1)} chime={sound.chime}/>}
   </div>
   <div className="ad-guide"><span>0{step+1} / 06 · {chapters[step]}</span><span>{step===5?'左滑重看 · 右滑回顾':step===3?'上下看群友 · 左右翻页':'← 左右滑动翻页 →'}</span></div>
   {overlay&&<ChorusOverlay overlay={overlay} letters={run.letters} stats={stats} name={name} close={()=>setOverlay(null)} locate={index=>{setOverlay(null);setStep(3);setTarget(t=>({index,sequence:(t?.sequence??0)+1}));setPaused(true);}}/>}
 </div>;
}
