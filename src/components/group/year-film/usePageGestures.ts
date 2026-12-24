import {useEffect,useRef} from 'react';

/** Horizontal paging and native vertical reading can start on the same portrait. */
export function usePageGestures(turn:(direction:number)=>void){
 const ref=useRef<HTMLDivElement>(null),latest=useRef(turn);latest.current=turn;
 useEffect(()=>{const el=ref.current;if(!el)return;
   let start:{id:number;x:number;y:number}|null=null,suppressUntil=0,lock=0,sum=0,last=0;
   const down=(e:PointerEvent)=>{if(!e.isPrimary||e.button!==0||(e.target as Element).closest('input,select,textarea,.pa-opening'))return;start={id:e.pointerId,x:e.clientX,y:e.clientY};};
   const up=(e:PointerEvent)=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
     if(Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.24){suppressUntil=performance.now()+420;latest.current(dx<0?1:-1);}
   };
   const cancel=()=>{start=null;};
   const click=(e:MouseEvent)=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();}};
   const wheel=(e:WheelEvent)=>{if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.3)return;e.preventDefault();
     const n=performance.now();if(n<lock)return;if(n-last>155)sum=0;last=n;sum+=e.deltaX*(e.deltaMode===1?16:1);
     if(Math.abs(sum)>44){lock=n+600;latest.current(sum>0?1:-1);sum=0;}};
   el.addEventListener('pointerdown',down,true);window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',cancel,true);
   window.addEventListener('click',click,true);el.addEventListener('wheel',wheel,{passive:false,capture:true});
   return()=>{el.removeEventListener('pointerdown',down,true);window.removeEventListener('pointerup',up,true);window.removeEventListener('pointercancel',cancel,true);window.removeEventListener('click',click,true);el.removeEventListener('wheel',wheel,true);};
 },[]);
 return ref;
}
