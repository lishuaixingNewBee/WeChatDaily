import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {Avatar} from '../shared';
import type {FilmMember} from '@/lib/group/annualFilm';
import {inkCells,yearPortraits,treePortraits,smilePortraits,posterYear,TREE_SLOTS,type Dot} from '@/lib/group/portraitShapes';
import {SharePicture} from './SharePicture';
import {PaperSnow} from './HolidayPaper';
type People={members:FilmMember[];inspect:(i:number)=>void};
const style=(vars:Record<string,string|number>)=>vars as CSSProperties;
function Tile({m,d,i,w,h,onPick,extra={}}:{m:FilmMember;d:Dot;i:number;w:number;h:number;onPick:()=>void;extra?:Record<string,string|number>}){
 return <button type="button" className="pa-tile" data-member={d.member} aria-label={'查看'+m.name+'的 AI 总结'} title={m.name} onClick={onPick}
   style={style({left:d.x/w*100+'%',top:d.y/h*100+'%',width:d.size/w*100+'%','--tint':['#f8cf6b','#eb9f83','#b3e1b7','#fff3c7'][i%4],...extra})}><Avatar member={m}/></button>;
}
function Snowman(){return <g transform="translate(82 78)" strokeLinejoin="round">
 <ellipse cx="0" cy="8.7" rx="9" ry="1.7" fill="#183c3c" opacity=".28"/>
 <path d="m-4 0-5-4m14 4 4-5" fill="none" stroke="#815746" strokeWidth="1"/>
 <circle cy="2.8" r="6.3" fill="#cadfd8"/><path d="M0-3.2a6.1 6.1 0 0 0-.9 12A6.4 6.4 0 0 0 0-3.2" fill="#fff3da"/>
 <circle cy="-5.8" r="4.8" fill="#fff6e0"/><path d="m-6-9 9.7-1.5.3 1.4L-6-7.6zM-4.7-9.3l-.4-5.1 6.6-1 .8 5.3" fill="#31595a"/>
 <path d="m-4-2 7.5-1 .8 1.7-1.7.5 1.9 3.4-2.8 1-1.5-4-4 .5z" fill="#bc4e46"/>
 <circle cx="-1.8" cy="-6.5" r=".5" fill="#203d36"/><circle cx="1.6" cy="-6.7" r=".5" fill="#203d36"/><path d="m0-5.8 4.1.1L0-4.7z" fill="#d68a47"/><circle cy="2.7" r=".65" fill="#486759"/><circle cy="5.8" r=".65" fill="#486759"/></g>;}
export function PortraitTree({members,inspect,stopped=false,name,year,onSharing}:{stopped?:boolean;name:string;year:string;onSharing?:(v:boolean)=>void}&People){
 const [offset,setOffset]=useState(0),[sharing,setSharing]=useState(false);const tree=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(stopped||sharing||members.length<=TREE_SLOTS||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
   const t=setInterval(()=>{if(!document.hidden)setOffset(o=>(o+TREE_SLOTS)%members.length);},5200);return()=>clearInterval(t);
 },[members.length,stopped,sharing]);
 const dots=treePortraits(members.length,offset);
 return <><div ref={tree} className="pa-tree" aria-label="群友头像圣诞树"><svg viewBox="0 0 100 100" aria-hidden="true">
 <path d="M5 87Q14 75 31 81T62 80Q85 75 98 87Q53 93 5 87" fill="#90b9a8"/><path d="M5 87q22 0 40-5t53 5q-52 8-93 0" fill="#e6e7cc"/>
 <path d="M47 74h6v10h-6z" fill="#c18c5c"/><path d="M50 14 33 38l5-1-14 19 6-.8L12 79q38-7 76 0L69 54l7 2-15-19 6 1z" fill="#4d866c"/><path d="m50 14 0 60 38 5L69 54l7 2-15-19 6 1z" fill="#295f51"/>
 <g fill="none" stroke="#eec675" strokeWidth=".6" opacity=".9"><path d="M38 36q13 9 24-1M30 52q20 8 39-3M21 68q25 8 59-6"/></g>
 <path className="pa-star" d="m50 4 1.8 5.4 5.8.1-4.7 3.5 1.6 5.6-4.5-3.5-4.7 3.4 1.8-5.5-4.6-3.6 5.7.1z" fill="#ffe3a0"/>
 <Snowman/></svg>{dots.map((d,i)=><Tile key={i} m={members[d.member]} i={i} d={d} w={100} h={100} onPick={()=>inspect(d.member)}/>)}<PaperSnow/></div><SharePicture label="保存圣诞树分享图" onChange={v=>{setSharing(v);onSharing?.(v);}} snapshot={()=>({kind:'tree',year,name,members,dots,art:new XMLSerializer().serializeToString(tree.current!.querySelector('svg')!)})}/></>;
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
 return <div key={cycle} className="pa-smile" aria-label={'由 '+members.length+' 位群友拼成的笑脸'}>
 <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#f3cc73"/><circle cx="50" cy="50" r="45.5" fill="none" stroke="#ffedac" strokeWidth=".5"/><path d="M7 55A43 43 0 0 0 92 59Q70 90 47 91T7 55" fill="#dba955"/><g fill="none" stroke="#bd884b" strokeWidth="1" opacity=".6"><circle cx="50" cy="50" r="40"/><path d="M28 57q22 27 44 0"/></g></svg>
 {dots.map((d,i)=>{const a=i*2.39996,r=16+((i*73)%41);return <Tile key={i} d={d} w={100} h={100} i={i} m={members[d.member]} onPick={()=>inspect(d.member)}
 extra={{'--dx':(50+Math.cos(a)*r-d.x)+'cqw','--dy':(50+Math.sin(a)*r-d.y)+'cqw','--r':(i%2?-65:75)+'deg','--delay':(i*157%1250)+'ms'}}/>;})}</div>;
}
