import { useId, useLayoutEffect, useRef } from 'react';
import { PaperSnow } from './HolidayPaper';
import { FestiveFrame } from './StageSet';
import './LandmarkScenery.css';

const route = 'M20 609C60 609 67 583 91 552C110 527 126 512 150 521C183 533 188 599 223 599C255 599 270 540 296 537C329 534 336 590 370 591C398 592 419 559 445 579C474 602 454 635 416 635H69C32 635 8 609 20 609Z';

function Coaster({ paused }: { paused: boolean }) {
  const track = useRef<SVGPathElement>(null);
  const cars = useRef<SVGGElement>(null);
  const phase = useRef(.14);

  useLayoutEffect(() => {
    const rail = track.current!, vehicles = Array.from(cars.current!.children);
    const length = rail.getTotalLength();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const draw = () => {
      vehicles.forEach((car, i) => {
        const distance = (phase.current * length - i * 18 + length) % length;
        const point = rail.getPointAtLength(distance);
        const ahead = rail.getPointAtLength((distance + 1) % length);
        const angle = Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180 / Math.PI;
        car.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`);
      });
    };
    draw();
    let frame = 0, last = 0;
    function tick(now: number) {
      if (last) phase.current = (phase.current + Math.min(now - last, 64) / 11500) % 1;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!paused && !reduced.matches) frame = requestAnimationFrame(tick);
    }
    sync();
    reduced.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', sync);
    };
  }, [paused]);

  return <g strokeLinejoin="round">
    <path d="M42 610v40m55-101v101m55-129v129m51-71v71m48-78v78m49-113v113m55-67v67m46-70v70m43-72v72" stroke="#323f43" strokeWidth="5"/>
    <path d="m41 647 56-47 56 47 50-47 48 47 49-49 55 49 46-46 43 46" fill="none" stroke="#565654" strokeWidth="2.5"/>
    <path ref={track} d={route} fill="none" stroke="#323f43" strokeWidth="8"/>
    <path d={route} fill="none" stroke="#cb806b" strokeWidth="4"/>
    <path d={route} fill="none" stroke="#f3c28e" strokeWidth="1" strokeDasharray="2 5"/>
    <g ref={cars}>{['#e68974','#e2ae66','#80afaa'].map((fill,i)=><g className="valley-car" key={fill}>
      <path d="M-11-8h22l-3 6H-8z" fill={fill} stroke="#353e3c" strokeWidth="1.6"/>
      <path d="M-7-8v-5h4v5m4 0v-5h5v5" fill="#fff0c6" stroke="#353e3c" strokeWidth="1.5"/>
      <path d="M-6-2v2m11-2v2" stroke="#26393b" strokeWidth="3"/>
      {i===0&&<circle cx="8" cy="-6" r="1.2" fill="#ffeed4"/>}
    </g>)}</g>
  </g>;
}

export function HappyValleyBackdrop({ paused }: { paused: boolean }) {
  const id='valley'+useId().replace(/[^a-z0-9]/gi,'');
  return <div className="christmas-backdrop park-backdrop" aria-hidden="true">
    <svg className="valley-paper" viewBox="0 0 480 720" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id+'sky'} x2="0" y2="1">
          <stop stopColor="#547c76"/><stop offset=".31" stopColor="#355d58"/>
          <stop offset=".67" stopColor="#315550"/><stop offset="1" stopColor="#e2b58e"/>
        </linearGradient>
        <pattern id={id+'grain'} width="19" height="13" patternUnits="userSpaceOnUse">
          <path d="m0 3 4-.6m7 4 6-.7m-9 5 2-.3" stroke="#402e25" opacity=".23" strokeWidth=".6"/>
          <circle cx="15" cy="2" r=".6" fill="#fff4cf" opacity=".5"/>
        </pattern>
      </defs>
      <path d="M0 0h480v720H0z" fill={`url(#${id}sky)`}/>
      <circle cx="443" cy="483" r="25" fill="#efce96" opacity=".86"/>
      <path d="m0 508 38-29 38 14 34-22 51 31 46-16 47 30 49-29 39 22 55-39 83 24v144H0z" fill="#709288"/>
      <path d="M0 558q57-69 133-25 59 40 142 15 130-72 205-13v127H0z" fill="#466d66"/>
      <path d="M0 630q70-29 134-6t164 1q107-33 182-4v99H0z" fill="#a5b4a1"/>
      <path d="m0 666 480-16v70H0z" fill="#b7b098"/><path d="m0 688 480-17v12L0 701z" fill="#dfc09b"/>
      <path d="m0 706 480-17v31H0z" fill="#7d8d78"/>
      <g transform="translate(0 25)"><Coaster paused={paused}/></g>
      <g stroke="#354e49" strokeWidth="2">
        <path d="M0 643h42v32H0zm432 0h48v35h-48z" fill="#74948a"/>
        <path d="m0 633 25-7 24 15-49 9zm420 9 29-16 31 4v13z" fill="#d88a72"/>
        <path d="M13 651h14v15H13zm434-1h12v16h-12z" fill="#f6d19a"/>
      </g>
      <path d="M0 0h480v720H0z" fill={`url(#${id}grain)`}/>
    </svg>
    <FestiveFrame/><PaperSnow/>
  </div>;
}

export function HappyValleySign() {
  return <div className="valley-sign"><span>深圳 · 夜游</span><strong>欢乐谷</strong></div>;
}
