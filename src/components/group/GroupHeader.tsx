import corgi from '@/assets/group/corgi.webp';
import {
  BookOpen,
  LayoutDashboard,
  Settings2,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import './HeaderCorgi.css';
import { AuthorWatermark } from './AuthorWatermark';

const NAV = [
  { id: 'daily', title: '群聊总览', icon: LayoutDashboard },
  { id: 'report', title: 'AI 群报', icon: BookOpen },
  { id: 'members', title: '成员画像', icon: Users },
  { id: 'rankings', title: '群英榜', icon: Trophy },
];

export function GroupHeader({
  view,
  onNavigate,
  children,
}: {
  view: string;
  onNavigate: (view: string) => void;
  children: ReactNode;
}) {
  const tabsRef = useRef<HTMLElement>(null);
  const corgiRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let pointer = { x: 0, y: 0 };
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0;
      corgiRef.current?.removeAttribute('style');
    };
    const turn = () => {
      frame = 0;
      const corgi = corgiRef.current;
      const box = corgi?.parentElement?.getBoundingClientRect();
      if (!corgi || !box || motion.matches) return;
      const dx = pointer.x - box.x - box.width / 2;
      const dy = pointer.y - box.y - box.height / 2;
      const distance = Math.max(Math.hypot(dx, dy), 90);
      const x = dx / distance, y = dy / distance;
      corgi.style.setProperty('--corgi-yaw', `${x * 18}deg`);
      corgi.style.setProperty('--corgi-pitch', `${-y * 10}deg`);
      corgi.style.setProperty('--corgi-roll', `${x * 4}deg`);
      corgi.style.setProperty('--corgi-x', `${x * 2}px`);
      corgi.style.setProperty('--corgi-y', `${y * 1.2}px`);
    };
    const follow = (event: PointerEvent) => {
      if (motion.matches || event.pointerType === 'touch') return;
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(turn);
    };
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) reset(); };
    window.addEventListener('pointermove', follow, { passive: true });
    window.addEventListener('pointerout', leave, { passive: true });
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', reset);
    motion.addEventListener('change', reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('pointerout', leave);
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', reset);
      motion.removeEventListener('change', reset);
    };
  }, []);
  const [greeting, setGreeting] = useState(false);
  const [greetingSequence, setGreetingSequence] = useState(0);
  const greetingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (greetingTimer.current) clearTimeout(greetingTimer.current);
    },
    [],
  );
  const greet = () => {
    if (greetingTimer.current) clearTimeout(greetingTimer.current);
    setGreeting(true);
    setGreetingSequence(previous => previous + 1);
    greetingTimer.current = setTimeout(() => setGreeting(false), 900);
  };
  const [indicator, setIndicator] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    visible: false,
  });
  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return;
    const measure = () => {
      const active = tabs.querySelector<HTMLButtonElement>(
        '[aria-current="page"]',
      );
      if (!active) {
        setIndicator(previous => ({ ...previous, visible: false }));
        return;
      }
      setIndicator({
        left: active.offsetLeft,
        top: active.offsetTop,
        width: active.offsetWidth,
        height: active.offsetHeight,
        visible: true,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(tabs);
    return () => observer.disconnect();
  }, [view]);
  return (
    <header className="g-topbar top-navigation">
      <div className="top-navigation-inner">
        <button
          type="button"
          className="g-brand"
          onClick={() => {
            greet();
            onNavigate('daily');
          }}
        >
          <span
            key={greetingSequence}
            className="header-brand-mark"
            data-greeting={greeting}
          >
            <span className="header-corgi-turn" ref={corgiRef}>
              <img src={corgi} alt="玩手机的柯基 Logo" />
            </span>
            <Sparkles
              className="header-logo-sparkle"
              size={13}
              aria-hidden="true"
            />
            <span className="header-logo-bubble" aria-hidden="true">
              汪！
            </span>
          </span>
          <span className="header-brand-copy">
            <strong>
              Lee大本事群聊助手<small>beta</small>
            </strong>
            <span>本事不大，理群一把好手</span>
            <AuthorWatermark />
          </span>
        </button>
        <nav ref={tabsRef} className="primary-tabs" aria-label="主要导航">
          <span
            className="primary-tab-indicator"
            aria-hidden="true"
            style={{
              left: indicator.left,
              top: indicator.top,
              width: indicator.width,
              height: indicator.height,
              opacity: indicator.visible ? 1 : 0,
            }}
          />
          {NAV.map(n => {
            const active =
              view === n.id ||
              (n.id === 'daily' && ['statistics', 'network'].includes(view));
            return (
              <button
                type="button"
                key={n.id}
                data-view={n.id}
                aria-current={active ? 'page' : undefined}
                className={active ? 'active' : ''}
                onClick={() => onNavigate(n.id)}
              >
                <n.icon size={17} />
                <span>{n.title}</span>
              </button>
            );
          })}
        </nav>
        <div className="topbar-actions">
          {children}
          <button
            type="button"
            className={`g-secondary-button topbar-settings ${view === 'settings' ? 'active' : ''}`}
            aria-label="设置"
            title="设置"
            data-view="settings"
            onClick={() => onNavigate('settings')}
          >
            <Settings2 size={16} />
            设置
          </button>
        </div>
      </div>
    </header>
  );
}
