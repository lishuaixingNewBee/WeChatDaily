import { useReactionSound, type ReactionKind } from '@/hooks/useReactionSound';
import { ThumbsDown, ThumbsUp, Volume2, VolumeX } from 'lucide-react';
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { MemberReactionEffect, REACTION_DURATION } from './MemberReactionEffect';
import './MemberReactions.css';

export function MemberReactions({ name, avatarRef }: {
  name: string;
  avatarRef: RefObject<HTMLSpanElement | null>;
}) {
  const [reaction, setReaction] = useState<{ kind: ReactionKind; sequence: number } | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const sequence = useRef(0);
  const shake = useRef<Animation | null>(null);
  const { muted, toggleMuted, play, stop } = useReactionSound();
  const finish = useCallback(() => {
    setReaction(null);
    shake.current?.cancel();
    shake.current = null;
    stop();
  }, [stop]);
  useEffect(() => () => { shake.current?.cancel(); stop(); }, [stop]);
  const react = (kind: ReactionKind) => {
    finish();
    play(kind);
    setReaction({ kind, sequence: ++sequence.current });
    setAnnouncement(kind === 'like' ? `${name}，夯爆了！` : `已向${name}的头像投出臭鸡蛋。`);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frames = kind === 'like'
        ? [{ transform: 'scale(1)' }, { transform: 'scale(1.17) rotate(-6deg)' }, { transform: 'scale(1)' }]
        : Array.from({ length: 19 }, (_, i) => ({
            transform: i === 0 || i === 18 ? 'translateX(0) rotate(0)' : `translateX(${i % 2 ? -6 : 6}px) rotate(${i % 2 ? -18 : 18}deg)`,
          }));
      shake.current = avatarRef.current?.animate(frames, { duration: kind === 'like' ? 650 : REACTION_DURATION, easing: 'ease-in-out' }) || null;
    }
  };
  return (
    <>
      <aside className="member-reaction-actions" aria-label="小档案互动">
        <button type="button" className="member-reaction-like" aria-label={`点赞：${name}`} title="点赞，夯爆了！" onClick={() => react('like')}>
          <ThumbsUp size={18} aria-hidden="true" />
        </button>
        <button type="button" className="member-reaction-egg" aria-label={`倒赞：${name}`} title="倒赞，投出臭鸡蛋" onClick={() => react('egg')}>
          <ThumbsDown size={18} aria-hidden="true" />
        </button>
        <button type="button" className="member-reaction-sound" aria-label={muted ? '开启互动音效' : '关闭互动音效'} aria-pressed={!muted} title={muted ? '开启音效' : '关闭音效'} onClick={toggleMuted}>
          {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}<span>{muted ? '已静音' : '音效开'}</span>
        </button>
        <span className="sr-only" role="status">{announcement}</span>
      </aside>
      {reaction && <MemberReactionEffect key={reaction.sequence} kind={reaction.kind} name={name} avatarRef={avatarRef} onComplete={finish} />}
    </>
  );
}
