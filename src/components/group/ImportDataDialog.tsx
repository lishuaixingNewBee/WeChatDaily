import corgi from '@/assets/group/corgi.webp';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { GroupReport } from '@/lib/group/reportSchema';
import { FileJson2, Globe2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PromptGuide } from './PromptGuide';
import { PromptTemplate, type ReportPromptMode } from './PromptTemplate';
import { SkillReportGuide } from './SkillReportGuide';
import { ReportJsonImport } from './SourceProtocol';

const methods = [
  { mode: 'json', icon: FileJson2, title: '导入群聊数据', description: '生成 JSON，在这里查看群报' },
  { mode: 'website', icon: Globe2, title: '生成专属 AI 群报网页', description: '使用 Skill，获得独立报告网页' },
] as const;

export function ImportDataDialog({
  open,
  onOpenChange,
  report,
  onReport,
  onToast,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report: GroupReport;
  onReport: (r: GroupReport) => void;
  onToast: (text: string) => void;
}) {
  const [mode, setMode] = useState<ReportPromptMode>('json');
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) setMode('json');
  }, [open]);
  function changeMode(next: ReportPromptMode) {
    setMode(next);
    bodyRef.current?.scrollTo({ top: 0 });
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="g-dialog import-data-dialog import-experience import-methods-dialog"
        onOpenAutoFocus={event => {
          event.preventDefault();
          titleRef.current?.focus();
        }}
      >
        <DialogHeader className="import-dialog-header">
          <div className="import-dialog-title-row">
            <span className="import-corgi"><img src={corgi} alt="玩手机的柯基" /></span>
            <div>
              <DialogTitle ref={titleRef} tabIndex={-1}>导入群聊</DialogTitle>
              <DialogDescription>把群聊变成 AI 群报，选择适合你的方式。</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <nav className="import-method-options" aria-label="群报生成方式">
          {methods.map(({ mode: method, icon: Icon, title, description }, index) => (
            <button
              type="button"
              key={method}
              aria-pressed={mode === method}
              aria-controls="import-method-content"
              onClick={() => changeMode(method)}
            >
              <span className="import-method-icon"><Icon size={22} aria-hidden="true" /></span>
              <span className="import-method-copy">
                <small>方式{index === 0 ? '一' : '二'}</small>
                <strong>{title}</strong>
                <span>{description}</span>
              </span>
            </button>
          ))}
        </nav>
        <div id="import-method-content" className="import-dialog-body" ref={bodyRef}>
          <div className="group-app import-dialog-workspace">
            <SkillReportGuide mode={mode} />
            <PromptTemplate
              mode={mode}
              onToast={onToast}
              initialGroupName={report.group.name}
              initialDate={report.period.start || undefined}
            />
            <div className="import-data-method" hidden={mode !== 'json'}>
              <div className="import-section-heading">
                <h3>上传 JSON，查看群报</h3>
                <p>已有分析 JSON？直接上传即可，也支持单份多日群报。</p>
              </div>
              <ReportJsonImport
                report={report}
                onReport={r => {
                  onReport(r);
                  onOpenChange(false);
                }}
                onToast={onToast}
              />
              <PromptGuide />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
