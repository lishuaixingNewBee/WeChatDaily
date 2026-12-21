import type { NetworkInsights as Insights } from '@/lib/group/networkInsights';
import type { GroupReport } from '@/lib/group/reportSchema';
import { ChevronDown } from 'lucide-react';
import { NetworkBubble, useNetworkBubble } from './NetworkBubble';

export function NetworkInsights({ insights, report, active }: {
  insights: Insights;
  report: GroupReport;
  active: string | null;
}) {
  const bubble = useNetworkBubble();
  const labels = active ? (insights.memberLabels.get(active) || []).slice(0, 3) : insights.highlights;
  if (!labels.length) return null;
  const names = new Map(report.members.map(member => [member.id, member.name]));
  return (<>
    <div className="network-insights" aria-label="群聊趣味标签">
      <div className="network-insights-heading">
        <strong>{active ? `${names.get(active) || 'TA'}的群聊名场面` : '群聊名场面'}</strong>
        <span>悬停标签或头像，看看接话内幕</span>
      </div>
      <div className="network-insights-list">
        {labels.map(label => <details key={label.id} className="network-insight" open={!!active}>
          <summary aria-describedby={bubble.data?.key === label.id ? bubble.id : undefined}
            onMouseEnter={event => bubble.show({ key: label.id, name: label.memberIds.map(id => names.get(id)).join(' × '), labels: [label] }, event.currentTarget)}
            onMouseLeave={bubble.hide}
            onFocus={event => bubble.show({ key: label.id, name: label.memberIds.map(id => names.get(id)).join(' × '), labels: [label] }, event.currentTarget)}
            onBlur={bubble.hide} onClick={bubble.close}>
            <span className="network-insight-copy">
              <span className="network-fun-tag network-shiny-tag"><span aria-hidden="true">{label.icon}</span>{label.title}</span>
              <span className="network-insight-names">{label.memberIds.map(id => names.get(id)).join(' × ')}</span>
            </span>
            <ChevronDown size={13} aria-hidden="true" />
          </summary>
          <p>{label.description}</p>
          <small>{label.evidence}</small>
        </details>)}
      </div>
    </div>
    <NetworkBubble {...bubble} />
  </>);
}
