import {PaperSnow} from './HolidayPaper';
import {PaintedScenery} from './PaintedScenery';
import {WinterDrawing} from './WinterDrawing';
import type {Ref} from 'react';
// Original vector scenery: one etched pine sprig, hung ornaments and a cut-paper snow bank.
function Sprig({x,y,angle,scale}:{x:number;y:number;angle:number;scale:number}){
 return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} strokeLinecap="round"><path d="M0 0Q27 10 71-3" fill="none" stroke="#bd9c64" strokeWidth="1.4"/>
 {Array.from({length:20},(_,i)=>{const x=i*3.4,y=4*Math.sin(i/7),l=16-i*.57;return <g key={i} stroke={i%2?'#719786':'#426f62'} strokeWidth={i%2?1.5:2.3}><path d={`M${x} ${y}q${l*.2} -1 ${l} -${l}M${x+1} ${y}q${l*.5} 2 ${l} ${l*.88}`} fill="none"/></g>})}</g>;
}
export function FestiveFrame(){return <div className="festive-set" aria-hidden="true"><svg className="festive-top" viewBox="0 0 400 108" preserveAspectRatio="xMidYMin slice">
 <Sprig x={-15} y={1} angle={23} scale={1.28}/><Sprig x={-11} y={10} angle={55} scale={1.18}/><Sprig x={406} y={-3} angle={165} scale={1.32}/><Sprig x={403} y={2} angle={123} scale={1.15}/>
 <path d="M0 9Q150 45 400 8" stroke="#caad72" strokeWidth="1" fill="none"/>{[30,72,115,162,211,257,302,351,385].map((x,i)=>{const y=9+17*Math.sin(Math.PI*x/400);return <g key={x} transform={`translate(${x} ${y})`}><path d="M0 0v6" stroke="#b59c71"/><ellipse className="festive-lamp" cy="8" rx="2.4" ry="3.6" fill={i%3?'#fad897':'#edaca0'} style={{animationDelay:-i*.31+'s'}}/></g>})}</svg>
 <svg className="festive-foot" viewBox="0 0 400 90" preserveAspectRatio="none"><path d="M0 64q57-28 107-5t100 7q83-27 193-13v38H0" fill="#284f49"/><path d="M0 75q67-26 149-5t150-2q70-14 101-6v30H0" fill="#658b7e"/><path d="M0 81q67-21 139-5t155-1q58-11 106-8v23H0" fill="#bad2c4"/>
 <g fill="#193f37">{[[13,6],[25,28],[41,36],[362,23],[381,9]].map(([x,y])=><path key={x} transform={`translate(${x} ${y})`} d="m0 0-6 20 3-1-6 15 5-1-8 16 11-2v9h2v-9l12 2-8-16 5 1-7-15 4 1z"/>)}</g></svg></div>;}

export function ChristmasBackdrop({sceneryRef,world='stream'}:{sceneryRef?:Ref<HTMLDivElement>;world?:'wishes'|'stream'}){
 return <div className="christmas-backdrop" aria-hidden="true">
   <PaintedScenery world={world}/><FestiveFrame/><div ref={sceneryRef} className="ws-landscape"><WinterDrawing/></div><PaperSnow/>
 </div>;
}
