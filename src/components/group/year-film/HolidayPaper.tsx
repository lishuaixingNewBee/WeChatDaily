import { useState, type CSSProperties } from 'react';

// A half-tone, die-cut fir. Each bough is two ink colours on the same fold.
export function YuletideFir(){
  const trees=[[49,322,.45],[305,333,.74],[390,343,1.12]];
  return <g aria-hidden="true">{trees.map(([x,y,scale],i)=><g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-4 1v-26h10V1z" fill="#77573e"/>
    {[0,1,2].map((b)=><g key={b} transform={`translate(0,${-b*27}) scale(${1-b*.18})`}>
      <path d="m0-68-36 59 36-6z" fill="#356655"/><path d="m0-68 34 59-34-6z" fill="#204c42"/>
      <path d="m0-68-15 25 8-4 7 4 8-5 6 3z" fill="#fdf2ce"/></g>)}
    {i>0&&<><path d="m0-113 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#f1c65f"/><path d="m0-113 3 7 8 1-11 3z" fill="#ffdf87"/>
      <path d="M-13-69q14 12 30 8m-40 26q20 12 43 4" fill="none" stroke="#d4aa6b" strokeWidth="1.4"/>
      {[[-11,-67],[10,-60],[16,-61],[-21,-34],[-4,-28],[16,-30]].map(([cx,cy],j)=><circle key={cx} cx={cx} cy={cy} r={2.5} fill={j%2?'#f7d380':'#dc7762'} className="ad-fir-light" style={{animationDelay:j*-.45+'s'}}/>)}</>}
  </g>)}</g>;
}

// Snow stays in two narrow gutters, outside the reading column.
export function PaperSnow(){
  return <span className="ad-snow" aria-hidden="true">{Array.from({length:14},(_,i)=><i key={i} style={{
    left:(i%2?91+(i*3%8):i*3%10)+'%',top:(i*23%95)+'%',width:(i%3===0?10:5)+'px',
    '--drift':(i%2?-8:8)+'px',animationDuration:(6+i%5)+'s',animationDelay:(-i*.83)+'s',
  } as CSSProperties}/>)}</span>;
}
function Bloom({x,y,size,color,lag,facets}:{x:number;y:number;size:number;color:string;lag:number;facets:number}){
  return <g transform={`translate(${x} ${y}) scale(${size})`}><g className="ad-fire-bloom" style={{'--lag':lag+'ms'} as CSSProperties}>
    {Array.from({length:facets},(_,i)=><g key={i} transform={'rotate('+i*360/facets+')'}>
      <path d="m0-9-3-26 3-14 2 14z" fill={color}/><path d="m0-49 2 14-2 18z" fill="#fff0cb"/>
      <path d="m0-53-2-4 2-5 2 5z" fill={i%2?color:'#fbe5aa'}/></g>)}
    <circle r="3" fill="#fff1c2"/></g></g>;
}

export function NewYearPrint({year,onLight}:{year:string;onLight:()=>void}){
  const [ed,setEd]=useState(0);
  const next=/^\d{4}$/.test(year)?String(Number(year)+1):'新一年';
  return <button className="ad-newyear" aria-label={'为全体群友点亮新年烟花'} onClick={()=>{setEd(n=>n+1);onLight();}}>
    <span className="ad-print-label">新年贺卡 <i/> NEW YEAR</span>
    <span className="ad-print-year">{next}</span>
    <svg viewBox="0 0 360 142" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><g fill="#e7d5a2">{[[36,74],[69,28],[111,41],[126,87],[185,108],[221,16],[314,32],[337,88],[145,18]].map(([x,y])=><path key={x} transform={`translate(${x},${y})`} d="m0-2 1 1 1 1-2 2-2-2z"/>)}</g>
      <g key={ed} data-lit={ed>0}>
        <Bloom x={244} y={68} size={.87} color={ed%2?'#ffbd7e':'#eec06f'} lag={0} facets={16}/>
        <Bloom x={312} y={42} size={.46} color="#d89079" lag={200} facets={12}/>
        <Bloom x={180} y={53} size={.35} color="#a3cabe" lag={340} facets={10}/>
      </g><path d="m0 131 39-8 39 6 51-12 36 9 34-5 38 7 43-10 39 8 41-7v23H0z" fill="#2d6659"/>
      <path d="m0 138 64-8 38 7 48-8 59 7 59-6 48 5 44-4v11H0z" fill="#193e38"/></svg>
    <span className="ad-print-cta">✧ {ed?'再放一朵':'点亮新年烟花'}</span>
    <span className="sr-only" aria-live="polite">{ed?'给全体群友的第 '+ed+' 束烟花已点亮。':''}</span>
  </button>;
}
