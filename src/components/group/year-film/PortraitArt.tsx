import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {Avatar} from '../shared';
import type {FilmMember} from '@/lib/group/annualFilm';
import {faceInk,inkCells,yearPortraits,treePortraits,smilePortraits,posterYear,TREE_SLOTS,type Dot} from '@/lib/group/portraitShapes';
import {SharePicture} from './SharePicture';
import {WinterDrawing} from './WinterDrawing';
import {PaperSnow} from './HolidayPaper';
type People={members:FilmMember[];inspect:(i:number)=>void};
const style=(vars:Record<string,string|number>)=>vars as CSSProperties;
function Tile({m,d,i,w,h,onPick,extra={},closeUp=false}:{m:FilmMember;d:Dot;i:number;w:number;h:number;onPick:()=>void;closeUp?:boolean;extra?:Record<string,string|number>}){
 return <button type="button" className="pa-tile" data-close-up={closeUp||undefined} data-member={d.member} aria-label={'查看'+m.name+'的 AI 总结'} title={m.name} onClick={onPick}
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
 // Give the close-ups distinct marks on the stage and rotate the cast on replay.
 const anchors=[[20,19],[50,15],[80,21],[21,49],[51,45],[81,51]],leading=new Map<number,number[]>(),seen=new Set<number>();
 for(let j=0;j<dots.length&&leading.size<anchors.length;j++){
   const i=(cycle*anchors.length+j)%dots.length,id=dots[i].member;
   if(!seen.has(id)){seen.add(id);leading.set(i,anchors[leading.size]);}
 }
 return <div key={cycle} className="pa-smile" aria-label={'由 '+members.length+' 位群友拼成的笑脸和 2027'}>
 <svg className="ornament-ink" viewBox="0 0 100 118" aria-hidden="true"><path d="M50 -5V3m-4.5.4h9v4h-9z" stroke="#e0c58a" fill="#bd9a55" strokeWidth=".5"/><circle cx="50" cy="41" r="40.2" fill="#d99349" stroke="#ffe9aa" strokeWidth=".9"/><circle cx="50" cy="41" r="38.8" fill="#f7c65d"/><ellipse cx="49.5" cy="39.2" rx="29.8" ry="29.5" fill="#ffda76"/>
 <g className="smile-expression"><g fill="#493037"><ellipse cx="37" cy="33.5" rx="3.9" ry="6"/><ellipse cx="63" cy="33.5" rx="3.9" ry="6"/></g>
 <g fill="#fff7d6"><circle cx="36" cy="30.8" r=".95"/><circle cx="62" cy="30.8" r=".95"/></g>
 <g fill="#ee9474"><ellipse cx="28" cy="44.2" rx="4.8" ry="2.9"/><ellipse cx="72" cy="44.2" rx="4.8" ry="2.9"/></g>
 <path d="M28 46.5Q50 54 72 46.5C70 59.5 60 66.5 50 67C39 67 29.5 57.5 28 46.5Z" fill="#492b33"/>
 <path d="M31 48.4Q50 54.1 69 48.4L66.8 52.2Q49 57.5 33 51.5Z" fill="#fff6d9"/>
 <path d="M38 61Q47 57.2 51 60Q59 58.4 63 61C57.4 66.3 46.8 69 38 61Z" fill="#e99986"/></g><rect x="2" y="82" width="96" height="34" rx="4" fill="#24463e"/><rect x="3" y="83" width="94" height="32" rx="3" fill="none" stroke="#b9ac7a" strokeWidth=".35"/><g transform="translate(3 80) scale(3.76 3.95)" fill="#9bc7b4">{inkCells.map(c=><rect key={c.x+':'+c.y} x={c.x} y={c.y} width="1" height="1" rx=".09"/>)}</g></svg>{!members.length&&<p>暂无群友头像</p>}
 {dots.map((d,i)=>{const anchor=leading.get(i),ink=faceInk(d.x,d.y);return <Tile closeUp={!!anchor} key={i} d={d} w={100} h={118} i={i} m={members[d.member]} onPick={()=>inspect(d.member)}
 extra={{'--wash':{gold:'#ffd167',smile:'#5d333a',eye:'#322430',numeral:'#c7e4cb'}[ink],'--opacity':(ink==='eye'?.88:ink==='smile'?.77:ink==='numeral'?.30:.06),'--dx':((anchor?.[0]??d.x)-d.x)+'cqw','--dy':((anchor?.[1]??d.y)-d.y)+'cqw','--zoom':21/d.size,'--delay':(i*137%580)+'ms'}}/>;})}</div>;
}
