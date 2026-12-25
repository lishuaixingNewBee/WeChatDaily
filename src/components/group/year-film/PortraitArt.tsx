import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {Avatar} from '../shared';
import type {FilmMember} from '@/lib/group/annualFilm';
import {scatterFrames,treePortraits,themePortraits,seededRandom,TREE_SLOTS,type Dot,type PortraitTheme} from '@/lib/group/portraitShapes';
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
 const [seed]=useState(()=>Math.floor(Math.random()*0xffffffff));
 useEffect(()=>{if(stopped||sharing||members.length<=TREE_SLOTS||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
   const t=setInterval(()=>{if(!document.hidden)setOffset(o=>(o+TREE_SLOTS)%members.length);},5200);return()=>clearInterval(t);
 },[members.length,stopped,sharing]);
 const dots=useMemo(()=>treePortraits(members.length,offset,seededRandom(seed)),[members.length,offset,seed]);
 return <><div ref={tree} className="pa-tree" aria-label="群友头像圣诞树"><WinterDrawing portrait/>{dots.map((d,i)=><Tile key={i} m={members[d.member]} i={i} d={d} w={100} h={100} onPick={()=>inspect(d.member)}/>)}<PaperSnow/></div><SharePicture label="保存圣诞树分享图" onChange={v=>{setSharing(v);onSharing?.(v);}} snapshot={()=>({kind:'tree',year,name,members,dots,art:new XMLSerializer().serializeToString(tree.current!.querySelector('svg')!)})}/></>;
}
export function PortraitMosaic({members,inspect,cycle,theme}:People&{cycle:number;theme:PortraitTheme}){
 const [seed]=useState(()=>Math.floor(Math.random()*0xffffffff));
 const dots=useMemo(()=>themePortraits(members.length,theme.shape,seededRandom(seed+cycle)),[members.length,theme.shape,cycle,seed]);
 const scatter=useMemo(()=>scatterFrames(dots,seed+cycle*2654435761),[dots,cycle,seed]);
 return <div key={cycle} className="pa-smile" aria-label={'由群友头像拼成的'+(theme.shape==='smile'?'笑脸':theme.shape)+'和 2027'}>
 {!members.length&&<p>暂无群友头像</p>}
 {dots.map((d,i)=>{const f=scatter[i];return <Tile key={i} d={d} w={100} h={118} i={i} m={members[d.member]} onPick={()=>inspect(d.member)}
 extra={{'--tint':{outline:theme.tint,word:theme.tint,eye:'#b9e8d7',mouth:'#f9a290',year:'#d2e8ff'}[d.part],'--rim-width':d.size*(d.part==='word'?.19:.11)+'cqw','--dx':(f.x-d.x)+'cqw','--dy':(f.y-d.y)+'cqw','--mx':(f.mx-d.x)+'cqw','--my':(f.my-d.y)+'cqw','--zoom':f.size/d.size,'--tilt':f.angle+'deg','--delay':f.delay+'ms'}}/>;})}</div>;
}
