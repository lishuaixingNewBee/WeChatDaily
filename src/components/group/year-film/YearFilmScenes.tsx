import { useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { type FilmStats,type Letter } from '@/lib/group/annualFilm';
import { TopicWall } from './TopicWall';
import {DinnerComic} from './DinnerComic';
import {SnowGlass} from './SnowGlass';
import {FestiveFrame} from './StageSet';
import {WinterPost} from './WinterPost';
import {PaintedScenery} from './PaintedScenery';
import { PortraitTree,PortraitSmile } from './PortraitArt';
import {SharePicture} from './SharePicture';
const label=(n:string,t:string)=><div className="ad-kicker"><i/>第 {n} 格 · {t}</div>;
type Props={onSharing:(v:boolean)=>void;step:number;s:FilmStats;letters:Letter[];name:string;year:string;demo:boolean;broadcast:string[];stopped:boolean;
 stop:()=>void;next:()=>void;onWipe:()=>void;inspect:(i:number)=>void;words:(w:string)=>void;tone:()=>void;chime:()=>void;};
export function YearFilmScenes({onSharing,step,s,letters,name,year,demo,broadcast,stopped,stop,next,onWipe,inspect,words,tone,chime}:Props){
 const [cycle,setCycle]=useState(0),smile=useRef<HTMLElement>(null);
 const members=useMemo(()=>letters.map(l=>l.member),[letters]);
 const range=s.days?(s.start===s.end?s.start:s.start+' 至 '+s.end):'尚无可归年的记录';
 if(step===0)return <section className="ad-page ad-opening pa-opening"><PaintedScenery world="square"/>{label('01','我们的这一年')}<h2 className="ad-name">{name}</h2><div className="ad-year">{year&&<b>{year}</b>} 年度总结</div>
   <PortraitTree name={name} year={year} onSharing={onSharing} members={members} stopped={stopped} inspect={inspect}/>
   <SnowGlass paused={stopped} onWipe={onWipe}/><button className="snow-next" onClick={next}>看饭局漫画 →</button><div className="ad-stat-strip"><span><b>{s.count}</b> 条消息</span><span><b>{s.counts.filter(Boolean).length}</b> 位发言群友</span><small>{demo?'示例数据 · ':''}记录范围：{range}</small></div></section>;
 if(step===1)return <DinnerComic members={members} next={next} inspect={inspect}/>;
 if(step===2)return <TopicWall topics={s.topics} members={members} year={year} stop={stop} inspect={inspect} tone={tone}/>;
 if(step===4)return <section ref={smile} className="ad-page ad-cast pa-cast holiday-ball"><FestiveFrame/><PaintedScenery world="ball"/>{label('05','全员合影')}<h2>人都到齐，<br/>笑一个！</h2>
   <PortraitSmile members={members} inspect={inspect} cycle={cycle}/>
   <div className="pa-cast-actions"><button className="ad-inline" onClick={()=>{setCycle(n=>n+1);tone();}} disabled={!letters.length}><RotateCcw size={14}/>打散再拼</button><SharePicture label="保存笑脸合影" onChange={onSharing} snapshot={()=>({kind:'smile',name,year,scene:smile.current!})}/></div></section>;
 return <WinterPost paused={stopped} broadcast={broadcast} name={name} year={year} words={words} chime={chime}/>;
}
