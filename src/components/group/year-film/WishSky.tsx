import * as Dialog from '@radix-ui/react-dialog';
import {Pause,Play,RefreshCw,X} from 'lucide-react';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {ChristmasBackdrop} from './StageSet';
import {WishPage} from './WishPage';
import {SharePicture} from './SharePicture';
import {chorusLine,drawBroadcast,letterFragments,originalLetters,wishTitle} from '@/lib/group/annualFilm';
type Line={text:string;title:string};
function ribbonDeck(first:string){
 const shuffled=[first,...drawBroadcast().filter(s=>s!==first)];
 const lanes=Array.from({length:6},()=>[] as Line[]);
 shuffled.forEach((s,i)=>{const title=wishTitle(s);lanes[i%6].push(...letterFragments(chorusLine(s)).map(text=>({text,title})));});
 return lanes;
}
const colors=['#fff0c6','#f7bea5','#a8dfcb','#f6d38b','#d6ceff','#c4deef'];
function Caption({line}:{line:Line}){
 return <span className="comic-caption"><small>{line.title}</small><strong className="comic-line">{line.text}</strong></span>;
}
function Ribbon({lines,row}:{lines:Line[];row:number}){
 const [tick,setTick]=useState(0),line=lines[tick%lines.length],duration=11+Math.min(9,line.text.length*.24);
 return <div className="ws-track"><span key={tick} className="ws-ribbon" style={{'--t':duration+'s','--lag':(tick?0:-duration*(.25+.11*((row*2)%5)))+'s','--tone':colors[row]} as CSSProperties}
 onAnimationEnd={e=>{if(e.target===e.currentTarget)setTick(n=>n+1);}}><Caption line={line}/></span></div>;
}
export function WishSky({name,year,first}:{name:string;year:string;first:string}){
 const scenery=useRef<HTMLDivElement>(null),field=useRef<HTMLDivElement>(null),[sharing,setSharing]=useState(false),[reading,setReading]=useState(false),[letter,setLetter]=useState(0);
 const [deck]=useState(()=>ribbonDeck(first)),[paused,setPaused]=useState(false),[hidden,setHidden]=useState(document.hidden),[page,setPage]=useState(0);
 const [reduce,setReduce]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion:reduce)'),r=()=>setReduce(mq.matches),v=()=>setHidden(document.hidden);mq.addEventListener('change',r);document.addEventListener('visibilitychange',v);return()=>{mq.removeEventListener('change',r);document.removeEventListener('visibilitychange',v);};},[]);
 const chosen=originalLetters[letter],still=deck[page%6][Math.floor(page/6)%deck[page%6].length];
 return <div className="ws-sky" data-still={paused||hidden||sharing||reading}>
 <ChristmasBackdrop world="wishes" sceneryRef={scenery}/>
 <header><div><small className="strip-tag">番外篇　/　全群收信</small><Dialog.Title>我们给全体群友的祝福</Dialog.Title><p>写给「{name}」的每一个人</p></div>
 <div className="ws-tools"><SharePicture label="保存弹幕分享图" onChange={setSharing} snapshot={()=>({kind:'wishes',name,year,art:new XMLSerializer().serializeToString(scenery.current!.querySelector('.ws-scenery')!),lines:reading?[chosen.text]:reduce?[still.text]:[...field.current!.querySelectorAll('.comic-line')].map(el=>el.textContent||'')})}/>{!reading&&(reduce?<button aria-label="换一屏祝福" onClick={()=>setPage(p=>p+1)}><RefreshCw/></button>:<button aria-label={paused?'继续弹幕':'暂停弹幕'} aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}</button>)}<Dialog.Close aria-label="退出祝福弹幕"><X/></Dialog.Close></div></header>
 <div ref={field} hidden={reading} className={'ws-field'+(reduce?' is-still-page':'')} aria-label="全屏祝福弹幕">{reduce?<WishPage key={page} title={still.title} text={still.text}/>:deck.map((lines,row)=><Ribbon key={row} lines={lines} row={row}/>)}</div>
 {reading&&<div className="post-reader"><div className="post-tabs" role="group" aria-label="选择祝福原文">{originalLetters.map((l,i)=><button key={l.title} aria-pressed={i===letter} onClick={()=>setLetter(i)}>{l.title}</button>)}</div><WishPage key={letter} title={chosen.title} text={chosen.text}/></div>}
 <footer><button type="button" aria-pressed={reading} onClick={()=>setReading(v=>!v)}>{reading?'返回弹幕':'读两封原文'}</button><span>{reduce?'静态祝福 · 可在右上角换一封':'每一格好话，都写给大家。'}</span></footer></div>;
}
