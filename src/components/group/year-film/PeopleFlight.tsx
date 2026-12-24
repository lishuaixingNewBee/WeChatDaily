import { useEffect,useRef,useState,type CSSProperties } from 'react';
import type { Letter } from '@/lib/group/annualFilm';
import { Avatar } from '../shared';
const spots=[[16,18],[51,12],[82,22],[32,40],[69,44],[11,60],[88,66],[44,69],[23,85],[65,85]];
export function PeopleFlight({letters,stopped,inspect,done}:{letters:Letter[];stopped:boolean;inspect:(i:number)=>void;done:()=>void}){
 const [wave,setWave]=useState(0),pages=Math.max(1,Math.ceil(letters.length/spots.length));
 const complete=useRef(done);complete.current=done;
 useEffect(()=>{if(stopped)return;const timer=setTimeout(()=>{if(wave+1<pages)setWave(w=>w+1);else complete.current();},4400);return()=>clearTimeout(timer);},[wave,pages,stopped]);
 return <div className="ad-flight" aria-label="全屏飞入的群友头像"><div className="ad-flight-sweep" aria-hidden="true"/>
   {letters.slice(wave*spots.length,(wave+1)*spots.length).map(({member},i)=>{const [x,y]=spots[i];return <button key={member.id} className="ad-flying-person" aria-label={'查看'+member.name} onClick={()=>inspect(wave*spots.length+i)}
     style={{left:x+'%',top:y+'%','--fx':(50-x)+'cqw','--fy':(100-y)+'cqh','--turn':(i%2?-37:36)+'deg','--delay':(i*62)+'ms','--color':(i%3===0?'#d16847':i%3===1?'#65897b':'#c5a257')} as CSSProperties}>
     <Avatar member={member}/><span>{member.name}</span></button>;})}
   {!letters.length&&<p>这份报告没有提供成员名册。</p>}
   <small className="ad-flight-count">{letters.length?'名册 '+(wave*spots.length+1)+'–'+Math.min((wave+1)*spots.length,letters.length)+' / '+letters.length:''}</small></div>;
}
