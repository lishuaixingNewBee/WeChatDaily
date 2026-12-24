import {useState,type CSSProperties} from 'react';
import {Avatar} from '../shared';
import type {Letter} from '@/lib/group/annualFilm';
import {FLIGHT_LANES,FLIGHT_LAP,flyerIndex} from '@/lib/group/portraitShapes';

function Lane({lane,letters,inspect}:{lane:number;letters:Letter[];inspect:(i:number)=>void}){
 const [lap,setLap]=useState(0);
 const index=flyerIndex(letters.length,lane,lap),m=letters[index].member;
 const angle=(lane*137+10)*Math.PI/180, dx=37*Math.cos(angle),dy=38*Math.sin(angle);
 return <button className="pa-flyer" aria-label={'查看'+m.name+'的 AI 总结'} data-member={index} onClick={()=>inspect(index)}
 style={{'--dx':dx+'cqw','--dy':dy+'cqh','--tilt':(lane%2?-9:12)+'deg',animationDuration:FLIGHT_LAP+'ms',animationDelay:-(lane*149%4200+170)+'ms'} as CSSProperties}
 onAnimationIteration={e=>{if(e.target===e.currentTarget)setLap(l=>l+1);}}><Avatar member={m}/><span>{m.name}</span></button>;
}
export function PeopleFlight({letters,inspect,wide}:{letters:Letter[];inspect:(i:number)=>void;wide:()=>void}){
 return <section className="ad-page pa-sky"><div className="ad-kicker"><i/>04 · 群友放映室</div><h2>我们，一个不少。</h2><p>{letters.length} 位群友依次飞向远方 · 轻点头像看 AI 总结</p>
 <div className="pa-airspace"><div className="pa-horizon"/><i className="pa-beacon"/>{letters.slice(0,FLIGHT_LANES).map((_,lane)=><Lane key={lane} lane={lane} letters={letters} inspect={inspect}/>)}
 {!letters.length&&<span>报告中暂时没有成员名册。</span>}</div><button className="pa-sky-link ad-inline" disabled={!letters.length} onClick={wide}>展开 2027 全员合影 ↗</button></section>;
}
