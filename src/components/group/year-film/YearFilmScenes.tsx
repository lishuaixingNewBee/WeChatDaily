import { useEffect,useState,type CSSProperties } from 'react';
import { ArrowUpRight, RefreshCw, Sparkles } from 'lucide-react';
import { chorusLine,type FilmQuote,type FilmStats,type Letter } from '@/lib/group/annualFilm';
import { Avatar } from '../shared';
import { NewYearPrint } from './HolidayPaper';
import { PaperFold } from './PaperFold';
import { PortraitTree,PortraitSmile } from './PortraitArt';
import {useMemo} from 'react';
const pad=(i:number)=>String(i).padStart(2,'0');
const label=(n:string,t:string)=><div className="ad-kicker"><i/>{n} · {t}</div>;
type Props={onSharing:(v:boolean)=>void;step:number;s:FilmStats;letters:Letter[];name:string;year:string;demo:boolean;broadcast:string[];stopped:boolean;
 stop:()=>void;next:()=>void;wide:()=>void;inspect:(i:number)=>void;words:(w:string)=>void;tone:()=>void;chime:()=>void;};
function Quote({q,letters,inspect,small=false}:{q:FilmQuote;letters:Letter[];inspect:(i:number)=>void;small?:boolean}){
 const m=letters[q.person]?.member;if(!m)return null;
 return <article className={'ad-quote'+(small?' is-small':'')} key={q.id} data-quote-id={q.id}>
    <button className="ad-author" onClick={()=>inspect(q.person)} aria-label={'查看'+m.name+'的成员卡'}><Avatar member={m}/><span><b>{m.name}</b><time>{q.stamp.slice(0,16)}</time></span><ArrowUpRight size={14}/></button>
    <blockquote tabIndex={0}>{q.text}</blockquote></article>;
}
export function YearFilmScenes({onSharing,step,s,letters,name,year,demo,broadcast,stopped,stop,wide,inspect,words,tone,chime}:Props){
 const [voice,setVoice]=useState(0),[hour,setHour]=useState(s.peaks[0]??12),[topic,setTopic]=useState(-1);
 const [burst,setBurst]=useState(0),[cycle,setCycle]=useState(0);
 const members=useMemo(()=>letters.map(l=>l.member),[letters]);
 useEffect(()=>{if(step!==1||stopped||s.voices.length<2)return;
   const t=setInterval(()=>setVoice(v=>(v+1)%s.voices.length),4800);return()=>clearInterval(t);
 },[step,stopped,s.voices.length]);
 const range=s.days?(s.start===s.end?s.start:s.start+' 至 '+s.end):'尚无可归年的记录';
 if(step===0)return <section className="ad-page ad-opening pa-opening">{label('01','一起走过的日子')}<h2 className="ad-name">{name}</h2><div className="ad-year">{year&&<b>{year}</b>} 年度总结</div>
   <PortraitTree name={name} year={year} onSharing={onSharing} members={members} stopped={stopped} inspect={inspect}/>
   <div className="ad-stat-strip"><span><b>{s.count}</b> 条消息</span><span><b>{s.counts.filter(Boolean).length}</b> 位发言群友</span><small>{demo?'示例数据 · ':''}记录范围：{range}</small></div></section>;
 if(step===1){
   const q=s.voices[voice];return <section className="ad-page ad-voices">{label('02','群友原声')}<h2>还记得，<br/>谁说过这句话？</h2>
   {s.first&&<p className="ad-earliest">本年记录最早的一条消息：{s.first.stamp.slice(0,16)}</p>}
   <div className="ad-leaf-stack">{q?<Quote key={q.id} q={q} letters={letters} inspect={inspect}/>:<p>这段记录里没有可以确认发言人的文字原话。</p>}</div>
   {s.voices.length>1&&<button className="ad-inline" onClick={()=>{stop();tone();setVoice(v=>(v+1)%s.voices.length);}}><RefreshCw size={14}/> 换一条原话</button>}
   <div className="ad-sidenote">摘自本群消息 · 以原文呈现</div></section>;
 }
 if(step===2){const target=topic>=0?s.topics[topic]?.sample:s.byHour[hour][0];return <section className="ad-page ad-rhythm">{label('03','同频时刻')}<h2>{s.peakCount?'热闹有时。':'静待下一声。'}</h2>
   <p>{s.peakCount?'记录中的发言高峰：'+pad(s.peaks[0])+':00–'+pad((s.peaks[0]+1)%24)+':00'+(s.peaks.length>1?'（并列）':'')+'。':'暂无带时间的非系统消息。'}</p>
   <div className="ad-chart-head"><b>{pad(hour)}:00</b><span>{s.hours[hour]} 条消息</span></div>
   <div className="ad-bars" role="group" aria-label="选择小时">{s.hours.map((n,i)=><button key={i} title={pad(i)+':00 · '+n+' 条'} aria-label={'查看'+i+'时'} aria-pressed={i===hour} onClick={()=>{stop();tone();setTopic(-1);setHour(i);}}><i style={{height:Math.max(5,n/Math.max(1,s.peakCount)*100)+'%','--i':i} as CSSProperties}/></button>)}</div>
   <div className="ad-axis"><span>00:00</span><span>12:00</span><span>23:00</span></div>
   {s.topics.length>0&&<div className="ad-topic-list"><small>聊过的话题</small>{s.topics.map((t,i)=><button key={i} aria-pressed={i===topic} onClick={()=>{stop();setTopic(i===topic?-1:i);tone();}}>{t.title}</button>)}</div>}
   {target?<Quote key={target.id} q={target} letters={letters} inspect={inspect} small/>:<p className="ad-muted">{topic>=0?'该话题没有可署名的文字引文。':'这一小时没有可署名的文字原话。'}</p>}</section>;}
 if(step===4)return <section className="ad-page ad-cast pa-cast">{label('05','全员合影')}<h2>每一张笑脸，<br/>都是我们。</h2>
   <PortraitSmile members={members} inspect={inspect} cycle={cycle}/>
   <div className="pa-cast-actions"><button className="ad-inline" onClick={()=>{setCycle(n=>n+1);tone();}} disabled={!letters.length}>再拼一次</button><button className="ad-inline" onClick={wide} disabled={!letters.length}>全员同框 · 2027 ↗</button></div></section>;
 return <section className="ad-page ad-wishes">{label('06','写给每一位群友')}<h2>新的一年，<br/>常有好消息。</h2><PaperFold variant="evening"/>
   <div className="ad-wish-paper"><small>我们写给「{name}」全体群友</small><p>{chorusLine(broadcast[burst%broadcast.length])}</p>
   <div className="ad-inline-row"><button className="ad-inline pa-wish-launch" onClick={()=>{tone();words(broadcast[burst%broadcast.length]);}}><Sparkles size={15}/>我们给全体群友的祝福</button><button className="ad-inline" onClick={()=>{setBurst(b=>b+1);tone();}}>换一句</button></div></div>
   <NewYearPrint year={year} onLight={chime}/>
   <div key={burst} className="ad-confetti" aria-hidden="true">{Array.from({length:20},(_,i)=><i key={i} style={{'--lag':(i%5*24)+'ms','--x':((i*37)%112-54)+'cqw','--h':(-20-i%5*9)+'cqh','--c':['#d67854','#558e7f','#e4b558'][i%3]} as CSSProperties}/>)}</div>
   </section>;
}
