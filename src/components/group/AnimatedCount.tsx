import { useEffect, useState } from 'react';
import { number } from './shared';
import './AnimatedCount.css';

export function AnimatedCount({
  value,
  animate,
}: { value: number; animate: boolean }) {
  const [display, setDisplay] = useState(animate ? 0 : value);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!animate || motion.matches || value === 0) {
      setDisplay(value);
      return;
    }
    setDisplay(0);
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1200);
      setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    const finish = () => {
      if (motion.matches) {
        cancelAnimationFrame(frame);
        setDisplay(value);
      }
    };
    frame = requestAnimationFrame(tick);
    motion.addEventListener('change', finish);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', finish);
    };
  }, [animate, value]);
  return (
    <span className="animated-count" data-count-target={value}>
      <span className="sr-only">{number(value)}</span>
      <span className="animated-count-display" aria-hidden="true">{number(display)}</span>
      <span className="animated-count-reserve" aria-hidden="true">{number(value)}</span>
    </span>
  );
}
