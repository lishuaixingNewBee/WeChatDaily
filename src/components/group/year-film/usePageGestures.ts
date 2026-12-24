import {useEffect,useRef} from 'react';

type Point={x:number;y:number};
export type DragAxis='page'|'local';
export function dragAxis(dx:number,dy:number):DragAxis|null{
  if(Math.hypot(dx,dy)<9)return null;
  return Math.abs(dx)>Math.abs(dy)*1.24?'page':'local';
}
export function ignoreSwipe(target:EventTarget|null){
  return target instanceof Element&&!!target.closest('input,select,textarea,.snow-next,.pa-export');
}

/** Lock the first clear direction, so a curved swipe cannot both flip and brush snow. */
export function usePageGestures(turn:(direction:number)=>void){
 const ref=useRef<HTMLDivElement>(null),latest=useRef(turn);latest.current=turn;
 useEffect(()=>{const el=ref.current;if(!el)return;
   let start:({id:number;axis:DragAxis|null}&Point)|null=null,suppressUntil=0,lock=0,sum=0,last=0;
   const down=(e:PointerEvent)=>{
     if(!e.isPrimary||e.button!==0||ignoreSwipe(e.target))return;
     suppressUntil=0;
     start={id:e.pointerId,x:e.clientX,y:e.clientY,axis:null};
   };
   const move=(e:PointerEvent)=>{
     if(!start||start.id!==e.pointerId||start.axis)return;
     start.axis=dragAxis(e.clientX-start.x,e.clientY-start.y);
   };
   const up=(e:PointerEvent)=>{
     if(!start||e.pointerId!==start.id)return;
     const dx=e.clientX-start.x,dy=e.clientY-start.y,axis=start.axis??dragAxis(dx,dy);
     start=null;
     if(axis==='page'&&Math.abs(dx)>=38){suppressUntil=performance.now()+380;latest.current(dx<0?1:-1);}
   };
   const cancel=(e:PointerEvent)=>{if(start?.id===e.pointerId)start=null;};
   const click=(e:MouseEvent)=>{if(e.detail>0&&performance.now()<suppressUntil&&e.composedPath().includes(el)){e.preventDefault();e.stopImmediatePropagation();}};
   const wheel=(e:WheelEvent)=>{if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.3)return;e.preventDefault();
     const n=performance.now();if(n<lock)return;if(n-last>155)sum=0;last=n;sum+=e.deltaX*(e.deltaMode===1?16:1);
     if(Math.abs(sum)>44){lock=n+600;latest.current(sum>0?1:-1);sum=0;}};
   el.addEventListener('pointerdown',down,true);window.addEventListener('pointermove',move,true);window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',cancel,true);
   window.addEventListener('click',click,true);el.addEventListener('wheel',wheel,{passive:false,capture:true});
   return()=>{el.removeEventListener('pointerdown',down,true);window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerup',up,true);window.removeEventListener('pointercancel',cancel,true);window.removeEventListener('click',click,true);el.removeEventListener('wheel',wheel,true);};
 },[]);
 return ref;
}
