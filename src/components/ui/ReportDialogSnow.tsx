import { useLayoutEffect, useRef } from 'react';
import {AmbientSnow} from './AmbientSnow';
import './ReportDialogSnow.css';

export function ReportSnowfall() { return <AmbientSnow className="report-flurry"/>; }

// Draw outside the scrolling content: several report panels clip their own children.
// The ledge is a sibling in the same portal stack, so new dialogs naturally cover it.
export function ReportSnowLedge({ target }: { target:string }) {
  const ledge=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const node=ledge.current;
    const panel=document.querySelector<HTMLElement>('[data-report-snow-panel="'+CSS.escape(target)+'"]');
    if(!node||!panel)return;
    let frame=0;
    function position(){
      const r=panel!.getBoundingClientRect(), css=getComputedStyle(panel!);
      const left=Math.min(r.width*.1,(parseFloat(css.borderTopLeftRadius)||0)*.35);
      const right=Math.min(r.width*.1,(parseFloat(css.borderTopRightRadius)||0)*.35);
      node!.style.left=(r.left+left)+'px';node!.style.top=(r.top+2)+'px';
      node!.style.width=Math.max(0,r.width-left-right)+'px';
      node!.style.visibility=r.width>0?'visible':'hidden';
    }
    function followEntrance(){
      cancelAnimationFrame(frame);
      const end=performance.now()+320;
      function tick(){position();if(performance.now()<end)frame=requestAnimationFrame(tick);}
      tick();
    }
    const ro=new ResizeObserver(position);ro.observe(panel);
    followEntrance();
    panel.addEventListener('animationstart',followEntrance);
    window.addEventListener('resize',position);
    window.visualViewport?.addEventListener('resize',position);
    return ()=>{ro.disconnect();cancelAnimationFrame(frame);panel.removeEventListener('animationstart',followEntrance);
      window.removeEventListener('resize',position);window.visualViewport?.removeEventListener('resize',position);};
  },[target]);
  return <div ref={ledge} className="report-snow-ledge">
    <svg viewBox="0 0 600 22" preserveAspectRatio="none" focusable="false" aria-hidden="true">
      <path fill="#a7c3d5" d="M0 18Q4 11 17 12Q28 2 55 8Q86 2 108 10Q129 15 156 12Q177 7 200 11T247 11Q278 3 300 9T344 13Q370 9 405 12T448 10Q475 4 505 9Q532 0 558 6Q590 5 600 18L598 20Q578 18 563 18Q558 24 551 18L491 18Q483 21 477 18H109Q99 22 93 18Q69 17 55 19T8 19Z"/>
      <path fill="#edf7fc" d="M0 17Q5 10 17 11Q29 2 55 7Q84 1 108 9Q126 14 157 11Q178 6 201 10T247 10Q276 2 300 8T344 12Q370 8 405 11T448 9Q475 3 505 8Q533 -1 558 5Q588 4 600 17Q576 15 553 17Q524 15 496 16L437 16Q389 14 356 16H246Q201 14 161 16Q122 18 95 16Q62 14 40 17T0 17Z"/>
      <path fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" d="M17 12Q28 3 54 8Q80 3 93 7M257 8Q278 3 291 7M510 8Q535 1 554 6Q577 4 589 11"/>
    </svg>
  </div>;
}
