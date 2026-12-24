import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { number } from './shared';
import './ActivityChartGraphics.css';

type BarPoint = { label: string; count: number };
type DonutPoint = BarPoint & { type: string; color: string };

function chartKey(event: KeyboardEvent, select: () => void, clear: () => void) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    select();
  } else if (event.key === 'Escape') {
    clear();
  }
}

export function MessageBarChart({ data }: { data: BarPoint[] }) {
  const host = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const peak = data.reduce((max, point) => Math.max(max, point.count), 0);
  const stepTarget = Math.max(1, peak / 4);
  const base = 10 ** Math.floor(Math.log10(stepTarget));
  const step = ([1, 2, 5, 10].find(n => n * base >= stepTarget) ?? 10) * base;
  const ticks = Math.max(1, Math.ceil(peak / step));
  const left = Math.max(34, number(ticks * step).length * 6 + 10);
  const right = 9, top = 16, bottom = height - 24;
  const plot = width - left - right;
  const slot = plot / Math.max(1, data.length);
  const tickEvery = Math.max(1, Math.ceil(48 / slot));
  const current = active === null ? undefined : data[active];

  return <div className="activity-bar-graphic" ref={host}>
    {plot > 0 && bottom > top && (data.length ? <svg role="group" aria-label="群聊热度柱状图"
      viewBox={`0 0 ${width} ${height}`}>
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const y = bottom - i / ticks * (bottom - top);
        return <g key={i} aria-hidden="true">
          <line x1={left} x2={width - right} y1={y} y2={y} />
          <text x={left - 7} y={y} textAnchor="end" dominantBaseline="middle">{number(i * step)}</text>
        </g>;
      })}
      {data.map(({ label, count }, i) => {
        const x = left + slot * (i + .5);
        const barW = Math.min(39, slot * .7);
        const barH = (bottom - top) * count / (ticks * step);
        const lit = i === active;
        const select = () => setActive(i);
        const clear = () => setActive(value => value === i ? null : value);
        return <g key={i}>
          {lit && <rect className="activity-bar-highlight" x={x - slot / 2} y={top} width={slot} height={bottom - top} />}
          {barH > 0 && <rect className="activity-bar-fill" data-peak={count === peak} data-active={lit}
            x={x - barW / 2} y={bottom - barH} width={barW} height={barH}
            rx={Math.min(4, barW / 2, barH / 2)} />}
          {i % tickEvery === 0 && slot * tickEvery >= 1 &&
            <text aria-hidden="true" x={Math.min(width - 19, Math.max(19, x))}
              y={bottom + 16} textAnchor="middle">{label}</text>}
          <rect className="activity-bar-target" role="button" tabIndex={0} aria-label={`${label}：${number(count)} 条消息`}
            x={x - slot / 2} y={top} width={slot} height={bottom - top}
            onPointerEnter={select} onPointerLeave={clear} onFocus={select} onBlur={clear}
            onClick={select} onKeyDown={event => chartKey(event, select, clear)} />
        </g>;
      })}
    </svg> : <p className="activity-chart-empty">暂无时段数据</p>)}
    {current && <div className="activity-chart-tooltip" aria-hidden="true"
      style={{ left: Math.max(56, Math.min(width - 56, left + slot * (active! + .5))) }}>
      {current.label} · {number(current.count)} 条
    </div>}
  </div>;
}

export function MessageDonutChart({ data, total }: { data: DonutPoint[]; total: number }) {
  const [active, setActive] = useState<string | null>(null);
  const sum = data.reduce((value, point) => value + point.count, 0);
  const filled = data.filter(point => point.count > 0);
  let offset = 0;

  return <>
    <svg className="activity-donut-graphic" viewBox="0 0 152 152" role="group" aria-label="消息类型环形图">
      <circle className="activity-donut-track" cx={76} cy={76} r={57} strokeWidth={21} fill="none" />
      {filled.map(point => {
        const length = point.count / sum * 100;
        const gap = filled.length > 1 ? Math.min(1, length * .25) : 0;
        const start = offset;
        offset += length;
        const select = () => setActive(point.type);
        const clear = () => setActive(value => value === point.type ? null : value);
        return <circle key={point.type} className="activity-donut-segment"
          cx={76} cy={76} r={57} pathLength={100} transform="rotate(-90 76 76)"
          stroke={point.color} fill="none" strokeWidth={active === point.type ? 25 : 21}
          strokeDasharray={gap === 0 ? undefined : `${length - gap} ${100 - length + gap}`}
          strokeDashoffset={-start} role="button" tabIndex={0}
          aria-label={`${point.label}：${number(point.count)} 条消息`}
          onPointerEnter={select} onPointerLeave={clear} onFocus={select} onBlur={clear}
          onClick={select} onKeyDown={event => chartKey(event, select, clear)} />;
      })}
    </svg>
    <div className="group-donut-center" aria-hidden="true">
      <strong>{number(data.find(point => point.type === active)?.count ?? total)}</strong>
      <span>{data.find(point => point.type === active)?.label ?? '非系统消息'}</span>
    </div>
  </>;
}
