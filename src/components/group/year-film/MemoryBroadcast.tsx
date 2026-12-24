import {useEffect,useState} from 'react';
import type {FilmStats,Letter} from '@/lib/group/annualFilm';
import {Avatar} from '../shared';
import {PaintedScenery} from './PaintedScenery';
import {PixelCabinet} from './ArcadePixels';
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
