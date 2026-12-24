import {useId} from 'react';
type World='square'|'detective'|'city'|'ball'|'post';
function FirLine({x,y,k=1,color}:{x:number;y:number;k?:number;color:string}){
 return <path transform={`translate(${x} ${y}) scale(${k})`} d="M0-54-10-31-6-32-15-15-10-16-21 1-3-1-3 7H3v-8l18 2-11-17 6 1-11-17 5 2Z" fill={color}/>;
}
function Cottage({x,y,k=1,wall='#526d73'}:{x:number;y:number;k?:number;wall?:string}){
 return <g transform={`translate(${x} ${y}) scale(${k})`}><path fill={wall} d="M-27-20 0-37l27 17V0h-54z"/><path fill="#3c525a" d="M12-36h7v16h-7z"/><path fill="#dddfcc" d="m-32-20 31-21 33 20-5 4L0-34l-28 18z"/><g fill="#f3cd88"><path d="M-19-17h8v10h-8zm30 0h8v10h-8z"/></g><path fill="#5d514d" d="M-3-11h6V0h-6z"/><path stroke="#66726e" strokeWidth="1.2" d="M-15-17v10m-4-5h8m26-5v10m-4-5h8"/></g>;
}
// Full-bleed sets keep a quieter centre for text, with the action on the horizon.
export function PaintedScenery({world}:{world:World}){
 const id='paint'+useId().replace(/[^a-zA-Z0-9_-]/g,''),pixel=world==='city'||world==='detective',post=world==='post';
 const palette=world==='square'?['#132e40','#396574','#91ac99']:world==='ball'?['#462b47','#765365','#c89882']:post?['#202e48','#52677e','#b09885']:world==='city'?['#25263e','#535576','#c48d73']:['#292236','#534058','#af7e76'];
 return <svg className={'painted-set paint-'+world} viewBox="0 0 360 660" preserveAspectRatio="none" aria-hidden="true" shapeRendering={pixel?'crispEdges':undefined}>
 <defs><linearGradient id={id} x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor={palette[0]}/><stop offset=".68" stopColor={palette[1]}/><stop offset="1" stopColor={palette[2]}/></linearGradient></defs>
 <path d="M0 0h360v660H0z" fill={'url(#'+id+')'}/>
 {Array.from({length:59},(_,i)=><rect key={i} x={(31*i+8)%360} y={(i*73+21)%375} width={i%5?1.2:2.4} height={i%5?1.2:2.4} fill="#ffebc2" opacity={.38+(i%4)*.15}/>)}
 {pixel?<><path fill="#efd5a4" d="M292 80h20v3h5v5h3v14h-3v5h-5v3h-20v-4h-5v-5h-3V89h3v-5h5z"/><path fill="#6c617f" d="M2 168h18v-4h20v-5h14v5h20v5h17v3H2zm193-20h18v-5h22v-6h13v5h16v6h18v4h-87z"/>
 <g fill="#383a53">{Array.from({length:19},(_,i)=>{const y=320+i*63%123;return <path key={i} d={`M${i*20-5} 580V${y}h5v-6h9v6h7v260z`}/>})}</g>
 <g>{Array.from({length:12},(_,i)=>{const x=i*33-7,y=420+((i+3)*67)%100;return <g key={i}><path d={`M${x} ${y}h28v210h-28z`} fill={i%2?'#303e51':'#354454'}/>{Array.from({length:12},(_,j)=><rect key={j} x={x+4+j%3*8} y={y+10+Math.floor(j/3)*12} width="4" height="5" fill={(i+j)%4?'#71817e':'#ecbd82'}/>)}</g>})}</g>
 {world==='detective'?<g stroke="#292a3c" fill="none" strokeWidth="4"><path d="M0 196q130 52 360-20M16 141v230m-14-216h31"/><g strokeWidth="1.7">{[49,82,159,240,297].map((x,i)=><path key={x} d={`m${x} ${i===4?197:209} 6-3 5 2`}/>)}</g></g>:<g fill="#293646"><path d="M0 590h360v7H0zm20 8h8v62h-8zm114 0h8v62h-8zm135 0h8v62h-8z"/><path fill="#bba782" d="M0 585h360v2H0z"/></g>}</>:
 <><circle cx="282" cy={post?99:124} r="27" fill="#e3c47f" opacity=".14"/><circle cx="282" cy={post?99:124} r="18" fill="#f4db9f"/>
 {post&&<path d="M0 470h360v190H0z" fill="#c6d3c6"/>}
 <g transform={post?'translate(0 -141)':undefined}><path d="M0 366 56 321l32 18 67-58 49 52 39-24 78 47 39-23v195H0" fill="#688288" opacity=".65"/>
 <path d="m105 45 27-21 37 37-15-6-10 2-12-13-10 6-8-2z" transform="translate(23 257)" fill="#d4dcca" opacity=".7"/>
 <path d="M0 430q76-60 149-27t211-45v190H0" fill="#496b70"/>
 {Array.from({length:18},(_,i)=><FirLine key={i} x={i*23-9} y={423+(i*19)%27} k={.48+(i%4)*.12} color={i%2?'#47686b':'#365960'}/>)}
 <path d="M0 475q68-42 137-18t108-4q68-23 115-12v219H0" fill="#a9c4bb"/>
 {[[4,479,.83],[34,471,.52],[315,465,.64],[350,471,.93]].map(([x,y,k],i)=><Cottage key={i} x={x} y={y} k={k}/>)}
 <path d="M0 512q67-29 125-12t119-5q53-23 116-12v177H0" fill={post?'#b6c5be':'#cfdbca'}/>
 <path d="M212 487q-125 30-47 43t-27 39q-78 21-86 91h82q-6-55 44-76 91-40 21-56t13-41z" fill="#aabbb0"/>
 {[[4,536,1.33],[29,539,.79],[342,522,1.16],[358,540,1.39]].map(([x,y,k],i)=><FirLine key={i} x={x} y={y} k={k} color={i%2?'#345b54':'#244d4c'}/>)}
 <path d="M0 591q63-30 113-14t119 0q78-34 128-12v95H0" fill="#c5d3c5"/></g>
 {world==='ball'&&<g fill="none" stroke="#e7c68b" opacity=".78"><path d="M0 25q177 65 360-10"/>{[30,80,269,316].map((x,i)=><g key={x}><path d={`M${x} ${i%2?39:32}v${18+i*5}`}/><circle cx={x} cy={i%2?61+i*5:54+i*5} r={4+i%2*2} fill={i%2?'#c7836f':'#c0bd83'}/></g>)}</g>}</>}
 </svg>;
}
// The mailbox itself is a control; the envelope lifts when a new card is drawn.
export function MailboxArt(){return <svg viewBox="0 0 310 126" className="postbox-art" aria-hidden="true">
 <ellipse cx="158" cy="119" rx="109" ry="6" fill="#607d7b" opacity=".38"/>
 <path fill="#795746" d="M121 75h16v43h-16zm63-3h14v45h-14z"/><path fill="#d0a477" d="M124 77h5v40h-5zm62-2h4v41h-4z"/>
 <path d="M94 81V46q0-22 24-25l78-3q23 0 24 26v36l-98 10z" fill="#8d433e" stroke="#5b453d" strokeWidth="2"/><path d="M96 47q0-23 24-24l70-4q-18 7-17 27v31l-77 7z" fill="#c86952"/><path d="M99 40q5-19 23-19l72-4q10-1 16 10l-20-3-67 6-15 8z" fill="#e7e4ce"/>
 <path d="m111 49 48-3v7l-48 4z" fill="#593d37"/><path d="m112 56 46-4" stroke="#e9a37c" strokeWidth="2"/>
 <g className="post-envelope"><path d="m119 49-3-18 28-7 4 21z" fill="#fff0c7" stroke="#b98c63"/><path d="m117 32 16 6 12-13" fill="none" stroke="#bc7a59" strokeWidth="1.5"/></g>
 <path fill="#eed29c" d="m111 63 48-5v3l-48 6z"/><path d="M203 52V26l22-1-4 7 5 5-23 1" fill="#e7bd76" stroke="#734d3d" strokeWidth="2"/>
 <g fill="#faf0d7"><path d="m82 119 10-5 15 3 4 4H80zm115-4 10-3 17 4 5 4h-35z"/></g>
 </svg>;}
