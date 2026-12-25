import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { FilmMember } from '@/lib/group/annualFilm';
import type { WallTopic } from '@/lib/group/yearWallTopics';
import { fillAvatarSlots } from '@/lib/group/portraitShapes';
import { Avatar } from '../shared';
import './TopicWall.css';

const featuredTopics=3;
const serial=(n:number)=>String(n+1).padStart(2,'0');
const palettes=[
  ['#28475b','#526883','#678276','#294c4b','#ffdc83'],
  ['#eea77d','#b8828f','#8b777e','#524d67','#fff0bf'],
  ['#a7c8bc','#8aafa8','#68968f','#45746e','#fff0b4']
];
function Scenery({index}:{index:number}){
  const [sky,ridge,hills,near,sun]=palettes[index%3];
  return <svg className="tw-scenery" preserveAspectRatio="xMidYMid slice" viewBox="0 0 320 136" aria-hidden="true">
    <path fill={sky} d="M0 0h320v136H0z"/><circle cx={index%2?85:240} cy="40" r="21" fill={sun}/>
    <path d="m0 84 59-32 39 20 62-41 91 45 41-23 28 14v69H0Z" fill={ridge}/>
    <path d="m0 101 75-37 70 32 55-25 52 19 68-33v79H0z" fill={hills}/>
    <path d="M0 113q50-29 97-7t99-5 124-4v39H0Z" fill={near}/>
    <g fill={sun} opacity=".8"><path d="m35 28 1.3 3.3 3.2 1.2-3.2 1.2-1.3 3.3-1.3-3.3-3.2-1.2 3.2-1.2zm150-14 1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z"/><circle cx="115" cy="25" r="1.7"/><circle cx="282" cy="32" r="1.4"/></g>
    <g fill={near}><path d="m22 75-8 16h4l-9 15h27l-9-15h4zm278-5-9 18h4l-10 17h30l-10-17h4z"/></g>
  </svg>;
}
function Card({topic,index,slot,members,onPick,register}:{topic:WallTopic;index:number;slot:number;members:FilmMember[];onPick:()=>void;register:(b:HTMLButtonElement|null)=>void}){
  const max=slot===0?5:3;
  const portraits=useMemo(()=>fillAvatarSlots(topic.people,max),[topic.people,max]);
  return <button ref={register} className={'tw-card tw-slot-'+slot} style={{'--order':slot} as CSSProperties} onClick={onPick}
    aria-label={'查看话题：'+topic.title+'，'+topic.people.length+'位参与者'}>
    <i className="tw-pin" aria-hidden="true"/><span className="tw-print">
      <Scenery index={index}/><small className="tw-neg">MEMORY / {serial(index)}</small>
      <span className="tw-faces" aria-hidden="true">{portraits.map((i,k)=><Avatar key={k} member={members[i]}/>)}</span>
    </span>
    <span className="tw-caption"><strong>{topic.title}</strong><small>{topic.firstDay.slice(5).replace('-','.')} 起 · {topic.people.length?topic.people.length+' 人聊过':'未署名'}<span aria-hidden="true"> ↗</span></small></span>
  </button>;
}
type Props={topics:WallTopic[];members:FilmMember[];year:string;stop:()=>void;tone:()=>void;inspect:(i:number)=>void};
export function TopicWall({topics,members,year,stop,tone,inspect}:Props){
  const [open,setOpen]=useState<number|null>(null);
  const back=useRef<HTMLButtonElement>(null),cards=useRef<(HTMLButtonElement|null)[]>([]),restore=useRef<number|null>(null);
  const topic=open!==null?topics[open]:null;
  function act(){stop();tone();}
  function inspectTopic(i:number){act();restore.current=i;setOpen(i);}
  useLayoutEffect(()=>{if(open!==null)back.current?.focus();else if(restore.current!==null){cards.current[restore.current]?.focus();restore.current=null;}},[open]);
  return <section className="ad-page topic-wall">
    <header className="tw-heading"><small><i/> 03 / 群聊留影</small><h2>热闹有时<span>话题回忆墙</span></h2><p>那些聊了又聊的事，和当时在场的人。</p></header>
    {!topics.length?<div className="tw-empty"><span>✧</span><h3>墙上还没有留影</h3><p>这份群报里没有能关联到{year||'当'}年的话题记录。</p></div>:
    topic?<article className="tw-detail" key={open}>
      <button ref={back} className="tw-back" onClick={()=>{act();setOpen(null);}}><ArrowLeft size={14}/> 回到墙上</button>
      <small className="tw-record">话题手记 / {serial(open!)}</small><h3>{topic.title}</h3>
      <small className="tw-meta">{topic.days} 个有记录的日子 · {topic.count} 条关联记录</small>
      {topic.summary&&<p className="tw-summary">{topic.summary}</p>}
      <h4>那时在场 <small>{topic.people.length} 人</small></h4>
      <div className="tw-roster">{topic.people.map(i=><button key={members[i].id} onClick={()=>inspect(i)} title={members[i].name} aria-label={'查看'+members[i].name+'的 AI 总结'}><Avatar member={members[i]}/><span>{members[i].name}</span></button>)}</div>
      {!topic.people.length&&<p>没有可确认的参与者。</p>}
    </article>:<>
      <div className="tw-board" data-count={Math.min(featuredTopics,topics.length)}>{topics.slice(0,featuredTopics).map((t,slot)=><Card key={t.title} topic={t} members={members} slot={slot} index={slot}
        register={b=>{cards.current[slot]=b;}} onPick={()=>inspectTopic(slot)}/>)}</div>
      <footer className="tw-footer"><span>轻点卡片查看话题</span><b>{topics.length>featuredTopics?'年度精选':'共 '+topics.length+' 个话题'}</b></footer>
    </>}
  </section>;
}
