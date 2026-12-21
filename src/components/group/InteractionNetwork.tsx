import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import type { NetworkLabel } from '@/lib/group/networkInsights';
import { type CSSProperties, useEffect, useId, useRef, useState } from 'react';
import { NetworkAvatar } from './NetworkAvatar';
import { memberBubble, NetworkBubble, useNetworkBubble } from './NetworkBubble';
import './InteractionNetwork.css';

type GraphNode = { member: GroupMember; score: number; x: number; y: number };
export type InteractionGraph = {
  members: GraphNode[];
  nodes: Map<string, GraphNode>;
  edges: GroupReport['network']['edges'];
};
const COLORS = ['#a48bd1', '#7dbbb4', '#dbac76', '#95b5d7', '#cd99b7'];
const radius = (node: GraphNode) => 20 + Math.min(node.score / 10, 8);

function edgePath(a: GraphNode, b: GraphNode) {
  if (a.member.id === b.member.id) {
    const r = radius(a);
    const top = Math.max(12, a.y - r * 3.3);
    return `M ${a.x + r * 0.6} ${a.y - r * 0.8} C ${a.x + r * 2.5} ${top} ${a.x - r * 2.5} ${top} ${a.x - r * 0.6} ${a.y - r * 0.8}`;
  }
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const bend = Math.min(40, length * 0.12);
  return `M ${a.x + ux * (radius(a) + 3)} ${a.y + uy * (radius(a) + 3)} Q ${(a.x + b.x) / 2 - uy * bend} ${(a.y + b.y) / 2 + ux * bend} ${b.x - ux * (radius(b) + 7)} ${b.y - uy * (radius(b) + 7)}`;
}

export function InteractionNetwork({ graph, selected, hovered, paused, labels, onSelect, onHover }: {
  graph: InteractionGraph;
  selected: string | null;
  hovered: string | null;
  paused: boolean;
  labels: Map<string, NetworkLabel[]>;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
}) {
  const markerId = `network-arrow-${useId().replaceAll(':', '')}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(true);
  const bubble = useNetworkBubble();
  useEffect(() => {
    let onScreen = true;
    const update = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(entries => {
      onScreen = entries[0]?.isIntersecting ?? true;
      update();
    });
    if (svgRef.current) observer.observe(svgRef.current);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  const active = hovered || selected;
  const focusedNode = active ? graph.nodes.get(active) : null;
  const related = new Set<string>();
  if (active) {
    related.add(active);
    for (const edge of graph.edges) {
      if (edge.source === active || edge.target === active) {
        related.add(edge.source);
        related.add(edge.target);
      }
    }
  }
  return (<>
    <svg ref={svgRef} className="network-graph" viewBox="0 0 700 540" role="group"
      aria-label="群友引用回复关系图，点击节点筛选互动" data-playing={visible && !paused} data-focused={!!active}>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" className="network-arrow-tip" />
        </marker>
      </defs>
      <g className="network-orbits" aria-hidden="true">
        <circle className="network-orbit network-orbit-outer" cx="350" cy="260" r="160" />
        <circle className="network-orbit network-orbit-inner" cx="350" cy="260" r="92" />
      </g>
      <g className="network-links" aria-hidden="true">
        {graph.edges.map((edge, index) => {
          const a = graph.nodes.get(edge.source)!;
          const b = graph.nodes.get(edge.target)!;
          const connected = !active || edge.source === active || edge.target === active;
          const path = edgePath(a, b);
          return (
            <g key={`${edge.source}-${edge.target}`} className="network-edge" data-connected={connected}
              style={{ '--edge-delay': `${Math.min(index, 25) * 18}ms`, '--flow-delay': `${-index * 0.19}s` } as CSSProperties}>
              <path className="network-edge-track" d={path} pathLength="100" markerEnd={`url(#${markerId})`}
                strokeWidth={Math.min(3, 0.8 + edge.count / 6)} />
              {(index < 36 || (active && connected)) && <path className="network-edge-beam" d={path} pathLength="100" />}
              <title>{a.member.name} → {b.member.name}：{edge.count} 次引用回复</title>
            </g>
          );
        })}
      </g>
      <foreignObject x="270" y="222" width="160" height="78" className="network-center" pointerEvents="none">
        <div className="network-center-card">
          <span>{focusedNode ? 'TA 的接话圈' : '群友接话圈'}</span>
          <strong title={focusedNode?.member.name}>{focusedNode?.member.name || '每次接话都有回响'}</strong>
          <small>{focusedNode ? `${focusedNode.score} 次互动` : '悬停点亮 · 点击筛选'}</small>
        </div>
      </foreignObject>
      {graph.members.map((node, index) => {
        const connected = !active || related.has(node.member.id);
        const highlighted = active === node.member.id;
        const color = COLORS[index % COLORS.length];
        const label = labels.get(node.member.id)?.[0];
        return (
          <g key={node.member.id} transform={`translate(${node.x} ${node.y})`} className="network-node"
            data-selected={selected === node.member.id} data-highlighted={highlighted} data-connected={connected}
            style={{ '--node-dx': `${350 - node.x}px`, '--node-dy': `${260 - node.y}px`, '--node-delay': `${index * 35}ms`, '--node-color': color } as CSSProperties}
            // biome-ignore lint/a11y/useSemanticElements: SVG 节点提供按钮语义、键盘操作和选中状态。
            role="button" tabIndex={0} aria-pressed={selected === node.member.id}
            aria-label={`查看${node.member.name}的互动，${node.score}次互动${label ? `，${label.title}` : ''}`}
            aria-describedby={bubble.data?.key === node.member.id ? bubble.id : undefined}
            onMouseEnter={event => { onHover(node.member.id); bubble.show(memberBubble(node.member, labels.get(node.member.id)), event.currentTarget); }}
            onMouseLeave={() => { onHover(null); bubble.hide(); }}
            onFocus={event => { onHover(node.member.id); bubble.show(memberBubble(node.member, labels.get(node.member.id)), event.currentTarget); }}
            onBlur={() => { onHover(null); bubble.hide(); }}
            onClick={() => { bubble.close(); onSelect(selected === node.member.id ? null : node.member.id); }}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect(selected === node.member.id ? null : node.member.id);
              }
            }}>
            <g className="network-node-arrival">
              <circle className="network-node-hit" r={radius(node) + 12} />
              <circle className="network-node-halo" r={radius(node) + 7} />
              <NetworkAvatar member={node.member} radius={radius(node)} color={color} selected={highlighted} />
              <foreignObject x="-66" y="34" width="132" height="26">
                <div className="network-node-name" title={node.member.name}>{node.member.name}</div>
              </foreignObject>
              {label && <foreignObject x="-66" y="52" width="132" height="22">
                <div className="network-node-tag-wrap">
                  <span className="network-node-tag network-shiny-tag">{label.title}</span>
                </div>
              </foreignObject>}
            </g>
          </g>
        );
      })}
    </svg>
    <NetworkBubble {...bubble} />
  </>);
}
