import { useId } from 'react';
export type CityScene='cover'|'street'|'station'|'roof';
export const cityPalettes={
 cover:['#f3ddbb','#dec8ad','#adc0b7','#749795','#4a7276','#284c55','#ed785b','#ffd987'],
 street:['#ebbfad','#cfa9a0','#9da3b0','#7e8394','#595b72','#363d55','#de765d','#ffe4a1'],
 station:['#bcd9cb','#a6c1b7','#9fb5ad','#829c96','#476e70','#2c5258','#df7255','#f6d799'],
 roof:['#c2c1ca','#a49dab','#8a8f9c','#687582','#455766','#2e404d','#f19971','#fff0b1'],
};
export function PaperCity({scene='cover',lit=true,hour=18,print=false,post=false}:{scene?:CityScene;lit?:boolean;hour?:number;print?:boolean;post?:boolean}){
 const id='roof'+useId().replace(/[^a-z0-9]/gi,''),[sky,haze,far,mid,wall,ink,red,gold]=cityPalettes[scene],url=(s:string)=>'url(#'+id+s+')';
 const blocks=(depth:number)=>Array.from({length:depth===0?16:9},(_,i)=>{
   const w=depth===0?34:62,x=i*(w-2)-17+(depth?14:0),base=depth===0?223:250;
   const ht=(depth?40:30)+((i*37+depth*11)%70);const y=base-ht;
   return <g key={i}><path fill={depth?mid:far} d={`M${x} ${base}v-${ht}l${w-9} -3v${ht+3}z`}/><path fill={depth?wall:mid} opacity=".62" d={`M${x+w-9} ${y-3}l9 5v${ht-2}l-9 -1z`}/>
   {i%3===0&&<path stroke={depth?wall:far} strokeWidth="2" d={`M${x+12} ${y}v-15m-5 5h10`}/>}
   {depth>0&&Array.from({length:Math.floor(ht/13)},(_,j)=><g key={j} fill={j%3===0?gold:ink} opacity=".45">{[6,18,30].map(k=><rect key={k} x={x+k} y={y+7+j*12} width="6" height="4"/>)}</g>)}</g>;
 });
 // Extend the original horizontal plate in both directions for a phone page.
 return <svg className={'roof-art roof-art-'+scene} width="100%" height="100%" viewBox={print?'0 0 480 370':post?'0 -98 480 740':'0 -190 480 740'} preserveAspectRatio={print?'xMidYMax slice':'xMidYMid slice'} aria-hidden="true">

   <defs>
    <linearGradient id={id+'sky'} x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor={haze}/></linearGradient>
    <pattern id={id+'grain'} width="19" height="13" patternUnits="userSpaceOnUse"><path d="m0 3 4-.6m7 4 6-.7m-9 5 2-.3" stroke="#47382d" opacity=".18" strokeWidth=".45"/><circle cx="15" cy="2" r=".55" fill="#fff5dc"/></pattern>
    <pattern id={id+'ribs'} width="8" height="8" patternUnits="userSpaceOnUse"><path d="m0 8 8-8" stroke="#f7efda" opacity=".2" strokeWidth=".7"/></pattern>
   </defs>
   <rect x="-100" y="-280" width="680" height="980" fill={url('sky')}/><path d="M0 0h223l-89 160z" fill="#fff5d6" opacity=".1"/>
   <circle cx={scene==='station'?90+hour*9:347} cy={scene==='roof'?95:108} r={scene==='roof'?28:39} fill={gold}/>
   <g fill="#fff4d8" opacity=".63"><path d="m50 95 19-8 10 1 10-8 26 2 15 10zM226 61l20-7 14 3 12-5 19 6z"/></g>
   {blocks(0)}{blocks(1)}
   {scene==='station'?<><path fill={ink} d="m-10 238 500-31v15L-10 254z"/>{[30,150,290,429].map(x=><path key={x} fill={wall} d={`M${x} 231h11l-2 95h-10z`}/>)}
    <g className="roof-train">{[0,1,2].map(i=><g key={i} transform={'translate('+i*62+' '+(-i*4)+')'}><path d="m60 208 54-3 7 6v14l-60 4z" fill="#e6ddc1" stroke={wall}/><path d="m61 223 59-4v3l-59 4z" fill={red}/>{[67,80,93,106].map(x=><rect key={x} x={x} y={211-(x-67)*.06} width="9" height="7" fill={ink}/>)}</g>)}</g></>:
   <><path d="m0 238 116-17 105 27-115 24z" fill="#d1b8a0"/><path d="m0 238 105 31v101H0z" fill={wall}/><path d="m105 269 115-22v123H105z" fill={ink}/>
    <path d="m-8 233 126-19 104 27-117 24z" fill="#eed8ac"/><path d="m105 265 117-24v7l-117 23z" fill={wall}/>
    <path d="m18 221 1-29 40-4 27 8v23l-41 8z" fill={mid}/><path d="m18 191 16-8 37 3 15 9-41 8z" fill="#f0d4aa"/><path d="m45 203 41-8v24l-41 8z" fill={wall}/>
    <path d="m0 294 99 20m10-17 104-18m-104 47 104-19" stroke={mid} fill="none" strokeWidth="2"/>
    <g fill={lit?gold:'#64757b'}>{[0,1,2,3].map(i=><path key={i} d={`m${117+i*24} ${283-i*5} 13-2v10l-13 3z`}/>)}</g></>}
   <path d="m-5 328 280-85 222 42-22 92H0z" fill={scene==='roof'?'#b5abb1':'#ddc7a4'}/>
   <path d="m0 344 275-83 205 38v18l-200-36L0 369z" fill={scene==='roof'?'#797e8b':'#a0a695'}/>
   <path d="m0 331 276-86 204 39v9l-204-38L0 342z" fill="#f0d5b0"/><path d="m278 256 202 37v8l-202-39z" fill={wall}/>
   {scene!=='station'&&<g>
    <path d="m318 233 1-46 39-8 35 10v46l-39 8z" fill={red}/><path d="m354 197 39-8v46l-39 8z" fill="#9c5548"/><path d="m312 185 47-11 40 12-46 13z" fill="#ecd0a5"/>
    <path d="m325 193 12 4v17l-12-3z" fill={lit?gold:'#605859'}/><path d="m367 205 13-3v35l-13 3z" fill={ink}/>
    <path d="m375 179 1-31m-11 10 22-6m-17-2 10 5" stroke={ink} fill="none" strokeWidth="2"/>
    <path d="M24 160v103m409-142v136" stroke={ink} strokeWidth="4"/><path d="M24 163q198 96 409-38" stroke={ink} fill="none" strokeWidth="1.8"/>
    {[0,1,2,3,4,5,6,7,8,9,10].map(i=>{const u=(i+1)/12,x=24+405*u,y=(1-u)*(1-u)*163+2*u*(1-u)*259+u*u*125;
     return <g key={i}><path d={`M${x} ${y}v6`} stroke={ink}/>{i%3===0?<path d={`m${x-4} ${y+4} 11 -1 -4 13z`} fill={i%2?red:'#f2c993'}/>:<circle cx={x} cy={y+7} r="3.3" fill={lit?gold:'#83918a'}/>}</g>})}</g>}
   <path d="m0 363 69-27 55 13-36 21H0zm364 7 63-35 63 9v26z" fill={ink} opacity=".8"/>
   <path d="M-60 370h600v320H-60z" fill={scene==='roof'?'#a8a4ac':'#ddc7a4'}/>
   <path d="m-16 425 308-84 227 24v10l-227-22-308 87z" fill={wall} opacity=".23"/>
   <path d="m-12 510 213-119 22 5L31 537z" fill={url('ribs')}/>
   <rect x="-100" y="-280" width="680" height="980" fill={url('grain')}/><path d="m0 345 273-84-83 109H0z" fill={url('ribs')} opacity=".64"/>
 </svg>;
}
