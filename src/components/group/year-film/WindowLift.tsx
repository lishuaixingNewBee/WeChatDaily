import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Search, LayoutGrid } from 'lucide-react';
import { FLOOR_HEIGHT, liftView, type Letter } from '@/lib/group/annualFilm';
import { Avatar } from '../shared';

export function WindowLift({letters,stopped,stop,finish,focus,search,wide,inspect}:{
 letters:Letter[];stopped:boolean;stop:()=>void;finish:()=>void;focus:{index:number;sequence:number}|null;
 search:()=>void;wide:()=>void;inspect:(i:number)=>void;
}){
 const pane=useRef<HTMLDivElement>(null), drag=useRef<{y:number;top:number;id:number}|null>(null);
 const suppress=useRef(false),end=useRef(finish);end.current=finish;
 const [bounds,setBounds]=useState({width:365,height:300}),[row,setRow]=useState(0);
 const {columns,floors,from,to}=liftView(letters.length,bounds.width,bounds.height,row*FLOOR_HEIGHT);
 useLayoutEffect(()=>{const node=pane.current;if(!node)return;const measure=()=>{setBounds({width:node.clientWidth,height:node.clientHeight});setRow(Math.floor(node.scrollTop/FLOOR_HEIGHT));};measure();
   const ro=new ResizeObserver(measure);ro.observe(node);return()=>ro.disconnect();},[]);
 const seek=useCallback((floor:number)=>{if(pane.current){pane.current.scrollTop=floor*FLOOR_HEIGHT;setRow(Math.floor(pane.current.scrollTop/FLOOR_HEIGHT));}},[]);
 useLayoutEffect(()=>{if(!focus)return;seek(Math.floor(focus.index/columns));const id=requestAnimationFrame(()=>pane.current?.querySelector<HTMLButtonElement>('[data-picked=true]')?.focus({preventScroll:true}));return()=>cancelAnimationFrame(id);},[focus,columns,seek]);
 useEffect(()=>{
   const node=pane.current;if(!node||stopped)return;
   let raf=0,last=0,position=node.scrollTop,hold=0,lead=0;
   const tick=(now:number)=>{const dt=last?Math.min(65,now-last):0;last=now;lead+=dt;
     const limit=Math.max(0,node.scrollHeight-node.clientHeight);
     if(position>=limit-.5){hold+=dt;if(hold>(limit>0?2400:6500)){end.current();return;}}
     else if(lead>850){position=Math.min(limit,position+dt*Math.min(250,Math.max(52,limit/75))/1000);node.scrollTop=position;}
     raf=requestAnimationFrame(tick);};
   raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf);
 },[stopped,bounds,letters.length]);
 return <section className="roof-lift">
   <div className="ad-kicker"><i/>04 · 成员名册</div>
   <div className="lift-title"><h2>我们，一个不少。</h2><button className="yf-link" disabled={!letters.length} onClick={wide}><LayoutGrid size={13}/>合影</button><button className="yf-link" onClick={search}><Search size={14}/>找群友</button></div>
   <p className="lift-hint">上下滑动看群友，轻点头像，翻开 TA 的年度记录。</p>
   <div className="lift-panel" role="region" aria-label="群友头像滚动墙" tabIndex={0} ref={pane}
     onScroll={e=>setRow(Math.floor(e.currentTarget.scrollTop/FLOOR_HEIGHT))} onWheel={stop}
     onKeyDown={e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)){stop();e.stopPropagation();}}}
     onPointerDown={e=>{stop();suppress.current=false;if(e.pointerType==='mouse'&&e.button===0)drag.current={y:e.clientY,top:e.currentTarget.scrollTop,id:e.pointerId};}}
     onPointerMove={e=>{const d=drag.current;if(!d||e.buttons!==1)return;const dy=e.clientY-d.y;if(Math.abs(dy)>7){suppress.current=true;e.currentTarget.setPointerCapture(d.id);e.currentTarget.scrollTop=d.top-dy;}}}
     onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onClickCapture={e=>{if(suppress.current){e.preventDefault();e.stopPropagation();suppress.current=false;}}}>
     {!letters.length&&<p className="lift-empty">这份报告未提供成员名册。</p>}
     <div style={{height:floors*FLOOR_HEIGHT,position:'relative'}}>{Array.from({length:Math.max(0,to-from)},(_,j)=>{const floor=from+j;return <div className="lift-floor" key={floor} style={{top:floor*FLOOR_HEIGHT,height:FLOOR_HEIGHT,'--cols':columns} as CSSProperties}>
       <span className="floor-plate">{String(floor+1).padStart(2,'0')}</span>{letters.slice(floor*columns,(floor+1)*columns).map(({member},k)=>{const i=floor*columns+k;
        return <button key={member.id} className="lift-window" data-index={i} data-picked={focus?.index===i||undefined} style={{'--tone':(i*37)%360} as CSSProperties} onClick={()=>inspect(i)} title={member.name} aria-label={'看看 '+member.name}><Avatar member={member}/><small>{member.name}</small></button>;})}</div>;})}</div>
   </div>
   <div className="lift-dial"><b>{String(Math.min(floors,row+1)).padStart(2,'0')}</b><input type="range" aria-label="跳到名册位置" min={0} max={Math.max(0,floors-1)} value={Math.min(floors-1,row)<0?0:Math.min(floors-1,row)} disabled={floors<=1} onChange={e=>{stop();seek(+e.target.value);}}/><span>{floors} 排</span></div>
   <div className="lift-base"><span>名册 {letters.length} 人 · 含未发言群友</span></div>
 </section>;
}
