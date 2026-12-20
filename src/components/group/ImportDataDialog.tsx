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
  { mode: 'website', icon: Globe2, title: '生成专属 AI 群报网页', description: '生成 HTML，下载后直接打开' },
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
              <DialogTitle ref={titleRef} tabIndex={-1}>生成 AI 群聊报告</DialogTitle>
              <DialogDescription className="sr-only">选择导入群聊数据或生成专属 AI 群报网页，两种方式任选一种。</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="import-method-selector">
          <p className="import-method-selector-heading">选择一种方式</p>
          <nav className="import-method-options" aria-label="群报生成方式，二选一">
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
                <strong><small className="import-method-number">方式{index === 0 ? '一' : '二'}</small>{title}</strong>
                <span>{description}</span>
              </span>
              <span className="import-method-choice" aria-hidden="true" />
            </button>
          ))}
          </nav>
        </div>
        <div id="import-method-content" className="import-dialog-body" ref={bodyRef}>
          <div className="group-app import-dialog-workspace">
            <PromptTemplate
              mode={mode}
              onToast={onToast}
              initialDate={report.period.start || undefined}
            />
            <div className="import-data-method" hidden={mode !== 'json'}>
              <div className="import-file-column">
                <ReportJsonImport
                  compact
                  report={report}
                  onReport={r => {
                    onReport(r);
                    onOpenChange(false);
                  }}
                  onToast={onToast}
                />
              </div>
              <PromptGuide />
            </div>
            {mode === 'website' && <div className="import-website-method"><PromptGuide mode="website" /></div>}
            <SkillReportGuide />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
