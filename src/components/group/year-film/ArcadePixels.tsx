// A hand-pixelled messenger with a scarf and a mailbag. No sprite sheet needed.
const sprite=['.....iiiiii.....','....irrriiri....','...irrrrrrrri...','..iiiiiiiii.....','....ifffifii....','....ifffifffi...','.....ifffffi....','....irrrrii.....','...irbbrrbbii...','..ifibbbbiigi...','...iibbbbiggi...','....ibbbbiigi...','....iiiiiiiii...','....inninni.....','...innniinni....','...iiii.iiii....'];
const ink:Record<string,string>={i:'#23263e',r:'#f17c74',f:'#ffd9a4',b:'#93d8c7',g:'#dfaa65',n:'#515276'};
export function Courier(){return <g shapeRendering="crispEdges">{sprite.flatMap((r,y)=>[...r].flatMap((c,x)=>ink[c]?[<rect key={y*16+x} x={x} y={y} width="1" height="1" fill={ink[c]}/>]:[]))}</g>;}
const spark='M2 0h2v2h2v2H4v2H2V4H0V2h2z';
export function PixelCabinet({found}:{found:boolean}){
 return <svg className="fc-marquee" aria-hidden="true" viewBox="0 0 128 40" shapeRendering="crispEdges">
 <path fill="#313351" d="M0 35h128v5H0zM0 33h75v2H0z"/><path fill="#656082" d="M0 34h72v1H0z"/>
 {[13,35,61,91,113].map((x,i)=><path key={x} d={spark} fill={i%2?'#96d9cd':'#ffe19a'} transform={'translate('+x+' '+(4+(i*7)%17)+') scale(.6)'} className="fc-spark" style={{animationDelay:-i*.4+'s'}}/>)}
 <g transform="translate(7 2) scale(2)"><g className="fc-idle"><Courier/></g></g>
 <path fill="#26243b" stroke="#f8c882" strokeWidth="1.5" d="M53 6h34v18H61l-7 5v-5h-4V9h3z"/>
 <path fill={found?'#acd9b5':'#ffdf9b'} d={found?'M60 14h3v3h2v-3h3v-3h3V8h4v5h-3v3h-3v4h-7v-3h-2z':'M62 9h10v3h3v4h-5v3h-4v-5h5v-2h-6v2h-4v-4h1zm4 12h4v3h-4z'}/>
 </svg>;
}
export function HourStreet({hours,peak,hour,pick}:{hours:number[];peak:number;hour:number;pick:(h:number)=>void}){
 const night=hour<6||hour>=18,base=62;
 const tops=hours.map(n=>base-6-Math.round(n/Math.max(1,peak)*27));
 return <svg className="fc-street-art" viewBox="0 0 240 73" aria-hidden="true" shapeRendering="crispEdges" onClick={e=>{
   const box=e.currentTarget.getBoundingClientRect();if(box.width)pick(Math.min(23,Math.max(0,Math.floor(24*(e.clientX-box.left)/box.width))));
 }}>
 <rect width="240" height="73" fill={night?'#343359':'#637b99'}/>
 {night?<g fill="#ffe1a0"><path d="M191 6h10v3h-6v6h7v3h-11v-3h-3V9h3z"/>{[8,44,74,140,170,226].map((x,i)=><path key={x} d={spark} transform={'translate('+x+' '+(4+i*13%17)+') scale(.55)'}/>)}</g>:<g fill="#ffe0a2"><path d="M195 5h8v3h3v8h-3v3h-8v-3h-3V8h3z"/><path d="M21 20h5v-4h13v3h7v4H21zM135 15h4v-5h10v2h5v6h-19z" fill="#d3dfcc"/></g>}
 <path fill="#484867" d="M0 43h13v-9h15v12h10V28h11v4h8v10h9v-7h18v9h14V29h18v8h15v10h16V27h11v8h17v8h12V31h12v6h13v8h10v-8h18v25H0z"/>
 {hours.map((n,i)=>{const top=tops[i],x=i*10,on=i===hour;return <g key={i}><rect x={x+1} y={top} width="9" height={base-top+1} fill={on?'#bd6258':i%3?'#38485c':'#455772'}/><rect x={x} y={top-1} width="10" height="2" fill={on?'#ffe397':'#a4b4a9'}/>{Array.from({length:Math.floor((base-top-3)/5)},(_,j)=><path key={j} d={'M'+(x+2)+' '+(top+3+j*5)+'h2v2h-2z m4 0h2v2h-2z'} fill={n?(on?'#ffdf7c':'#baceaf'):'#62777b'}/>)}</g>})}
 <path fill="#22263a" d="M0 63h240v10H0z"/><path fill="#e3b783" d="M0 64h240v1H0z"/>
 {Array.from({length:24},(_,i)=><rect key={i} x={i*10+2} y="68" width="4" height="1" fill="#828293"/>)}
 <g className="fc-map-marker" style={{transform:'translate('+Math.min(227,Math.max(0,hour*10-1))+'px,'+(tops[hour]-14)+'px)'}}><g transform="scale(.8)"><Courier/></g></g></svg>;
}
