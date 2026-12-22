import { Flame, MessageCircle, Users } from 'lucide-react';
import type { GroupReport } from '@/lib/group/reportSchema';
import { AnimatedCount } from './AnimatedCount';
import './OverviewSpotlight.css';

export function OverviewMetrics({ report, animate = false }: { report: GroupReport; animate?: boolean }) {
  const { stats, group } = report;
  const peak = stats.peakHour;
  return <div className="overview-meters">
    <section className="g-panel volume-meter" aria-label="群聊活跃度">
      <dl>{[
        { label: '聊天消息', value: stats.totalMessages, unit: '条', Icon: MessageCircle, note: `已排除 ${stats.systemMessages} 条系统消息` },
        { label: '发言群友', value: stats.activeMembers, unit: '位', Icon: Users, note: group.memberCount === null ? '至少发言一次' : `群内共 ${group.memberCount} 位成员` },
      ].map(({ label, value, unit, Icon, note }) => <div key={label}>
        <dt><Icon size={14} aria-hidden="true" />{label}</dt>
        <dd><AnimatedCount value={value} animate={animate} /><small>{unit}</small></dd><dd className="meter-note">{note}</dd>
      </div>)}</dl>
    </section>
    <section className="g-panel peak-meter" aria-label="最热闹时段">
      <span><Flame size={15} aria-hidden="true" />最热闹时段</span>
      <strong>{peak ? String(peak.hour).padStart(2, '0') + ':00' : '—'}</strong>
      <small>{peak ? `这个小时聊了 ${peak.count} 条` : '未提供可用时间'}</small>
    </section>
  </div>;
}
