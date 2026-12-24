import {type CSSProperties,type Ref} from 'react';
export function SnowEntry({buttonRef,onOpen,title}:{buttonRef:Ref<HTMLButtonElement>;onOpen:()=>void;title:string}){
 return <button type="button" ref={buttonRef} className="yf-float pa-snow-entry" aria-label={title} title={title} onClick={onOpen}>
 <span className="pa-sign">年度总结</span>
 <svg viewBox="0 0 74 77" aria-hidden="true"><ellipse cx="36" cy="70" rx="27" ry="4" fill="#314f4c" opacity=".23"/>
 <g className="entry-sway"><g stroke="#705242" strokeWidth="2.5" fill="none" strokeLinecap="round"><path d="m23 48-12-9-4-1m5 2-.5-7m39 14 10-11 6-1m-7 1 1-6"/></g>
 <circle cx="37" cy="52" r="19" fill="#d2e8e2" stroke="#48706c" strokeWidth="1.4"/><path d="M33 34c-12 3-19 17-10 28 6 6 17 6 22 1-15 0-1-24-12-29" fill="#fff9e7"/>
 <circle cx="36" cy="29" r="15" fill="#fff8e9" stroke="#48706c" strokeWidth="1.2"/>
 <g className="pa-hat"><path d="m18 20 4-5 2-12 17 1 5 13 6 2-1 3z" fill="#31544f"/><path d="m22 15 23 2 .8 4-25-3z" fill="#c85c48"/><path d="m40 5 4-1-2 5z" fill="#d8b860"/></g>
 <circle cx="31" cy="28" r="1.5" fill="#253e37"/><circle cx="41" cy="29" r="1.5" fill="#253e37"/><path d="m36 31 9 2-10 1z" fill="#d8873a"/><path d="M30 35q4 5 10 1" fill="none" stroke="#775948" strokeWidth="1.1" strokeLinecap="round"/>
 <path d="m22 39 28 1-1 6-8 1 8 10-7 3-8-14-12-2z" fill="#ae483f"/><path d="m39 49 5-2 1 2-5 2zm3 5 5-2 1 2-5 2z" fill="#efb680"/><g fill="#38584c"><circle cx="35" cy="51" r="1.7"/><circle cx="35" cy="59" r="1.7"/></g></g></svg></button>;
}
// Mounted in a portal above the player, so desktop snow reaches past the portrait window.
export function EntrySnow(){return <div className="pa-blizzard" aria-hidden="true">{Array.from({length:68},(_,i)=><i key={i}
 style={{left:((i*37+.5)%100)+'%',top:-(i*13%68)+'%','--delay':(i%9)*.043+'s','--fall':(1.7+(i%7)*.16)+'s','--drift':(i%2?1:-1)*(2+i%8)+'vw',width:(3+i%5*2)+'px'} as CSSProperties}/>)}</div>;}
