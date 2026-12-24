import {useEffect,useState,type CSSProperties} from 'react';
import {ArrowRight,FlipHorizontal2,Headphones,MailOpen,Moon,Sparkles,Sunrise} from 'lucide-react';
import type {FilmStats,Letter,FilmQuote} from '@/lib/group/annualFilm';
import {Avatar} from '../shared';

type SceneProps={s:FilmStats;letters:Letter[];inspect:(i:number)=>void;stop:()=>void;tone:()=>void;stopped:boolean};
const pad=(n:number)=>String(n).padStart(2,'0');
const vars=(v:Record<string,string|number>)=>v as CSSProperties;
function Signal(){return <span aria-hidden="true" className="mb-signal">{[9,17,7,21,12,6,18,10,15,5,12].map((h,i)=><i key={i} style={vars({'--h':h+'px','--delay':-i*.13+'s'})}/>)}</span>;}
function Postmark(){return <svg className="mb-postmark" viewBox="0 0 112 52" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="28" cy="26" r="23"/><circle cx="28" cy="26" r="19"/><path d="m18 34 10-19 10 19m-16-6h12M27 33v5"/>{[11,18,25,32,39].map(y=><path key={y} d={'M48 '+y+'q10-6 21 0t21 0 20 0'}/>)}</g></svg>;}
export function VoiceMail({s,letters,stopped,inspect,stop,tone}:SceneProps){
 const [index,setIndex]=useState(0),[revealed,setRevealed]=useState(false),q=s.voices[index],m=q&&letters[q.person]?.member;
 useEffect(()=>{if(!q||stopped)return;const t=setTimeout(()=>{if(!revealed)setRevealed(true);else if(s.voices.length>1){setRevealed(false);setIndex(v=>(v+1)%s.voices.length);}},revealed?5900:5400);return()=>clearTimeout(t);},[q,stopped,revealed,s.voices.length]);
 function flip(){stop();tone();setRevealed(!revealed);}
 function next(){stop();tone();setRevealed(false);setIndex(v=>(v+1)%s.voices.length);}
 return <section className="ad-page mb-mail"><div className="ad-kicker"><i/>02 · 群友原声</div>
 <div className="mb-heading"><small>THE WINTER POST</small><h2>这句话，<br/><em>谁说的？</em></h2></div>
 {q&&m?<div className="mb-post-frame"><div className="mb-envelope" aria-hidden="true"/><article key={q.id} className="mb-card-in" data-quote-id={q.id}>
 <div className="mb-card-turn" data-back={revealed}>
 <div className="mb-face mb-front" aria-hidden={revealed} inert={revealed}><div className="mb-card-top"><span>群聊原文</span><Postmark/></div>
 <blockquote tabIndex={0}>{q.text}</blockquote><div className="mb-dateline"><time>{q.stamp.slice(0,16)}</time><Signal/></div></div>
 <div className="mb-face mb-back" aria-hidden={!revealed} inert={!revealed}><div className="mb-card-top"><span>发件人</span><Postmark/></div>
 <button className="mb-sender" onClick={()=>inspect(q.person)} aria-label={'查看'+m.name+'的 AI 总结'}><Avatar member={m}/><strong>{m.name}</strong><small>查看 AI 印象 ↗</small></button>
 <div className="mb-dateline"><time>{q.stamp.slice(0,16)}</time><MailOpen size={16}/></div></div></div></article>
 <div className="mb-mail-actions"><button className="film-action is-primary" aria-pressed={revealed} onClick={flip}><FlipHorizontal2/>{revealed?'翻回原话':'揭晓发言人'}</button>
 {s.voices.length>1&&<button className="film-action" onClick={next}>下一封<ArrowRight/></button>}</div></div>:<p className="mb-empty">这份记录没有可署名的文字原话。</p>}
 {s.first&&<div className="mb-first"><Headphones size={15}/><span>第一条记录 <time>{s.first.stamp.slice(0,16)}</time></span></div>}</section>;
}
function Snippet({q,letters,inspect}:{q:FilmQuote;letters:Letter[];inspect:(i:number)=>void}){
 const m=letters[q.person]?.member;if(!m)return null;
 return <article className="mb-snippet" data-quote-id={q.id}><button aria-label={'查看'+m.name+'的 AI 总结'} onClick={()=>inspect(q.person)}><Avatar member={m}/><b>{m.name}</b><time>{q.stamp.slice(11,16)}</time></button><p tabIndex={0}>{q.text}</p></article>;
}
export function LitWindows({s,letters,inspect,stop,tone}:SceneProps){
 const [hour,setHour]=useState(s.peaks[0]??0),[topic,setTopic]=useState(-1);
 const target=topic>=0?s.topics[topic]?.sample:s.byHour[hour][0];
 return <section className="ad-page mb-hours"><div className="ad-kicker"><i/>03 · 同频时刻</div><div className="mb-heading"><small>24 HOURS IN LIGHT</small><h2>热闹有时。</h2></div>
 <p className="mb-intro">把一天折成一条街。哪扇窗最亮，哪一小时就最热闹。</p>
 <div className="mb-street"><div className="mb-moon" aria-hidden="true"/><div className="mb-house-row" role="group" aria-label="选择小时">
 {['深夜','清晨','午后','入夜'].map((title,k)=><div className={'mb-house house-'+k} key={title}><div className="mb-roof" aria-hidden="true"/><div className="mb-window-grid">{s.hours.slice(k*6,k*6+6).map((n,j)=>{const i=k*6+j;return <button key={i} aria-label={'查看'+i+'时，'+n+'条消息'} aria-pressed={i===hour&&topic<0} className="mb-window" style={vars({'--heat':n?(.22+.78*Math.sqrt(n/Math.max(1,s.peakCount))):0,'--lag':(i*42)+'ms'})} onClick={()=>{stop();tone();setTopic(-1);setHour(i);}}><i/><b>{pad(i)}</b></button>;})}</div><small>{title}</small></div>)}</div></div>
 <div className="mb-hour-readout" key={hour+':'+topic}>{topic<0?<><span className="mb-icon">{hour<6||hour>=18?<Moon/>:<Sunrise/>}</span><strong>{pad(hour)}:00</strong><span>{s.hours[hour]} 条消息{(s.peakCount>0&&s.peaks.includes(hour))&&<small>{s.peaks.length>1?'并列高峰':'发言高峰'}</small>}</span></>:<><Sparkles size={18}/><strong className="mb-topic-title">{s.topics[topic].title}</strong></>}</div>
 {target?<Snippet key={target.id} q={target} letters={letters} inspect={inspect}/>:<p className="mb-no-sample">{topic<0?'这一小时没有可署名的文字原话。':'这个话题没有可署名的文字引文。'}</p>}
 {s.topics.length>0&&<div className="mb-topics"><small>聊过的话题</small>{s.topics.map((t,i)=><button aria-pressed={topic===i} key={i} onClick={()=>{tone();stop();setTopic(topic===i?-1:i);}}>{t.title}</button>)}</div>}</section>;
}
