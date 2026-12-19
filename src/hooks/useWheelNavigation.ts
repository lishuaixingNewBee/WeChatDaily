import { hashForView, viewFromHash } from '@/lib/group/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

const ORDER = ['daily', 'report', 'members', 'rankings', 'settings'];
const position = (view: string) =>
  ORDER.indexOf(['network', 'statistics'].includes(view) ? 'daily' : view);

export function useWheelNavigation() {
  const [view, setView] = useState(() =>
    typeof window === 'undefined'
      ? 'daily'
      : viewFromHash(window.location.hash),
  );
  const [navigationView, setNavigationView] = useState(view);
  const [turn, setTurn] = useState({
    stage: 'idle',
    direction: 'clockwise',
    sequence: 0,
  });
  const current = useRef(view);
  const requested = useRef(view);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clear = useCallback(() => {
    for (const timer of timers.current) clearTimeout(timer);
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const changeView = useCallback(
    (target: string, updateHash = true) => {
      const next = viewFromHash(hashForView(target));
      if (updateHash && window.location.hash !== hashForView(next))
        window.location.hash = hashForView(next);
      if (next === requested.current) return;
      clear();
      requested.current = next;
      setNavigationView(next);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        current.current = next;
        setView(next);
        setTurn(previous => ({ ...previous, stage: 'idle' }));
        return;
      }
      const direction =
        position(next) >= position(current.current)
          ? 'clockwise'
          : 'counterclockwise';
      setTurn(previous => ({
        stage: 'out',
        direction,
        sequence: previous.sequence + 1,
      }));
      timers.current.push(
        setTimeout(() => {
          current.current = next;
          setView(next);
          setTurn(previous => ({ ...previous, stage: 'in' }));
        }, 140),
      );
      timers.current.push(
        setTimeout(() => {
          setTurn(previous => ({ ...previous, stage: 'idle' }));
        }, 540),
      );
    },
    [clear],
  );

  useEffect(() => {
    if (!window.location.hash)
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}#/daily`,
      );
    const sync = () => changeView(viewFromHash(window.location.hash), false);
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [changeView]);

  return { view, navigationView, changeView, turn };
}
