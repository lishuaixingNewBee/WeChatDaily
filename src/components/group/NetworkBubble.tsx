import type { NetworkLabel } from '@/lib/group/networkInsights';
import type { GroupMember } from '@/lib/group/reportSchema';
import { Sparkles } from 'lucide-react';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Avatar } from './shared';
import './NetworkBubble.css';

type BubbleContent = { key: string; name: string; labels: NetworkLabel[]; stats?: string };
type BubbleData = BubbleContent & { anchor: DOMRect };
const bubbleShowEvent = 'wechat-network-bubble-show';

export function memberBubble(member: GroupMember, labels: NetworkLabel[] = []): BubbleContent {
  return { key: member.id, name: member.name, labels,
    stats: `${member.stats.messages} 条发言 · ${member.stats.replies} 次主动引用 · ${member.stats.receivedReplies} 次被回复` };
}

export function useNetworkBubble() {
  const id = useId();
  const [data, setData] = useState<BubbleData | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keep = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const close = useCallback(() => { keep(); setData(null); }, [keep]);
  const hide = useCallback(() => { keep(); timer.current = setTimeout(close, 140); }, [close, keep]);
  const show = useCallback((content: BubbleContent, target: Element) => {
    keep();
    window.dispatchEvent(new CustomEvent(bubbleShowEvent, { detail: id }));
    setData({ ...content, anchor: target.getBoundingClientRect() });
  }, [id, keep]);
  useEffect(() => {
    const dismissOther = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) close();
    };
    window.addEventListener(bubbleShowEvent, dismissOther);
    return () => window.removeEventListener(bubbleShowEvent, dismissOther);
  }, [id, close]);
  useEffect(() => keep, [keep]);
  return { id, data, show, hide, keep, close };
}

export function NetworkBubble({ id, data, keep, hide, close }: ReturnType<typeof useNetworkBubble>) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: 12, top: 12, arrow: 24, above: false });
  useLayoutEffect(() => {
    if (!data || !ref.current) return;
    const { width, height } = ref.current.getBoundingClientRect();
    const center = data.anchor.left + data.anchor.width / 2;
    const left = Math.max(12, Math.min(center - width / 2, window.innerWidth - width - 12));
    const above = data.anchor.top >= height + 24;
    const top = Math.max(12, Math.min(above ? data.anchor.top - height - 12 : data.anchor.bottom + 12,
      window.innerHeight - height - 12));
    setPosition({ left, top, arrow: Math.max(24, Math.min(center - left, width - 24)), above });
  }, [data]);
  useEffect(() => {
    if (!data) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
    };
    const scroll = (event: Event) => {
      if (!(event.target instanceof Node) || !ref.current?.contains(event.target)) close();
    };
    document.addEventListener('keydown', keydown, true);
    document.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('keydown', keydown, true);
      document.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', close);
    };
  }, [data, close]);
  if (!data) return null;
  return createPortal(
    <div ref={ref} id={id} role="tooltip" className="network-label-bubble" data-above={position.above}
      style={{ left: position.left, top: position.top, '--bubble-arrow': `${position.arrow}px` } as React.CSSProperties}
      onMouseEnter={keep} onMouseLeave={hide}>
      <div className="network-bubble-heading"><span><Sparkles size={15} /></span>
        <div><strong>{data.name}</strong><small>群聊里的隐藏角色</small></div></div>
      <div className="network-bubble-body">
        {data.labels.slice(0, 2).map(label => <div className="network-bubble-item" key={label.id}>
          <span className="network-fun-tag network-shiny-tag"><span aria-hidden="true">{label.icon}</span>{label.title}</span>
          <p>{label.description.replaceAll('你俩', '这两位').replaceAll('你', 'TA')}</p>
          <small>{label.evidence}</small>
        </div>)}
        {!data.labels.length && <div className="network-bubble-empty"><strong>今日接话记录</strong>
          <p>{data.stats || '本次互动还没有命中趣味标签。'}</p></div>}
      </div>
    </div>, document.body,
  );
}

export function NetworkAvatarBadge({ member, labels, size = 'medium' }: {
  member: GroupMember; labels: NetworkLabel[]; size?: 'small' | 'medium' | 'large';
}) {
  const label = labels[0];
  if (!label) return <Avatar member={member} size={size} />;
  return <span className="network-tagged-avatar">
    <Avatar member={member} size={size} />
    <span className="network-avatar-badge network-fun-tag network-shiny-tag">
      <span aria-hidden="true">{label.icon}</span>{label.title}
    </span>
  </span>;
}

export function NetworkMemberAvatar({ member, labels, onClick }: {
  member: GroupMember; labels: NetworkLabel[]; onClick: () => void;
}) {
  const bubble = useNetworkBubble();
  return <>
    <button type="button" className="network-avatar-trigger" aria-label={`查看${member.name}的画像与互动标签`}
      aria-describedby={bubble.data ? bubble.id : undefined}
      onMouseEnter={event => bubble.show(memberBubble(member, labels), event.currentTarget)} onMouseLeave={bubble.hide}
      onFocus={event => bubble.show(memberBubble(member, labels), event.currentTarget)} onBlur={bubble.hide}
      onClick={() => { bubble.close(); onClick(); }}>
      <NetworkAvatarBadge member={member} labels={labels} size="large" />
    </button>
    <NetworkBubble {...bubble} />
  </>;
}
