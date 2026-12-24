import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { GroupReport } from '@/lib/group/reportSchema';
import { FileJson2, Globe2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { PromptGuide } from './PromptGuide';
import { PromptTemplate, type ReportPromptMode } from './PromptTemplate';
import { ReportJsonImport } from './SourceProtocol';
import './ImportSimple.css';

const methods = [
  { mode: 'website', icon: Globe2, title: '生成网页' },
  { mode: 'json', icon: FileJson2, title: '导入群聊文件' },
] as const;

export function ImportDataDialog({
  open,
  onOpenChange,
  onAfterClose,
  report,
  onReport,
  onToast,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAfterClose: () => void;
  report: GroupReport;
  onReport: (r: GroupReport) => void;
  onToast: (text: string) => void;
}) {
  const [mode, setMode] = useState<ReportPromptMode>(methods[0].mode);
  const [websiteTipOpen, setWebsiteTipOpen] = useState(false);
  const websiteTipId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (open) setMode(methods[0].mode);
    setWebsiteTipOpen(false);
  }, [open]);
  function changeMode(next: ReportPromptMode) {
    setMode(next);
    setWebsiteTipOpen(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onCloseAutoFocus={onAfterClose}
        className="g-dialog import-data-dialog import-experience import-methods-dialog import-simple-dialog"
        onEscapeKeyDown={event => {
          if (websiteTipOpen) {
            event.preventDefault();
            setWebsiteTipOpen(false);
          }
        }}
        onOpenAutoFocus={event => {
          event.preventDefault();
          titleRef.current?.focus();
        }}
      >
        <DialogHeader className="import-dialog-header">
          <DialogTitle ref={titleRef} tabIndex={-1}>生成 AI 群聊报告</DialogTitle>
          <DialogDescription className="sr-only">两种方式任选一种，复制提示词交给 AI 生成，再上传 JSON 或直接打开网页。</DialogDescription>
        </DialogHeader>
        <div className="import-method-selector">
          <nav className="import-method-options" aria-label="群报生成方式，二选一">
          {methods.map(({ mode: method, icon: Icon, title }, index) => (
            <button
              type="button"
              key={method}
              aria-pressed={mode === method}
              aria-controls="import-method-content"
              aria-label={`方法${index === 0 ? '一' : '二'}：${title}${method === 'website' ? '（推荐）' : ''}`}
              aria-describedby={method === 'website' ? websiteTipId : undefined}
              data-recommended={method === 'website' || undefined}
              onMouseEnter={() => { if (method === 'website') setWebsiteTipOpen(true); }}
              onMouseLeave={() => setWebsiteTipOpen(false)}
              onFocus={() => { if (method === 'website') setWebsiteTipOpen(true); }}
              onBlur={() => setWebsiteTipOpen(false)}
              onClick={() => changeMode(method)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>方法{index === 0 ? '一' : '二'}：{title}</span>
              {method === 'website' && <>
                <span className="import-method-recommended">推荐</span>
                <span id={websiteTipId} className="import-method-tooltip" role="tooltip" hidden={!websiteTipOpen}>
                  生成专属群聊报告网页，可离线打开，也可部署后分享给群友。
                </span>
              </>}
            </button>
          ))}
          </nav>
        </div>
        <div id="import-method-content" className="import-dialog-body">
          <div className="group-app import-dialog-workspace">
            <PromptTemplate
              mode={mode}
              onToast={onToast}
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
            {mode === 'website' && <div className="import-website-finish">
              <div><h3><span className="import-flow-number">2</span> 打开生成的网页</h3>
              <p>下载 AI 生成的 HTML 文件，直接打开即可查看群报。</p></div>
              <PromptGuide mode="website" />
            </div>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
