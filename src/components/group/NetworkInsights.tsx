import type { NetworkInsights as Insights } from '@/lib/group/networkInsights';
import type { GroupReport } from '@/lib/group/reportSchema';
import { ChevronDown } from 'lucide-react';

export function NetworkInsights({ insights, report, active }: {
  insights: Insights;
  report: GroupReport;
  active: string | null;
}) {
  const labels = active ? (insights.memberLabels.get(active) || []).slice(0, 3) : insights.highlights;
  if (!labels.length) return null;
  const names = new Map(report.members.map(member => [member.id, member.name]));
  return (
    <div className="network-insights" aria-label="群聊趣味标签">
      <div className="network-insights-heading">
        <strong>{active ? `${names.get(active) || 'TA'}的群聊名场面` : '群聊名场面'}</strong>
        <span>展开看看，关系线怎么说</span>
      </div>
      <div className="network-insights-list">
        {labels.map(label => <details key={label.id} className="network-insight" open={!!active}>
          <summary>
            <span className="network-insight-copy">
              <span className="network-fun-tag"><span aria-hidden="true">{label.icon}</span>{label.title}</span>
              <span className="network-insight-names">{label.memberIds.map(id => names.get(id)).join(' × ')}</span>
            </span>
            <ChevronDown size={13} aria-hidden="true" />
          </summary>
          <p>{label.description}</p>
          <small>{label.evidence}</small>
        </details>)}
      </div>
    </div>
  );
}
