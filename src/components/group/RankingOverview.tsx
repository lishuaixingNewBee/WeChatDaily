import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { ArrowRight, ArrowUpRight, Trophy } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import { Avatar, number } from './shared';
import './RankingDeck.css';
import { AuthorWatermark } from './AuthorWatermark';

type Ranking = GroupReport['rankings'][number];
export type OverviewBoard = Omit<Ranking, 'entries'> & {
  entries: (Ranking['entries'][number] & { member: GroupMember })[];
};

export function RankingOverview({
  boards,
  badges,
  onMember,
  onDetail,
  searching,
}: {
  boards: OverviewBoard[];
  badges: Record<string, string>;
  onMember: (member: GroupMember) => void;
  onDetail: (id: string) => void;
  searching: boolean;
}) {
  const grid = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = grid.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!root || motion.matches) return;
    const cards = [...root.querySelectorAll<HTMLElement>('.ranking-deck-card')];
    const animations: Animation[] = [];
    let width = root.clientWidth;
    const cancel = () => {
      animations.forEach(animation => animation.cancel());
      cards.forEach(card => card.style.removeProperty('z-index'));
    };
    cards.forEach((card, index) => {
      const x = width / 2 - card.offsetLeft - card.offsetWidth / 2;
      const y = Math.min(125, root.clientHeight / 2) - card.offsetTop - card.offsetHeight / 2;
      const tilt = (index - (cards.length - 1) / 2) * 2.5;
      const direction = index % 2 ? 1 : -1;
      const stack = `translate(${x}px, ${y}px) scale(.76)`;
      const timing = { duration: 1080, delay: index * 60, fill: 'both' as const };
      card.style.zIndex = String(cards.length - index);
      const deal = card.animate([
        { offset: 0, opacity: 0, transform: `${stack} rotate(${tilt}deg)` },
        { offset: .12, opacity: 1, transform: `${stack} rotate(${tilt}deg)` },
        { offset: .27, opacity: 1, transform: `translate(${x + direction * 32}px, ${y - 10}px) scale(.76) rotate(${tilt + direction * 9}deg)` },
        { offset: .43, opacity: 1, transform: `${stack} rotate(${-tilt / 2}deg)`, easing: 'cubic-bezier(.2,.8,.2,1)' },
        { offset: .9, opacity: 1, transform: 'translate(0, -5px) scale(1.015) rotate(0deg)' },
        { offset: 1, opacity: 1, transform: 'none' },
      ], timing);
      const back = card.querySelector('.ranking-card-back')?.animate([
        { offset: 0, opacity: 1 },
        { offset: .43, opacity: 1 },
        { offset: .72, opacity: 0 },
        { offset: 1, opacity: 0 },
      ], timing);
      animations.push(deal);
      if (back) animations.push(back);
      void deal.finished.then(() => {
        deal.cancel();
        back?.cancel();
        card.style.removeProperty('z-index');
      }).catch(() => {});
    });
    const resize = new ResizeObserver(() => {
      // 首次解除引导的滚动锁只改变一个滚动条的宽度，无需中断发牌。
      if (Math.abs(root.clientWidth - width) > 24) {
        width = root.clientWidth;
        cancel();
      }
    });
    resize.observe(root);
    const reduce = () => { if (motion.matches) cancel(); };
    motion.addEventListener('change', reduce);
    return () => {
      resize.disconnect();
      motion.removeEventListener('change', reduce);
      cancel();
    };
  }, []);

  return (
    <div ref={grid} className="rankings-board-grid ranking-deck-grid">
      {boards.map((board, index) => (
        <div className="ranking-deck-card" key={board.id} data-deck-index={index}>
          <article className="g-panel compact-board deck-board" data-board-card={board.id} data-tone={index % 6}>
            <header className="deck-board-heading">
              <span className="deck-board-badge" aria-hidden="true">{badges[board.id] || '🏅'}</span>
              <h2>
                <button type="button" title={board.description} aria-label={`展开${board.title}`} onClick={() => onDetail(board.id)}>
                  {board.title}<ArrowUpRight size={13} />
                </button>
              </h2>
              <span className="deck-board-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            </header>
            <ol className="compact-ranking-list deck-ranking-list">
              {board.entries.slice(0, 6).map(entry => (
                <li key={entry.memberId}>
                  <button
                    type="button"
                    className="deck-ranking-person rank-member-motion"
                    data-rank={entry.rank}
                    title={entry.member.name}
                    aria-label={`查看${entry.member.name}的群友档案，排名${entry.rank}，${number(entry.value, board.id === 'long' ? 1 : 0)}${board.unit}`}
                    onClick={() => onMember(entry.member)}
                  >
                    <span className={`compact-rank rank-${entry.rank}`}>{entry.rank}</span>
                    <Avatar member={entry.member} size="small" />
                    <span className="deck-member-name">{entry.member.name}</span>
                    <strong>{number(entry.value, board.id === 'long' ? 1 : 0)}<small>{board.unit}</small></strong>
                  </button>
                </li>
              ))}
            </ol>
            {!board.entries.length && (
              <div className="compact-board-empty"><Trophy size={17} />{searching ? '没有匹配的群友' : '暂无符合口径的记录'}</div>
            )}
            <footer className="deck-board-footer">
              <AuthorWatermark />
              <button type="button" className="compact-board-more deck-board-more" onClick={() => onDetail(board.id)}>
                <span>{board.entries.length} 位上榜</span>
                <span>完整榜单<ArrowRight size={12} /></span>
              </button>
            </footer>
          </article>
          <span className="ranking-card-back" aria-hidden="true">
            <span className="ranking-card-back-mark"><Trophy size={30} /><strong>群英榜</strong><small>群里的本事，都在这儿</small></span>
            <AuthorWatermark />
          </span>
        </div>
      ))}
    </div>
  );
}
