import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {Avatar} from '../shared';
import type {FilmMember} from '@/lib/group/annualFilm';
import {inkCells,yearPortraits,treePortraits,smilePortraits,posterYear,TREE_SLOTS,type Dot} from '@/lib/group/portraitShapes';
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
export function PortraitYear({members,inspect}:People){
 const dots=useMemo(()=>yearPortraits(members.length),[members.length]),[zoom,setZoom]=useState(false);
 return <><div className="pa-print"><div className="pa-edition"><span>NEW YEAR'S EDITION</span><i/>群友合影</div>
 <div className="pa-zoom-region" aria-label="数字合影" tabIndex={zoom?0:-1}><div className="pa-digits" data-zoom={zoom} aria-label={'由 '+members.length+' 位群友头像拼成 '+posterYear}>
 <svg viewBox="0 0 25 9" aria-hidden="true">{inkCells.map(c=><rect key={c.x+':'+c.y} x={c.x+.03} y={c.y+.03} width=".94" height=".94" rx=".15" fill="#487968"/>)}</svg>
 {dots.map((d,i)=><Tile key={i} m={members[d.member]} i={i} w={25} h={9} d={d} onPick={()=>inspect(d.member)}/>)}</div></div>
 <div className="pa-colophon"><span>✧ &nbsp; 献给全体群友</span><span>共 {members.length} 人</span></div></div>
 {members.length>0?<button className="ad-inline" aria-pressed={zoom} onClick={()=>setZoom(z=>!z)}>{zoom?'还原全景':'放大看头像'}</button>:<p>这份报告没有提供成员名册。</p>}</>;
}
export function PortraitSmile({members,inspect,cycle}:People&{cycle:number}){
 const dots=useMemo(()=>smilePortraits(members.length),[members.length]);
 return <div key={cycle} className="pa-smile" aria-label={'由 '+members.length+' 位群友拼成的笑脸和 2027'}>
 <div className="mosaic-halo" aria-hidden="true"/>{!members.length&&<p>暂无群友头像</p>}
 {dots.map((d,i)=>{const a=i*2.39996,r=16+((i*73)%41);return <Tile key={i} d={d} w={100} h={118} i={i} m={members[d.member]} onPick={()=>inspect(d.member)}
 extra={{'--wash':d.y>82?'#a5dfc7':'#ffce67','--dx':(50+Math.cos(a)*r-d.x)+'cqw','--dy':(50+Math.sin(a)*r-d.y)+'cqw','--r':(i%2?-65:75)+'deg','--delay':(i*157%1250)+'ms'}}/>;})}</div>;
}
