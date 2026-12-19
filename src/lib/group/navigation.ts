export const REPORT_VIEWS = [
  'daily',
  'report',
  'members',
  'rankings',
  'settings',
  'network',
  'statistics',
] as const;
export type ReportView = (typeof REPORT_VIEWS)[number];

export function viewFromHash(hash: string): ReportView {
  const view = hash.replace(/^#\/?/, '').split(/[?\/]/)[0];
  return REPORT_VIEWS.includes(view as ReportView)
    ? (view as ReportView)
    : 'daily';
}

export function hashForView(view: string) {
  return `#/${REPORT_VIEWS.includes(view as ReportView) ? view : 'daily'}`;
}
