import { useState } from 'react';
import { Image, RotateCcw } from 'lucide-react';
import { type FilmStats,type Letter } from '@/lib/group/annualFilm';
import {VoiceMail,LitWindows} from './MemoryBroadcast';
import {FestiveFrame} from './StageSet';
import {WinterPost} from './WinterPost';
import {PaintedScenery} from './PaintedScenery';
import { PortraitTree,PortraitSmile } from './PortraitArt';
import {useMemo} from 'react';
const label=(n:string,t:string)=><div className="ad-kicker"><i/>{n} · {t}</div>;
type Props={onSharing:(v:boolean)=>void;step:number;s:FilmStats;letters:Letter[];name:string;year:string;demo:boolean;broadcast:string[];stopped:boolean;
 stop:()=>void;next:()=>void;wide:()=>void;inspect:(i:number)=>void;words:(w:string)=>void;tone:()=>void;chime:()=>void;};
export function YearFilmScenes({onSharing,step,s,letters,name,year,demo,broadcast,stopped,stop,wide,inspect,words,tone,chime}:Props){
 const [cycle,setCycle]=useState(0);
 const members=useMemo(()=>letters.map(l=>l.member),[letters]);
 const range=s.days?(s.start===s.end?s.start:s.start+' 至 '+s.end):'尚无可归年的记录';
 if(step===0)return <section className="ad-page ad-opening pa-opening"><PaintedScenery world="square"/>{label('01','一起走过的日子')}<h2 className="ad-name">{name}</h2><div className="ad-year">{year&&<b>{year}</b>} 年度总结</div>
   <PortraitTree name={name} year={year} onSharing={onSharing} members={members} stopped={stopped} inspect={inspect}/>
   <div className="ad-stat-strip"><span><b>{s.count}</b> 条消息</span><span><b>{s.counts.filter(Boolean).length}</b> 位发言群友</span><small>{demo?'示例数据 · ':''}记录范围：{range}</small></div></section>;
 const sceneProps={s,letters,inspect,stop,tone,stopped};
 if(step===1)return <VoiceMail {...sceneProps}/>;
 if(step===2)return <LitWindows {...sceneProps}/>;
 if(step===4)return <section className="ad-page ad-cast pa-cast holiday-ball"><FestiveFrame/><PaintedScenery world="ball"/>{label('05','全员合影')}<h2>这一张笑脸，<br/>有我们每个人。</h2>
   <PortraitSmile members={members} inspect={inspect} cycle={cycle}/>
   <div className="pa-cast-actions"><button className="ad-inline" onClick={()=>{setCycle(n=>n+1);tone();}} disabled={!letters.length}><RotateCcw size={14}/>再拼一次</button><button className="ad-inline" onClick={wide} disabled={!letters.length}><Image size={14}/>全员同框</button></div></section>;
 return <WinterPost broadcast={broadcast} name={name} year={year} words={words} chime={chime}/>;
}
