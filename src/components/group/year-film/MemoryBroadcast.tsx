import {useEffect,useState} from 'react';
import type {FilmStats,Letter,FilmQuote} from '@/lib/group/annualFilm';
import {Avatar} from '../shared';
import {PaintedScenery} from './PaintedScenery';
import {HourStreet,PixelCabinet} from './ArcadePixels';
import './ArcadeStages.css';

type SceneProps={s:FilmStats;letters:Letter[];inspect:(i:number)=>void;stop:()=>void;tone:()=>void;stopped:boolean};
const pad=(n:number)=>String(n).padStart(2,'0');
function StageHeading({level,title,eyebrow}:{level:string;title:string;eyebrow:string}){
 return <header className="fc-heading"><small><i aria-hidden="true"/> STAGE {level} <span>/ {eyebrow}</span></small><h2>{title}</h2></header>;
}
export function VoiceMail({s,letters,stopped,inspect,stop,tone}:SceneProps){
 const [index,setIndex]=useState(0),[revealed,setRevealed]=useState(false),q=s.voices[index],m=q&&letters[q.person]?.member;
 useEffect(()=>{if(!q||stopped)return;const t=setTimeout(()=>{if(!revealed)setRevealed(true);else if(s.voices.length>1){setRevealed(false);setIndex(v=>(v+1)%s.voices.length);}},revealed?5900:5400);return()=>clearTimeout(t);},[q,stopped,revealed,s.voices.length]);
 function flip(){stop();tone();setRevealed(!revealed);}
 function next(){stop();tone();setRevealed(false);setIndex(v=>(v+1)%s.voices.length);}
 return <section className="ad-page fc-stage fc-quiz"><PaintedScenery world="detective"/><StageHeading level="02" title="谁说的？" eyebrow="原声侦探"/>
 <p className="fc-lede">旁白：只看这句，你能认出是谁吗？</p>
 {q&&m?<div className="fc-game"><div className="fc-cabinet"><div className="fc-display"><PixelCabinet found={revealed}/><div className="fc-count"><small>对话卡</small><b>{pad(index+1)}<em> / {pad(s.voices.length)}</em></b></div></div>
 <article key={q.id} className="mb-card-in" data-quote-id={q.id}><div className="mb-card-turn" data-back={revealed}>
 <div className="mb-face mb-front" aria-hidden={revealed} inert={revealed}><span className="fc-tag">第一格 · 群聊原话</span><blockquote tabIndex={0}>{q.text}</blockquote><time>{q.stamp.slice(0,16)}</time></div>
 <div className="mb-face mb-back" aria-hidden={!revealed} inert={!revealed}><span className="fc-tag">翻面！就是这位</span>
 <button className="mb-sender" onClick={()=>inspect(q.person)} aria-label={'查看'+m.name+'的 AI 总结'}><Avatar member={m}/><strong>{m.name}</strong><small>查看 AI 印象 ↗</small></button><time>{q.stamp.slice(0,16)}</time></div></div></article></div>
 <div className="mb-mail-actions"><button className="fc-key" aria-pressed={revealed} onClick={flip}><i aria-hidden="true">A</i>{revealed?'翻回原话':'揭晓发言人'}</button>
 {s.voices.length>1&&<button className="fc-key" onClick={next}><i aria-hidden="true">B</i>下一张</button>}</div></div>:<p className="fc-empty">这份记录没有可署名的文字原话。</p>}
 {s.first&&<footer className="fc-first"><span>最早记录</span><time>{s.first.stamp.slice(0,16)}</time></footer>}</section>;
}
function Snippet({q,letters,inspect}:{q:FilmQuote;letters:Letter[];inspect:(i:number)=>void}){
 const m=letters[q.person]?.member;if(!m)return null;
 return <article className="mb-snippet" data-quote-id={q.id}><button aria-label={'查看'+m.name+'的 AI 总结'} onClick={()=>inspect(q.person)}><Avatar member={m}/><b>{m.name}</b><time>{q.stamp.slice(11,16)}</time></button><p tabIndex={0}>{q.text}</p></article>;
}
export function LitWindows({s,letters,inspect,stop,tone}:SceneProps){
 const [hour,setHour]=useState(s.peaks[0]??0),[topic,setTopic]=useState(-1);
 const target=topic>=0?s.topics[topic]?.sample:s.byHour[hour][0],peak=s.peakCount>0&&s.peaks.includes(hour);
 function pick(h:number){stop();tone();setTopic(-1);setHour(h);}
 return <section className="ad-page fc-stage fc-town"><PaintedScenery world="city" hour={hour}/><StageHeading level="03" title="热闹有时" eyebrow="时刻街区"/>
 <p className="fc-lede">每栋楼是一小时。楼越高，那时的消息越多。</p>
 <div className="fc-map"><div className="fc-map-label"><span>群聊街区</span><b>{pad(hour)}:00</b></div><HourStreet hours={s.hours} peak={s.peakCount} hour={hour} pick={pick}/>
 <div className="fc-hour-pad" role="group" aria-label="选择小时">{s.hours.map((n,i)=><button key={i} aria-label={'查看'+i+'时，'+n+'条消息'} aria-pressed={i===hour&&topic<0} data-peak={n>0&&n===s.peakCount||undefined} className="mb-window" onClick={()=>pick(i)}>{pad(i)}</button>)}</div></div>
 <div className="mb-hour-readout" key={hour+':'+topic}>{topic<0?<><strong>{pad(hour)}:00</strong><span>{s.hours[hour]} 条消息</span>{peak&&<small>{s.peaks.length>1?'并列高峰':'发言高峰'}</small>}</>:<strong className="mb-topic-title">{s.topics[topic].title}</strong>}</div>
 {target?<Snippet key={target.id} q={target} letters={letters} inspect={inspect}/>:<p className="fc-empty">{topic<0?'这一小时没有可署名的文字原话。':'这个话题没有可署名的文字引文。'}</p>}
 {s.topics.length>0&&<div className="mb-topics"><small>聊过的话题</small>{s.topics.map((t,i)=><button aria-pressed={topic===i} key={i} onClick={()=>{tone();stop();setTopic(topic===i?-1:i);}}>{t.title}</button>)}</div>}</section>;
}
