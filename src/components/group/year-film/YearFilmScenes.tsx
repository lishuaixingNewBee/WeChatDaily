import { useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { FilmMember,FilmStats,Letter } from '@/lib/group/annualFilm';
import { drawPortraitThemes } from '@/lib/group/portraitShapes';
import { TopicWall } from './TopicWall';
import {DinnerComic} from './DinnerComic';
import {SnowGlass} from './SnowGlass';
import {WinterPost} from './WinterPost';
import {PaintedScenery} from './PaintedScenery';
import {HappyValleyBackdrop,HappyValleySign} from './HappyValley';
import { PortraitTree,PortraitMosaic } from './PortraitArt';
import {SharePicture} from './SharePicture';
const label=(n:string,t:string)=><div className="ad-kicker"><i/>第 {n} 格 · {t}</div>;
type Props={onSharing:(v:boolean)=>void;step:number;s:FilmStats;letters:Letter[];name:string;year:string;demo:boolean;broadcast:string[];stopped:boolean;paused:boolean;
 stop:()=>void;onWipe:()=>void;inspect:(i:number)=>void;words:(w:string)=>void;tone:()=>void;chime:()=>void;};
function GroupPortrait({members,inspect,name,year,onSharing,tone,stop,paused}:Pick<Props,'inspect'|'name'|'year'|'onSharing'|'tone'|'stop'|'paused'>&{members:FilmMember[]}){
 const scene=useRef<HTMLElement>(null);
 const [{deck,cycle},setDraw]=useState(()=>({deck:drawPortraitThemes(),cycle:0}));
 const theme=deck[0];
 function next(){
   setDraw({deck:deck.length>1?deck.slice(1):drawPortraitThemes(theme),cycle:cycle+1});
   stop();
   tone();
 }
 return <section ref={scene} className="ad-page ad-cast pa-cast holiday-ball"><HappyValleyBackdrop paused={paused}/>{label('05','全员合影')}<h2>{theme.title}</h2><HappyValleySign/>
   <PortraitMosaic members={members} inspect={inspect} cycle={cycle} theme={theme}/>
   <div className="pa-cast-actions"><button type="button" className="ad-inline" onClick={next} disabled={!members.length}><RotateCcw size={14}/>换个造型</button><SharePicture label="保存群友合影" onChange={onSharing} snapshot={()=>({kind:'smile',name,year,scene:scene.current!})}/></div></section>;
}
export function YearFilmScenes({onSharing,step,s,letters,name,year,demo,broadcast,stopped,paused,stop,onWipe,inspect,words,tone,chime}:Props){
 const members=useMemo(()=>letters.map(l=>l.member),[letters]);
 const range=s.days?(s.start===s.end?s.start:s.start+' 至 '+s.end):'尚无可归年的记录';
 if(step===0)return <section className="ad-page ad-opening pa-opening"><PaintedScenery world="square"/>{label('01','我们的这一年')}<h2 className="ad-name">{name}</h2><div className="ad-year">{year&&<b>{year}</b>} 年度总结</div>
   <PortraitTree name={name} year={year} onSharing={onSharing} members={members} stopped={stopped} inspect={inspect}/>
   <SnowGlass paused={stopped} onWipe={onWipe}/><div className="ad-stat-strip"><span><b>{s.count}</b> 条消息</span><span><b>{s.counts.filter(Boolean).length}</b> 位发言群友</span><small>{demo?'示例数据 · ':''}记录范围：{range}</small></div></section>;
 if(step===1)return <DinnerComic members={members} name={name} year={year} onSharing={onSharing} inspect={inspect}/>;
 if(step===2)return <TopicWall topics={s.topics} members={members} year={year} stop={stop} inspect={inspect} tone={tone}/>;
 if(step===4)return <GroupPortrait members={members} inspect={inspect} name={name} year={year} onSharing={onSharing} tone={tone} stop={stop} paused={paused}/>;
 return <WinterPost paused={stopped} broadcast={broadcast} name={name} year={year} words={words} chime={chime}/>;
}
