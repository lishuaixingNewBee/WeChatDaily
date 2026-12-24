import { useId } from 'react';

/** 一整幅可伸缩的纸雕风景：落日、山脊、晚班列车都是 SVG 图元。 */
export function FilmLandscape() {
  const id = useId().replace(/:/g, '');
  return <svg className="yf-landscape" viewBox="0 0 760 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id={id+'sky'} x2=".82" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#acced1"/><stop offset=".55" stopColor="#f5dcb4"/><stop offset="1" stopColor="#ed9975"/>
      </linearGradient>
      <pattern id={id+'grain'} width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".62" fill="#394f47" opacity=".19"/></pattern>
    </defs>
    <path fill={'url(#'+id+'sky)'} d="M0 0h760v330H0z"/>
    <g className="yf-sun"><circle cx="490" cy="149" r="70" fill="#fff3c9"/><circle cx="490" cy="149" r="78" fill="none" stroke="#fff5d8" strokeDasharray="1 7"/></g>
    <g fill="#fff6da" className="yf-cloud"><path d="M103 94q15-14 34-5 14-22 36-6 13-2 28 11zM531 70q9-9 22-6 11-14 23-3 14-2 21 9z"/></g>
    <path d="M0 194Q109 139 201 178T376 172 545 149 760 167V330H0" fill="#96b3a1"/>
    <path d="M0 243Q104 199 185 230T374 217Q525 125 659 179L760 204V330H0" fill="#678c7e"/>
    <path d="M0 203q130-30 240 38t258 4q76-30 262-7v92H0" fill="#406c62"/>
    <g fill="#355f58">{[20,42,64,277,292,312,650,679,697,716,735].map((x,i)=><path key={x} transform={'translate('+x+' '+(184+(i%3)*7)+')'} d="M0 25 8 0l8 25h-5l7 13H-2l7-13z"/>)}</g>
    <g fill="#244e48"><path d="M0 262h760v8H0z"/>{[30,120,210,300,390,480,570,660,750].map(x=><path key={x} d={'M'+x+' 268h8v56h-8z'}/>)}</g>
    <g className="yf-train" transform="translate(420 242)" stroke="#204a44" strokeWidth="2">
      {[0,48,96].map((x,i)=><g key={x} transform={'translate('+x+' 0)'}><rect x="0" y="1" width="47" height="16" rx={i===2?6:3} fill="#e6ac7a"/><path d="M1 13h44" stroke="#fff1bc"/>{[5,14,23,32].map(w=><rect key={w} x={w} y="4" width="6" height="5" fill="#fff4ce" stroke="none"/>)}<circle cx="8" cy="18" r="2.4" fill="#213e36"/><circle cx="37" cy="18" r="2.4" fill="#213e36"/></g>)}
    </g>
    <path d="M0 279q126-24 251 14t268 1q143-41 241-11v47H0" fill="#244e46"/>
    <path d="M0 316q178-14 291 1t239-3q126-25 230-14v30H0" fill="#183f39"/>
    <path fill={'url(#'+id+'grain)'} d="M0 0h760v330H0z"/>
  </svg>;
}
