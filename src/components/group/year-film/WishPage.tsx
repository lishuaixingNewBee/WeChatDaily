import {useLayoutEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';

// Measure with the actual CJK font and line wrapping. Each page is an exact
// substring of the letter, including spaces and punctuation.
export function WishPage({text,title}:{text:string;title:string}){
 const probe=useRef<HTMLParagraphElement>(null),space=useRef<HTMLDivElement>(null);
 const [pages,setPages]=useState<string[]>([text]),[page,setPage]=useState(0);
 useLayoutEffect(()=>{
   const el=probe.current,box=space.current;if(!el||!box)return;let active=true;
   const split=()=>{if(!active||!box.clientWidth||!box.clientHeight)return;
     const chars=Array.from(text),out:string[]=[];let start=0;
     while(start<chars.length){let lo=start+1,hi=chars.length,best=lo;
       while(lo<=hi){const mid=(lo+hi)>>1;el.textContent=chars.slice(start,mid).join('');
         if(el.offsetHeight<=box.clientHeight){best=mid;lo=mid+1;}else hi=mid-1;}
       if(best<chars.length){for(let at=best;at>Math.max(start+1,best-9);at--){if(/[，。！？；、…]/u.test(chars[at-1])){best=at;break;}}}
       out.push(chars.slice(start,best).join(''));start=best;
     }
     el.textContent='';setPages(out.length?out:['']);setPage(p=>Math.min(p,Math.max(0,out.length-1)));
   };
   split();const observer=new ResizeObserver(split);observer.observe(box);document.fonts?.ready.then(split);
   return()=>{active=false;observer.disconnect();};
 },[text]);
 const i=Math.min(page,pages.length-1);
 return <div className="wish-page"><div className="wish-paper-label"><span>{title}</span><i aria-hidden="true">✦</i></div>
 <div className="wish-print-area" ref={space}><p ref={probe} className="wish-print wish-probe" aria-hidden="true"/><p className="wish-print wish-text" aria-live="polite">{pages[i]}</p></div>
 <div className="wish-pagination">{pages.length>1?<><button aria-label="上一页祝福" disabled={!i} onClick={()=>setPage(i-1)}><ChevronLeft size={15}/></button><small>{i+1} / {pages.length}</small><button aria-label="下一页祝福" disabled={i===pages.length-1} onClick={()=>setPage(i+1)}><ChevronRight size={15}/></button></>:<small>来自我们 · 给每一位群友</small>}</div></div>;
}
