import * as Dialog from '@radix-ui/react-dialog';
import {Pause,Play,RefreshCw,X} from 'lucide-react';
import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {ChristmasBackdrop} from './StageSet';
import {OriginalLetters} from './OriginalLetters';
import {SharePicture} from './SharePicture';
import {chorusLine,wishes,letterFragments,originalLetters} from '@/lib/group/annualFilm';

function ribbonDeck(first:string){
 const short=wishes.slice(2).map(chorusLine);
 for(let i=short.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[short[i],short[j]]=[short[j],short[i]];}
 const initial=chorusLine(first);
 return [[initial,...short.slice(0,4)],letterFragments(originalLetters[0].text),short.slice(4,8),short.slice(8,12),letterFragments(originalLetters[1].text),short.slice(12)];
}
const captions=['给大家','山高路远','新年快乐','好事发生','最美的家人','冬日来信'];
function Caption({row,line}:{row:number;line:string}){
 return <span className="comic-caption"><small>{captions[row]}</small><strong className="comic-line">{line}</strong></span>;
}
const colors=['#fff0c6','#f7bea5','#a8dfcb','#f6d38b','#d6ceff','#c4deef'];
function Ribbon({lines,row}:{lines:string[];row:number}){
 const [tick,setTick]=useState(0),line=lines[tick%lines.length];
 const duration=11+Math.min(9,line.length*.24);
 return <div className="ws-track"><span key={tick} className="ws-ribbon" style={{'--t':duration+'s','--lag':(tick?0:-duration*(.25+.11*((row*2)%5)))+'s','--tone':colors[row]} as CSSProperties}
 onAnimationEnd={e=>{if(e.target===e.currentTarget)setTick(n=>n+1);}}><Caption row={row} line={line}/></span></div>;
}
export function WishSky({name,year,first}:{name:string;year:string;first:string}){
 const scenery=useRef<HTMLDivElement>(null),field=useRef<HTMLDivElement>(null),[sharing,setSharing]=useState(false),[reading,setReading]=useState(false);
 const [deck]=useState(()=>ribbonDeck(first)), [paused,setPaused]=useState(false),[hidden,setHidden]=useState(document.hidden),[page,setPage]=useState(0);
 const [reduce,setReduce]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion:reduce)'),r=()=>setReduce(mq.matches),v=()=>setHidden(document.hidden);mq.addEventListener('change',r);document.addEventListener('visibilitychange',v);return()=>{mq.removeEventListener('change',r);document.removeEventListener('visibilitychange',v);};},[]);
 const staticPages=useMemo(()=>Array.from({length:Math.max(...deck.map(a=>a.length))},(_,i)=>deck.map(a=>a[i%a.length])),[deck]);
 return <div className="ws-sky" data-still={paused||hidden||sharing||reading}>
 <ChristmasBackdrop sceneryRef={scenery}/>
 <header><div><small>TO EVERYONE &nbsp;/&nbsp; 来自我们</small><Dialog.Title>我们给全体群友的祝福</Dialog.Title><p>写给「{name}」的每一个人</p></div>
 <div className="ws-tools"><SharePicture label="保存弹幕分享图" onChange={setSharing} snapshot={()=>({kind:'wishes',name,year,art:new XMLSerializer().serializeToString(scenery.current!.querySelector('.ws-scenery')!),lines:reading?originalLetters.map(l=>l.text):[...field.current!.querySelectorAll('.comic-line')].map(el=>el.textContent||'')})}/>{!reading&&(reduce?<button aria-label="换一屏祝福" onClick={()=>setPage(p=>(p+1)%staticPages.length)}><RefreshCw/></button>:<button aria-label={paused?'继续弹幕':'暂停弹幕'} aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}</button>)}<Dialog.Close aria-label="退出祝福弹幕"><X/></Dialog.Close></div></header>
 <div ref={field} hidden={reading} className={'ws-field'+(reduce?' is-static':'')} aria-label="全屏祝福弹幕">{reduce?staticPages[page].map((line,i)=><p key={i} style={{'--tone':colors[i]} as CSSProperties}><Caption row={i} line={line}/></p>):deck.map((lines,row)=><Ribbon key={row} lines={lines} row={row}/>)}</div>
 {reading&&<div className="ws-reading" tabIndex={0}><OriginalLetters/></div>}
 <footer><button type="button" aria-pressed={reading} onClick={()=>setReading(v=>!v)}>{reading?'返回弹幕':'读两封原文'}</button><span>{reduce?'静态祝福 · 可在右上角换一屏':'让每一句好话，都飞到大家身边。'}</span></footer></div>;
}
