import type { ReactionKind } from '@/hooks/useReactionSound';
import { type RefObject, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export const REACTION_DURATION = 2800;
const COLORS = ['#ffd166', '#b49bff', '#78dcd0', '#ff90b4', '#80c8ff'];

export function MemberReactionEffect({ kind, name, avatarRef, onComplete }: {
  kind: ReactionKind;
  name: string;
  avatarRef: RefObject<HTMLSpanElement | null>;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const width = window.innerWidth;
    const height = window.innerHeight;
    const target = avatarRef.current?.getBoundingClientRect();
    const tx = target ? target.left + target.width / 2 : width / 2;
    const ty = target ? target.top + target.height / 2 : height / 3;
    let frame = 0;
    let stopped = false;
    const finish = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      onComplete();
    };
    const timer = setTimeout(finish, REACTION_DURATION);
    const stopWhenHidden = () => { if (document.hidden) finish(); };
    const stopWhenReduced = () => { if (motion.matches) finish(); };
    document.addEventListener('visibilitychange', stopWhenHidden);
    window.addEventListener('resize', finish);
    motion.addEventListener('change', stopWhenReduced);
    if (canvas && ctx && !motion.matches && !document.hidden) {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.scale(scale, scale);
      const confetti = Array.from({ length: width < 500 ? 65 : 115 }, (_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 170 + Math.random() * Math.min(width * 0.6, 700);
        return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 170,
          size: 4 + Math.random() * 7, spin: Math.random() * 10 - 5,
          color: COLORS[i % COLORS.length], delay: Math.random() * 0.18 };
      });
      const eggs = Array.from({ length: width < 500 ? 28 : 40 }, (_, i) => {
        const side = i % 3;
        const x = side === 0 ? -30 : side === 1 ? width + 30 : width * (0.1 + Math.random() * 0.8);
        const y = side === 2 ? height + 30 : height * (0.35 + Math.random() * 0.65);
        return { x, y, ex: tx + (Math.random() - 0.5) * 32, ey: ty + (Math.random() - 0.5) * 30,
          cx: (x + tx) / 2, cy: Math.min(y, ty) - 100 - Math.random() * 180,
          delay: i * 0.035, flight: 0.42 + Math.random() * 0.23,
          angle: Math.random() * Math.PI, size: 12 + Math.random() * 7 };
      });
      const started = performance.now();
      const draw = (now: number) => {
        if (stopped) return;
        const elapsed = (now - started) / 1000;
        if (elapsed >= REACTION_DURATION / 1000) { finish(); return; }
        ctx.clearRect(0, 0, width, height);
        if (kind === 'like') {
          for (const particle of confetti) {
            const t = elapsed - particle.delay;
            if (t < 0) continue;
            ctx.save();
            ctx.globalAlpha = Math.min(1, t * 12) * Math.max(0, 1 - t / 2.7);
            ctx.fillStyle = particle.color;
            ctx.translate(width / 2 + particle.vx * t, height * 0.43 + particle.vy * t + 165 * t * t);
            ctx.rotate(particle.spin * t);
            ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.55);
            ctx.restore();
          }
        } else {
          for (const egg of eggs) {
            const t = elapsed - egg.delay;
            if (t < 0) continue;
            const p = Math.min(1, t / egg.flight);
            ctx.save();
            if (p < 1) {
              const x = (1 - p) ** 2 * egg.x + 2 * (1 - p) * p * egg.cx + p ** 2 * egg.ex;
              const y = (1 - p) ** 2 * egg.y + 2 * (1 - p) * p * egg.cy + p ** 2 * egg.ey;
              ctx.translate(x, y);
              ctx.rotate(egg.angle + p * 7);
              ctx.fillStyle = '#fff8df';
              ctx.strokeStyle = '#bdae8b';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.ellipse(0, 0, egg.size * 0.72, egg.size, 0, 0, Math.PI * 2);
              ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#b2bd53';
              ctx.beginPath(); ctx.ellipse(0, 3, egg.size * 0.38, egg.size * 0.42, 0, 0, Math.PI * 2); ctx.fill();
            } else {
              const age = t - egg.flight;
              ctx.globalAlpha = Math.max(0, 0.8 - age * 0.6);
              ctx.translate(egg.ex, egg.ey);
              ctx.rotate(egg.angle);
              ctx.fillStyle = '#e8ebae';
              ctx.beginPath(); ctx.ellipse(0, 0, egg.size, egg.size * 0.58, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#a0ac43';
              ctx.beginPath(); ctx.ellipse(0, 0, egg.size * 0.55, egg.size * 0.35, 0, 0, Math.PI * 2); ctx.fill();
              for (let i = 0; i < 5; i++) {
                const angle = i * Math.PI * 0.4;
                ctx.beginPath(); ctx.arc(Math.cos(angle) * egg.size * 1.3, Math.sin(angle) * egg.size, 2.5, 0, Math.PI * 2); ctx.fill();
              }
              ctx.strokeStyle = '#8c9b4c'; ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.moveTo(-5, -15 - age * 10); ctx.quadraticCurveTo(5, -23 - age * 10, -2, -30 - age * 10); ctx.stroke();
            }
            ctx.restore();
          }
        }
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    }
    return () => {
      stopped = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', stopWhenHidden);
      window.removeEventListener('resize', finish);
      motion.removeEventListener('change', stopWhenReduced);
    };
  }, [kind, avatarRef, onComplete]);
  return createPortal(
    <div className="member-reaction-stage" data-reaction={kind} aria-hidden="true">
      <canvas ref={canvasRef} />
      {kind === 'like' ? (
        <div className="member-reaction-hype">
          <span className="reaction-hype-star star-left">✦</span>
          <span className="reaction-hype-star star-right">✦</span>
          <small>{name}，这波</small>
          <strong>夯爆了！</strong>
          <span>全场掌声送给你</span>
        </div>
      ) : <div className="member-reaction-egg-caption">臭鸡蛋暴击 · 接住这波吐槽！</div>}
    </div>, document.body,
  );
}
