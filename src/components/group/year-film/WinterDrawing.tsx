// Coordinates are shared by the invitation, the film and the exported PNG.
function Fir({x,y,k=1,decorated=false}:{x:number;y:number;k?:number;decorated?:boolean}){
 const tiers=[[17,8],[28,13],[39,18],[50,23],[61,28],[72,33]];
 return <g transform={`translate(${x} ${y}) scale(${k})`}>
 <path d="M-2 72h5v12h-5z" fill="#a88050"/>
 {[...tiers].reverse().map(([base,w],i)=><g key={base}>
 <path d={`M0 ${base-20} Q${-w*.46} ${base-7} ${-w} ${base} Q${-w*.68} ${base+1.2} ${-w*.5} ${base-.6} Q${-w*.17} ${base+5} 0 ${base+2.7} Q${w*.34} ${base+5} ${w*.56} ${base-.4} Q${w*.87} ${base+1.2} ${w} ${base} Q${w*.46} ${base-7} 0 ${base-20}Z`} fill={['#245747','#36775c','#37775a','#438065','#448a69','#609978'][i]}/>
 <path d={`M0 ${base-20}L${w} ${base} Q${w*.61} ${base-1} ${w*.52} ${base+.3}L0 ${base+2.6}Z`} fill="#204d41" opacity=".43"/>
 <path d={`M${-w} ${base}q${w*.39} -4 ${w*.58} -5l-2 3q${w*.4} -2 ${w*.55} -4l-2 3`} fill="none" stroke="#d5e8cf" strokeWidth="1.1" strokeLinecap="round"/>
 {decorated&&<><path d={`M${-w*.85} ${base-1} Q0 ${base+8.4} ${w*.87} ${base-3}`} fill="none" stroke="#e5af62" strokeWidth=".55"/>
 {Array.from({length:7},(_,j)=>{const t=(j+.4)/7;return <g key={j} transform={`translate(${w*(t*1.7-.83)},${base-1+3*Math.sin(t*Math.PI)-2*t})`}><circle r="1.5" fill="#f1ce73" opacity=".22"/><circle r=".55" fill={j%3?'#ffedaa':'#ffa196'}/></g>;})}</>}
 </g>)}
 {decorated&&<g className="pa-star" transform="translate(0 -4)"><circle r="7" fill="#f7cf75" opacity=".14"/><path d="m0-5.8 1.5 4.1 4.6.3L2.6 1.5l1.1 4.3L0 3.3l-3.9 2.5 1.2-4.3-3.4-2.9 4.5-.3z" fill="#ffe8a4"/><path d="m0-5.8 0 9.1 2.6-1.8z" fill="#eabe6d"/></g>}</g>;
}
function SnowFriend({x,y,k=1}:{x:number;y:number;k?:number}){
 return <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinecap="round" strokeLinejoin="round">
 <ellipse cx="0" cy="1.7" rx="12.4" ry="2" fill="#74978b" opacity=".44"/>
 <g fill="none" stroke="#785845" strokeWidth="1.1"><path d="m-6-10-7-6m2 2-.4-3.5m-1.4 2.3-2-.4M6-10l6-8m-2 3.7 3-1"/></g>
 <ellipse cy="-7.5" rx="8.4" ry="9.2" fill="#c9e1d9"/><ellipse cx="-1.4" cy="-8.3" rx="6.9" ry="8.2" fill="#fff2d8"/>
 <circle cy="-19.5" r="6.7" fill="#dbe7d8"/><ellipse cx="-1" cy="-20" rx="5.6" ry="5.8" fill="#fff4d9"/>
 <path d="M-6.3-22.4c-.6-4 2-9 6.5-8.6q4.8.5 6.6 7.4l-2 1.8z" fill="#ad4f45"/><path d="M-6.7-23q6-2 13.7-.7l.2 2.1q-7-1-14 .9z" fill="#e79978"/><circle cx="1.3" cy="-31.2" r="1.9" fill="#f4d5ac"/>
 <path d="m-1-29-1.6 4.6m4.3-4.8.3 4.3m2.1-3.4.9 3.6" stroke="#e49770" fill="none" strokeWidth=".55"/>
 <circle cx="-2.6" cy="-19.8" r=".58" fill="#254440"/><circle cx="1.9" cy="-19.9" r=".58" fill="#254440"/><path d="m-.5-19.2-4.3 1.6 4.3.2z" fill="#d58749"/><path d="M-1.7-16.5q1.8 1.4 3.4-.4" fill="none" stroke="#815f4c" strokeWidth=".5"/>
 <path d="M-5.7-14.6q5.2 2.1 11.7-.3l.4 2.7-3.1.7 2.8 7-3.2 1-3.3-7.8-5.3-.7z" fill="#b05245"/><path d="m3-6 2.4-.9m-3.3-1.4 2.4-.9" fill="none" stroke="#eeb380" strokeWidth=".75"/><g fill="#375850"><circle cx="-1.5" cy="-8.5" r=".85"/><circle cx="-1.5" cy="-4.1" r=".8"/></g></g>;
}
export function WinterDrawing({portrait=false}:{portrait?:boolean}){
 return <svg viewBox="0 0 100 100" className={portrait?'pine-print':'ws-scenery'} aria-hidden="true" preserveAspectRatio={portrait?'xMidYMid meet':'xMidYMax meet'}>
 <g className={portrait?'print-landscape':undefined}><g fill="#f5e5b0">{Array.from({length:33},(_,i)=><circle key={i} cx={(i*29+7)%100} cy={(i*37+5)%77} r={i%4===0?.48:.24} opacity={.34+i%3*.19}/>)}</g>
 <g className="pine-village"><path d="m0 72 14-13 9 6 14-15 22 17 15-12 26 13v14H0z" fill="#527b7d"/><path d="m29 59 8-9 10 9-8-4-2 3-2-2z" fill="#b6cccc"/>
 {[[-2,71],[9,70],[69,67],[86,65],[96,68]].map(([x,y],i)=><g key={x} transform={`translate(${x} ${y})`}><path d="M0 1 4-3 9 1v5H0" fill="#526a6d"/><path d="m-1 1 5-5 6 5-1 1-5-4-4 4z" fill="#dbe4cf"/><path d="M1.5 2h1.8v2H1.5zm4.2 0h1.8v2H5.7z" fill={i%2?'#f4d193':'#fbe7bc'}/></g>)}</g>
 <path d="M0 84q15-13 33-8t33-1q18-9 34-3v20H0z" fill="#548277"/><path d="M0 87q21-11 42-6t58-4v13q-55-2-100 3z" fill="#aacac0"/>
 <path d="M0 89q30-5 50-3t50-2v9q-27 6-56 3T0 94z" fill="#dce7d4"/><path d="M2 93q21-2 34 1t32 0" fill="none" stroke="#bbd5ca" strokeWidth=".6"/></g>
 {portrait&&<ellipse cx="41" cy="92.5" rx="13" ry="1.3" fill="#729485" opacity=".45"/>}
 {portrait?<><Fir x={80} y={65} k={.21}/><Fir x={41} y={11} k={.98} decorated/><SnowFriend x={81} y={91} k={1.08}/></>:
 <><Fir x={9} y={43} k={.59} decorated/><Fir x={28} y={68} k={.23}/><Fir x={92} y={56} k={.37}/><SnowFriend x={78} y={92} k={.86}/></>}
 </svg>;
}
