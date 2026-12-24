import {useEffect,useId,useMemo,useRef,useState,type CSSProperties} from 'react';
import {Avatar} from '../shared';
import type {FilmMember} from '@/lib/group/annualFilm';
import {scatterFrames,faceInk,inkCells,treePortraits,smilePortraits,TREE_SLOTS,type Dot} from '@/lib/group/portraitShapes';
import {SharePicture} from './SharePicture';
import {WinterDrawing} from './WinterDrawing';
import {PaperSnow} from './HolidayPaper';
type People={members:FilmMember[];inspect:(i:number)=>void};
const style=(vars:Record<string,string|number>)=>vars as CSSProperties;
function Tile({m,d,i,w,h,onPick,extra={}}:{m:FilmMember;d:Dot;i:number;w:number;h:number;onPick:()=>void;extra?:Record<string,string|number>}){
 return <button type="button" className="pa-tile" data-member={d.member} aria-label={'查看'+m.name+'的 AI 总结'} title={m.name} onClick={onPick}
   style={style({left:d.x/w*100+'%',top:d.y/h*100+'%',width:d.size/w*100+'%','--tint':['#f8cf6b','#eb9f83','#b3e1b7','#fff3c7'][i%4],...extra})}><Avatar member={m}/></button>;
}
export function PortraitTree({members,inspect,stopped=false,name,year,onSharing}:{stopped?:boolean;name:string;year:string;onSharing?:(v:boolean)=>void}&People){
 const [offset,setOffset]=useState(0),[sharing,setSharing]=useState(false);const tree=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(stopped||sharing||members.length<=TREE_SLOTS||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
   const t=setInterval(()=>{if(!document.hidden)setOffset(o=>(o+TREE_SLOTS)%members.length);},5200);return()=>clearInterval(t);
 },[members.length,stopped,sharing]);
 const dots=treePortraits(members.length,offset);
 return <><div ref={tree} className="pa-tree" aria-label="群友头像圣诞树"><WinterDrawing portrait/>{dots.map((d,i)=><Tile key={i} m={members[d.member]} i={i} d={d} w={100} h={100} onPick={()=>inspect(d.member)}/>)}<PaperSnow/></div><SharePicture label="保存圣诞树分享图" onChange={v=>{setSharing(v);onSharing?.(v);}} snapshot={()=>({kind:'tree',year,name,members,dots,art:new XMLSerializer().serializeToString(tree.current!.querySelector('svg')!)})}/></>;
}
export function PortraitSmile({members,inspect,cycle}:People&{cycle:number}){
 const gold=useId();
 const dots=useMemo(()=>smilePortraits(members.length),[members.length]);
 const [seed]=useState(()=>Math.floor(Math.random()*0xffffffff));
 const scatter=useMemo(()=>scatterFrames(dots,seed+cycle*2654435761),[dots,cycle,seed]);
 return <div key={cycle} className="pa-smile" aria-label={'由 '+members.length+' 位群友拼成的笑脸和 2027'}>
 <svg className="ornament-ink" viewBox="0 0 100 118" aria-hidden="true">
 <defs><radialGradient id={gold} cx=".36" cy=".26" r=".75"><stop stopColor="#fff0a0"/><stop offset=".68" stopColor="#ffd36a"/><stop offset="1" stopColor="#e7a84f"/></radialGradient></defs>
 <circle cx="50" cy="41" r="40" fill="#e9ab4c" stroke="#fff3ba" strokeWidth="1"/>
 <circle cx="50" cy="41" r="38.4" fill={`url(#${gold})`}/>
 <circle cx="50" cy="41" r="29.3" fill="none" stroke="#fff3b3" strokeOpacity=".72" strokeWidth=".55"/>
 <g className="smile-expression">
 <path d="M30 36Q37 26 44 36m12 0q7-10 14 0" stroke="#503133" strokeWidth="3.3" strokeLinecap="round" fill="none"/>
 <g fill="#ee997b"><ellipse cx="26" cy="43" rx="4.7" ry="2.5"/><ellipse cx="74" cy="43" rx="4.7" ry="2.5"/></g>
 <path d="M28 45.5Q50 52.5 72 45.5C69 58.5 60 66.4 50 66.4S31 58.5 28 45.5Z" fill="#503133"/>
 <path d="M31.5 47.5Q50 53 68.5 47.5L66 52Q50 56 34 52Z" fill="#fff8dc"/>
 <path d="M38.5 61.5Q45 57.5 50 60c4-2.2 8-1.3 11.5 1.5-7.5 5.2-15.5 5.2-23 0Z" fill="#ef9e88"/></g><rect x="2" y="82" width="96" height="34" rx="4" fill="#24463e"/><rect x="3" y="83" width="94" height="32" rx="3" fill="none" stroke="#b9ac7a" strokeWidth=".35"/><g transform="translate(3 80) scale(3.76 3.95)" fill="#9bc7b4">{inkCells.map(c=><rect key={c.x+':'+c.y} x={c.x} y={c.y} width="1" height="1" rx=".09"/>)}</g></svg>{!members.length&&<p>暂无群友头像</p>}
 {dots.map((d,i)=>{const f=scatter[i],ink=faceInk(d.x,d.y);return <Tile key={i} d={d} w={100} h={118} i={i} m={members[d.member]} onPick={()=>inspect(d.member)}
 extra={{'--wash':{gold:'#ffd167',smile:'#5d333a',eye:'#322430',numeral:'#c7e4cb'}[ink],'--opacity':(ink==='eye'?.86:ink==='smile'?.76:ink==='numeral'?.28:.14),'--dx':(f.x-d.x)+'cqw','--dy':(f.y-d.y)+'cqw','--mx':(f.mx-d.x)+'cqw','--my':(f.my-d.y)+'cqw','--zoom':f.size/d.size,'--tilt':f.angle+'deg','--delay':f.delay+'ms'}}/>;})}</div>;
}
