import { useReactionSound, type ReactionKind } from '@/hooks/useReactionSound';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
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
  const eggStreak = useRef({ count: 0, time: 0 });
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  const { play, stop } = useReactionSound();
  const finish = useCallback(() => {
    setReaction(null);
    shake.current?.cancel();
    shake.current = null;
    stop();
  }, [stop]);
  useEffect(() => () => { shake.current?.cancel(); stop(); }, [stop]);
  useEffect(() => () => {
    if (!speech.current) return;
    speech.current = null;
    window.speechSynthesis.cancel();
  }, []);

  function speakReminder(text: string) {
    const synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function' || speech.current) return false;
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = .9;
      const localVoice = synth.getVoices().find(voice => voice.localService && /^zh[-_]CN$/i.test(voice.lang));
      if (localVoice) utterance.voice = localVoice;
      utterance.onend = () => { if (speech.current === utterance) speech.current = null; };
      utterance.onerror = () => {
        if (speech.current !== utterance) return;
        speech.current = null;
        setAnnouncement(text);
      };
      speech.current = utterance;
      synth.speak(utterance);
      return true;
    } catch {
      speech.current = null;
      return false;
    }
  }

  const react = (kind: ReactionKind) => {
    finish();
    const time = performance.now();
    const last = eggStreak.current;
    const count = kind === 'like' ? 0 : time - last.time <= REACTION_DURATION ? last.count + 1 : 1;
    eggStreak.current = { count, time };
    if (count === 2) {
      const reminder = `别生气，不要因为${name}生气`;
      setAnnouncement(speakReminder(reminder) ? '' : reminder);
    } else if (count < 2) {
      setAnnouncement(kind === 'like' ? `${name}，夯爆了！` : `已向${name}的头像投出臭鸡蛋。`);
    }
    if (!speech.current) play(kind);
    setReaction({ kind, sequence: ++sequence.current });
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
        <span className="sr-only" role="status">{announcement}</span>
      </aside>
      {reaction && <MemberReactionEffect key={reaction.sequence} kind={reaction.kind} name={name} avatarRef={avatarRef} onComplete={finish} />}
    </>
  );
}
