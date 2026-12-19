import { Hash, MessageCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import './ReportDanmaku.css';

export type DanmakuBurst = {
  sequence: number;
  view: 'daily' | 'report';
  items: string[];
};

export function ReportDanmaku({ burst }: { burst: DanmakuBurst }) {
  const [visible, setVisible] = useState(true);
  const lanes = useMemo(() => {
    const items = [
      ...new Set(burst.items.map(text => text.trim()).filter(Boolean)),
    ];
    if (!items.length) return [];
    const rows: string[][] = Array.from(
      { length: Math.min(3, items.length) },
      () => [],
    );
    for (const [index, text] of items.entries()) {
      rows[index % rows.length].push(text);
    }
    rows[0].unshift(
      burst.view === 'daily' ? '今天，群聊围着这些事转' : '今天的关键词',
    );
    return rows;
  }, [burst.items, burst.view]);
  const Icon = burst.view === 'daily' ? MessageCircle : Hash;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(
      () => setVisible(false),
      8000 + Math.max(0, ...lanes.map(row => row.length)) * 700,
    );
    return () => clearTimeout(timer);
  }, [lanes]);

  if (!visible || !lanes.length) return null;
  return (
    <div className="report-danmaku" data-kind={burst.view} aria-hidden="true">
      {lanes.map((row, lane) => (
        <div
          key={row.join('|')}
          className="report-danmaku-lane"
          style={{
            top: `${18 + lane * 56}px`,
            animationDelay: `${0.1 + lane * 0.45}s`,
            animationDuration: `${6.2 + row.length * 0.7}s`,
          }}
        >
          {row.map((text, index) => (
            <span
              key={text}
              className={`report-danmaku-item danmaku-tone-${(lane + index) % 5}`}
            >
              <Icon size={15} />
              {text}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
