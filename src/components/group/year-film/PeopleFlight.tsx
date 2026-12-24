import {useState,type CSSProperties} from 'react';
import {Avatar} from '../shared';
import type {Letter,FilmStats} from '@/lib/group/annualFilm';
import {FLIGHT_LANES,FLIGHT_LAP,flyerIndex} from '@/lib/group/portraitShapes';

type Cast={letters:Letter[];phrases:FilmStats['phrases'];inspect:(i:number)=>void};
function Lane({lane,letters,phrases,inspect,start}:{lane:number;start:number}&Cast){
 const [lap,setLap]=useState(0),i=flyerIndex(letters.length,lane,start+lap),m=letters[i].member,p=phrases.get(i);
 return <div className="cast-track"><button className="cast-pass" data-member={i} title={m.name} aria-label={'查看'+m.name+'的 AI 总结'} onClick={()=>inspect(i)}
 style={{'--lag':-(.26+(lane*17%43)/100)*FLIGHT_LAP+'ms','--lap':FLIGHT_LAP+'ms','--lane-ink':['#eba379','#8fcbb8','#e6cd8a'][lane%3]} as CSSProperties}
 onAnimationIteration={e=>{if(e.target===e.currentTarget)setLap(n=>n+1);}}><Avatar member={m}/><span><b>{m.name}</b>{p&&<em title={'本人说过 '+p.count+' 次'}>“{p.text}”</em>}</span></button></div>;
}
export function PeopleFlight({letters,phrases,inspect,wide}:{wide:()=>void}&Cast){
 const [page,setPage]=useState(0);
 return <section className="ad-page pa-sky"><div className="ad-kicker"><i/>04 · 群友放映室</div><h2>我们，一个不少。</h2><p>共 {letters.length} 位群友 · 听听那些熟悉的话</p>
 <div className="pa-airspace cast-stream">{letters.slice(0,FLIGHT_LANES).map((_,lane)=><Lane key={lane} start={page} lane={lane} letters={letters} phrases={phrases} inspect={inspect}/>)}
 {!letters.length&&<span>报告中暂时没有成员名册。</span>}</div><div className="cast-links"><button className="ad-inline cast-static-next" onClick={()=>setPage(n=>n+1)} disabled={letters.length<=FLIGHT_LANES}>换一批群友</button><button className="ad-inline" disabled={!letters.length} onClick={wide}>2027 全员合影 ↗</button></div></section>;
}
