import { useEffect, useRef, useState } from 'react';
import './MemberCelebration.css';

const COLORS = ['#f3b84f', '#aa8bf0', '#5cc9be', '#f393b7', '#74b7f0'];
const DURATION = 2400;

/** 成员档案打开时从两侧撒出一次礼花，不影响阅读和点击。 */
export function MemberCelebration() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const context = canvas?.getContext('2d');
    if (!canvas || !context || motion.matches || document.hidden) {
      setVisible(false);
      return;
    }

    const { width, height } = canvas.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.scale(scale, scale);
    const spread = Math.min(width / 520, 1);
    const particles = Array.from({ length: width < 420 ? 48 : 72 }, (_, i) => {
      const direction = i % 2 === 0 ? 1 : -1;
      return {
        x: direction === 1 ? width * 0.08 : width * 0.92,
        y: height * 0.48,
        vx: direction * (80 + Math.random() * 190) * spread,
        vy: -220 - Math.random() * 170,
        size: 4 + Math.random() * 4,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 12,
        delay: Math.random() * 0.16,
        color: COLORS[i % COLORS.length],
        round: i % 6 === 0,
      };
    });

    let frame = 0;
    let stopped = false;
    const started = performance.now();
    const finish = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      setVisible(false);
    };
    function draw(now: number) {
      if (stopped || !context) return;
      const elapsed = now - started;
      if (elapsed >= DURATION) {
        finish();
        return;
      }
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        const t = elapsed / 1000 - particle.delay;
        if (t < 0) continue;
        const x = particle.x + particle.vx * t;
        const y = particle.y + particle.vy * t + 220 * t * t;
        context.save();
        context.globalAlpha = Math.min(1, t * 18) * Math.max(0, 1 - t / 2.3);
        context.fillStyle = particle.color;
        context.translate(x, y);
        context.rotate(particle.angle + particle.spin * t);
        if (particle.round) {
          context.beginPath();
          context.arc(0, 0, particle.size / 2, 0, Math.PI * 2);
          context.fill();
        } else {
          const flip = Math.max(
            0.2,
            Math.abs(Math.cos(t * 8 + particle.angle)),
          );
          context.fillRect(
            -particle.size / 2,
            -particle.size / 2,
            particle.size,
            particle.size * flip,
          );
        }
        context.restore();
      }
      frame = requestAnimationFrame(draw);
    }
    const onMotion = () => {
      if (motion.matches) finish();
    };
    const onVisibility = () => {
      if (document.hidden) finish();
    };
    motion.addEventListener('change', onMotion);
    document.addEventListener('visibilitychange', onVisibility);
    frame = requestAnimationFrame(draw);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  if (!visible) return null;
  return (
    <div className="member-celebration" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
