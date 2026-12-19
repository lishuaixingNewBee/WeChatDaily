import { useEffect, useMemo, useState } from 'react';
import './ReportEntrance.css';

export function GroupNameTyping({
  name,
  animate = true,
}: { name: string; animate?: boolean }) {
  const letters = useMemo(() => Array.from(name), [name]);
  const [count, setCount] = useState(animate ? 0 : letters.length);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!animate || motion.matches) {
      setCount(letters.length);
      return;
    }
    setCount(0);
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 1500);
      setCount(Math.floor(progress * letters.length));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    const finish = () => {
      if (motion.matches) {
        cancelAnimationFrame(frame);
        setCount(letters.length);
      }
    };
    frame = requestAnimationFrame(tick);
    motion.addEventListener('change', finish);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', finish);
    };
  }, [animate, letters]);

  return (
    <h1 className="archive-group-name group-name-typing" aria-label={name} title={name}>
      <span aria-hidden="true">
        <span className={count === 0 ? 'group-name-letter is-caret' : ''} />
        {letters.map((letter, index) => (
          <span
            key={index}
            className={`group-name-letter${index >= count ? ' is-pending' : ''}${index === count - 1 && count < letters.length ? ' is-caret' : ''}`}
          >
            {letter}
          </span>
        ))}
      </span>
    </h1>
  );
}
