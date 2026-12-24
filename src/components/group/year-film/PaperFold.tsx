import { useId } from 'react';
import { YuletideFir } from './HolidayPaper';

// A folded paper sun: each ray has two faces, like a real accordion fold.
export function PaperFold({variant='spring'}:{variant?:'spring'|'evening'}){
 const id=useId().replace(/[^a-z\d]/gi,''), dusk=variant==='evening';
 const tones=dusk?['#e7b17b','#c1705c','#ae6562','#de8f71']:['#f3bc71','#e7965d','#cb7556','#edac6d'];
 const ridges=[['M-20 262 49 201 124 228 198 151 267 209 340 171 456 234V340H-20Z','#acc5b2'],
 ['M-20 272 90 235 155 246 221 214 289 244 353 203 460 244V340H-20Z','#779e94'],
 ['M-20 299 69 256 133 274 195 246 271 286 341 250 460 282V340H-20Z','#4c7f76'],
 ['M-20 320 41 278 111 306 178 278 276 329 369 279 460 304V340H-20Z','#2e5b54']];
 return <svg className="ad-land" viewBox="0 0 440 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
   <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor={dusk?'#e7c6b0':'#f7e8c9'}/><stop offset="1" stopColor="#d6d6b6"/></linearGradient></defs>
   <path d="M0 0h440v330H0z" fill={'url(#'+id+')'}/>
   <g className="ad-sun" transform="translate(295 184)">{Array.from({length:28},(_,i)=><g key={i} transform={'rotate('+i*360/28+')'}><path d="M0 0 0-104 12-101Z" fill={tones[i%2]}/><path d="M0 0 12-101 23-101Z" fill={tones[2+i%2]}/></g>)}</g>
   <g fill="#fff5db" opacity=".82" className="ad-cloud"><path d="m14 105 23-8 12 2 10-9 31 4 14 9zM268 66l25-8 11 3 14-7 23 7z"/></g>
   {ridges.map(([d,color],i)=><g key={d} className={'ad-ridge layer-'+i}><path d={d} fill={color}/>{i===0&&<path d="m198 151-13 72 82-14z" fill="#94ae9b"/>}{i===2&&<path d="m341 250-18 56 96-32z" fill="#3d6f65"/>}</g>)}
   <g fill="#203f3b" opacity=".8">{[33,45,57,85,367,378,397,413].map((x,i)=><path key={x} transform={'translate('+x+' '+(268+i%3*5)+')'} d="M0 27 7 1l5 17-2-1 5 10z"/>)}</g>
   {!dusk && <YuletideFir/>}
   <g className="ad-crane"><path d="m77 144 24 7 32-25-15 31-12 4-19 16 9-20z" fill="#fff1c8"/><path d="m101 151 32-25-21 31z" fill="#bc7554"/><path d="m102 154-6 3-9 20 20-18z" fill="#d6a47b"/><path d="m116 157 14-2 9-8-5 12-19 2z" fill="#f3d3a0"/></g>
 </svg>;
}
