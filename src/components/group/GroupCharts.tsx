import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { buildNetworkInsights, interactionPairKey } from '@/lib/group/networkInsights';
import {
  Activity,
  ArrowUpRight,
  CircleHelp,
  MessageCircle,
  Network,
  Pause,
  Play,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OverviewMetrics } from './OverviewMetrics';
import { InteractionNetwork } from './InteractionNetwork';
import { NetworkInsights } from './NetworkInsights';
import { NetworkBubble, useNetworkBubble } from './NetworkBubble';
import { cleanEdges, connectionEdges, type ConnectionMode } from '@/lib/group/groupPlay';
import { ConnectionTabs, MemberConnections } from './MemberConnections';
import { Avatar, SectionTitle, number } from './shared';
import { AuthorWatermark } from './AuthorWatermark';

const COLORS = [
  '#e88858',
  '#83ad98',
  '#b1a0d0',
  '#e7bd77',
  '#b9cec4',
  '#dbb7ae',
  '#a9bdcf',
  '#dddbd4',
];
export function ActivityCharts({ report }: { report: GroupReport }) {
  const [unit, setUnit] = useState(
    report.period.start &&
      report.period.end &&
      report.period.start !== report.period.end
      ? 'day'
      : 'hour',
  );
  const trend =
    unit === 'hour'
      ? report.activity.hourly.map(h => ({
          label: `${String(h.hour).padStart(2, '0')}:00`,
          count: h.messages,
        }))
      : report.activity.daily.map(d => ({
          label: d.date.slice(5).replace('-', '/'),
          count: d.messages,
        }));
  return (
    <div className="statistics-columns">
      <section className="g-panel statistics-chart">
        <div className="g-chart-top">
          <div>
            <h2>群聊热度趋势</h2>
            <span>看看热闹发生在什么时候</span>
          </div>
          <div className="g-tabs small">
            <button
              type="button"
              className={unit === 'hour' ? 'active' : ''}
              onClick={() => setUnit('hour')}
            >
              按小时
            </button>
            <button
              type="button"
              className={unit === 'day' ? 'active' : ''}
              onClick={() => setUnit('day')}
            >
              按天
            </button>
          </div>
        </div>
        <div className="group-bar-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={trend}
              margin={{ top: 20, right: 5, bottom: 10, left: -15 }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 5"
                stroke="#eeeae5"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#a6a398', fontSize: 10 }}
                minTickGap={20}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#aaa497', fontSize: 10 }}
              />
              <Tooltip
                cursor={{ fill: '#fbf6f0' }}
                formatter={(v: number) => [`${number(v)} 条`, '消息']}
                contentStyle={{
                  border: '1px solid #eee7df',
                  borderRadius: 12,
                  fontSize: 12,
                }}
              />
              <Bar
                dataKey="count"
                radius={[5, 5, 0, 0]}
                fill="#efb48e"
                maxBarSize={39}
              >
                {trend.map((p, i) => (
                  <Cell
                    key={p.label}
                    fill={
                      p.count === Math.max(...trend.map(p => p.count))
                        ? '#e88657'
                        : '#efbf9e'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-caption">
          <Activity size={13} />以 Asia/Shanghai
          时区统计，未提供时间的记录不计入时段分布。
        </div>
      </section>
      <section className="g-panel types-chart">
        <div className="g-chart-top">
          <div>
            <h2>消息类型</h2>
            <span>每一种表达，都算数</span>
          </div>
        </div>
        <div className="group-donut">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={report.activity.messageTypes}
                dataKey="count"
                nameKey="label"
                innerRadius={48}
                outerRadius={68}
                paddingAngle={2}
                stroke="#fff"
                strokeWidth={4}
              >
                {report.activity.messageTypes.map((t, i) => (
                  <Cell key={t.type} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: number) => `${v} 条`}
                contentStyle={{
                  border: '1px solid #eee7df',
                  borderRadius: 12,
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="group-donut-center">
            <strong>{number(report.stats.totalMessages)}</strong>
            <span>非系统消息</span>
          </div>
        </div>
        <div className="types-legend">
          {report.activity.messageTypes.map((t, i) => (
            <div key={t.type}>
              <span>
                <i style={{ background: COLORS[i % COLORS.length] }} />
                {t.label}
              </span>
              <strong>
                {t.count}
                <small>
                  {report.stats.totalMessages
                    ? number((t.count / report.stats.totalMessages) * 100, 1)
                    : 0}
                  %
                </small>
              </strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
export function StatisticsView({ report }: { report: GroupReport }) {
  return (
    <>
      <OverviewMetrics report={report} />
      <ActivityCharts report={report} />
      <SectionTitle title="数据口径，一目了然" />
      <div className="stat-methods-grid">
        {[
          [
            '原始记录',
            `${report.stats.rawMessages} 条`,
            '导入文件中的全部记录',
          ],
          [
            '系统记录',
            `${report.stats.systemMessages} 条`,
            '撤回、通知等系统消息，不计入总聊天消息',
          ],
          [
            '未归属成员',
            `${report.stats.unassignedMessages} 条`,
            '拍一拍等群事件不计入个人发言',
          ],
          [
            '文字字符',
            `${number(report.stats.textCharacters)} 字`,
            '仅计文本和引用回复的正文字符',
          ],
          [
            '活跃天数',
            report.stats.activeDays === null
              ? '未知'
              : `${report.stats.activeDays} 天`,
            '有非系统消息且有有效日期的天数',
          ],
          [
            '最长间隔',
            report.stats.longestSilenceMinutes === null
              ? '未知'
              : `${report.stats.longestSilenceMinutes} 分钟`,
            '本时段相邻非系统消息的最长间隔',
          ],
        ].map(([title, value, description]) => (
          <article key={title}>
            <span>{title}</span>
            <strong>{value}</strong>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </>
  );
}

export function NetworkView({
  report,
  onMember,
  onEvidence,
}: { report: GroupReport; onMember: (m: GroupMember) => void; onEvidence: (ids: string[]) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState<ConnectionMode>('outgoing');
  const allEdges = useMemo(() => cleanEdges(report), [report]);
  const displayEdges = useMemo(() => (selected ? connectionEdges(report, selected, direction) : allEdges)
    .sort((a, b) => b.count - a.count), [report, selected, direction, allEdges]);
  const insights = useMemo(() => buildNetworkInsights(report), [report]);
  const bubble = useNetworkBubble();
  const networkRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (selected === null) return;
    const clearOnOutsideClick = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Element && networkRef.current?.contains(target) && target.closest('.network-node, .play-connection-tabs, .play-member-select, .play-connections')) return;
      setSelected(null);
      setHovered(null);
    };
    document.addEventListener('click', clearOnOutsideClick, true);
    return () => document.removeEventListener('click', clearOnOutsideClick, true);
  }, [selected]);
  const graph = useMemo(() => {
    const scores = new Map<string, number>();
    for (const e of allEdges) {
      scores.set(e.source, (scores.get(e.source) || 0) + e.count);
      scores.set(e.target, (scores.get(e.target) || 0) + e.count);
    }
    const top = [...scores].sort((a, b) => b[1] - a[1]).slice(0, 14);
    if (selected && !top.some(([id]) => id === selected)) {
      if (top.length === 14) top.pop();
      top.push([selected, scores.get(selected) || 0]);
    }
    const members = top
      .flatMap(([id, score], i, all) => {
        const member = report.members.find(m => m.id === id);
        const angle = (i / all.length) * Math.PI * 2 - Math.PI / 2;
        return member
          ? [
              {
                member,
                score,
                x: 350 + Math.cos(angle) * 223,
                y: 260 + Math.sin(angle) * 191,
              },
            ]
          : [];
      });
    const nodes = new Map(members.map(n => [n.member.id, n]));
    const edges = displayEdges.filter(
      e => nodes.has(e.source) && nodes.has(e.target),
    );
    return { members, nodes, edges };
  }, [report, allEdges, displayEdges, selected]);
  return (
    <>
      <SectionTitle
        title="互动吃瓜台"
        text="点一个群友，看看接话是单向营业还是双向奔赴"
      />
      <div className="network-layout" ref={networkRef}>
        <section className="g-panel network-canvas">
          <AuthorWatermark />
          <div className="g-chart-top">
            <div>
              <h2>群友互动网络</h2>
              <span>显示互动最多的 {graph.members.length} 位成员</span>
            </div>
            <div className="network-chart-actions">
              <button type="button" className="network-motion-toggle" aria-pressed={paused} onClick={() => setPaused(!paused)}>
                {paused ? <Play size={12} /> : <Pause size={12} />}
                {paused ? '播放动效' : '暂停动效'}
              </button>
              <button type="button" className="g-text-button" onClick={() => { setSelected(null); setHovered(null); }}>显示全部</button>
            </div>
          </div>
          <div className="play-network-controls">
            <ConnectionTabs mode={direction} onMode={setDirection} />
            <select className="play-member-select" aria-label="选择吃瓜群友" value={selected || ''}
              onChange={event => { setSelected(event.target.value || null); setHovered(null); }}>
              <option value="">选择群友 · 显示全部</option>
              {report.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <p className="play-network-hint">{selected ? `正在查看${report.members.find(m => m.id === selected)?.name}的接话关系` : '先点击头像或选择群友，再切换互动方向。'}</p>
          {graph.members.length ? (
            <InteractionNetwork graph={graph} selected={selected} hovered={hovered} paused={paused}
              labels={insights.memberLabels}
              onSelect={setSelected} onHover={setHovered} />
          ) : (
            <div className="g-empty-small">
              <Network size={35} />
              暂无可识别的明确引用回复关系
            </div>
          )}
          <div className="network-caption">
            <span>
              <i />
              连线 = 明确引用回复
            </span>
            <span>
              <i />
              节点大小 = 互动次数
            </span>
            <span>光点沿引用方向流动</span>
          </div>
          <NetworkInsights insights={insights} report={report} active={hovered || selected} />
        </section>
        <section className="g-panel interaction-list">
          <div className="g-chart-top">
            <div>
              <h2>{selected ? `${report.members.find(m => m.id === selected)?.name}的接话圈` : '最活跃的互动'}</h2>
              <span>箭头从回复者指向被回复者</span>
            </div>
          </div>
          {selected ? <MemberConnections report={report} memberId={selected} onEvidence={onEvidence}
            mode={direction} onMode={setDirection} hideTabs /> : displayEdges.slice(0, 12).map((e, index) => {
            const a = report.members.find(m => m.id === e.source)!;
            const b = report.members.find(m => m.id === e.target)!;
            const pairKey = interactionPairKey(e.source, e.target);
            const pairLabel = insights.pairLabels.get(pairKey);
            const firstPair = displayEdges.findIndex(edge => interactionPairKey(edge.source, edge.target) === pairKey) === index;
            return (
              <div className="interaction-entry" key={`${e.source}-${e.target}`}>
              <div className="interaction-row"
                data-highlighted={!!(hovered || selected) && (e.source === (hovered || selected) || e.target === (hovered || selected))}>
                <button type="button" onClick={() => onMember(a)}>
                  <Avatar member={a} size="small" />
                  <span>{a.name}</span>
                </button>
                <span className="interaction-arrow">→</span>
                <button type="button" onClick={() => onMember(b)}>
                  <Avatar member={b} size="small" />
                  <span>{b.name}</span>
                </button>
                <strong>
                  {e.count}
                  <small>次</small>
                </strong>
              </div>
              {pairLabel && firstPair && <details className="network-pair-insight">
                <summary aria-describedby={bubble.data?.key === pairLabel.id ? bubble.id : undefined}
                  onMouseEnter={event => bubble.show({ key: pairLabel.id, name: pairLabel.memberIds.map(id => report.members.find(member => member.id === id)?.name).join(' × '), labels: [pairLabel] }, event.currentTarget)}
                  onMouseLeave={bubble.hide}
                  onFocus={event => bubble.show({ key: pairLabel.id, name: pairLabel.memberIds.map(id => report.members.find(member => member.id === id)?.name).join(' × '), labels: [pairLabel] }, event.currentTarget)}
                  onBlur={bubble.hide} onClick={bubble.close}>
                  <span className="network-fun-tag network-shiny-tag"><span aria-hidden="true">{pairLabel.icon}</span>{pairLabel.title}</span>
                </summary>
                <p>{pairLabel.description}</p>
                <small>{pairLabel.evidence}</small>
              </details>}
              </div>
            );
          })}
          {!selected && !displayEdges.length && (
            <div className="g-empty-small">暂无明确互动记录</div>
          )}
        </section>
      </div>
      <div className="ranking-method">
        <CircleHelp size={18} />
        <div>
          <strong>只画有依据的关系</strong>
          <p>
            {report.network.method}
            图中关系代表本次记录的接话次数，不代表群友之间的亲密程度。
            趣味标签按本次引用回复的频率、方向和分布生成。
          </p>
        </div>
      </div>
      <NetworkBubble {...bubble} />
    </>
  );
}
