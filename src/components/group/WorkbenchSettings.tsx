import type { GroupReport } from '@/lib/group/reportSchema';
import { AboutView } from './AboutView';
import { ProductPlan } from './ProductPlan';
import { ProtocolView } from './ProtocolView';
import { SettingsView } from './SettingsView';

export function WorkbenchSettings({
  section,
  onSection,
  report,
  onReport,
  onNavigate,
}: {
  section: string;
  onSection: (id: string) => void;
  report: GroupReport;
  onReport: (r: GroupReport) => void;
  onNavigate: (id: string) => void;
}) {
  return (
    <SettingsView section={section} onSection={onSection}>
      {section === 'protocol' && (
        <ProtocolView report={report} onReport={onReport} />
      )}
      {section === 'product' && <ProductPlan onNavigate={onNavigate} />}
      {section === 'about' && <AboutView />}
    </SettingsView>
  );
}
