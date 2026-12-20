import corgi from '@/assets/group/corgi.webp';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { GroupReport } from '@/lib/group/reportSchema';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PromptTemplate } from './PromptTemplate';
import { ReportJsonImport } from './SourceProtocol';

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
  const [step, setStep] = useState<'prompt' | 'json'>('prompt');
  const [copied, setCopied] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (open) {
      setStep('prompt');
      setCopied(false);
    }
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="g-dialog import-data-dialog import-experience"
        data-import-step={step}
        onOpenAutoFocus={event => {
          event.preventDefault();
          titleRef.current?.focus();
        }}
      >
        <DialogHeader className="import-dialog-header">
          <div className="import-dialog-title-row">
            <span className="import-corgi">
              <img src={corgi} alt="玩手机的柯基" />
            </span>
            <div>
              <DialogTitle ref={titleRef} tabIndex={-1}>
                导入群聊
              </DialogTitle>
              <DialogDescription
                className={step === 'prompt' ? 'import-howto' : undefined}
              >
                {step === 'prompt' ? (
                  <>
                    <strong>复制提示词</strong>
                    ，粘贴到豆包、千问、WorkBuddy、CodeX 等工具，得到{' '}
                    <strong>JSON 文件后导入</strong>。
                  </>
                ) : (
                  '导入 AI 生成的 JSON 文件，支持单日或多日群报。'
                )}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="import-dialog-steps" aria-label="导入步骤">
          <button
            type="button"
            className={step === 'prompt' ? 'active' : ''}
            aria-pressed={step === 'prompt'}
            aria-controls="import-prompt-content"
            onClick={() => setStep('prompt')}
          >
            <span className="import-step-index">
              {copied ? <Check size={14} /> : '1'}
            </span>
            <strong>复制提示词</strong>
          </button>
          <ArrowRight
            className="import-step-arrow"
            size={15}
            aria-hidden="true"
          />
          <button
            type="button"
            className={step === 'json' ? 'active' : ''}
            aria-pressed={step === 'json'}
            aria-controls="import-json-content"
            onClick={() => setStep('json')}
          >
            <span className="import-step-index">2</span>
            <strong>导入 JSON</strong>
          </button>
        </div>
        <div className="import-dialog-body">
          <div className="group-app import-dialog-workspace">
            <div
              id="import-prompt-content"
              className="import-prompt-step"
              hidden={step !== 'prompt'}
            >
              <PromptTemplate
                onToast={onToast}
                initialGroupName={report.group.name}
                initialDate={report.period.start || undefined}
                onCopied={setCopied}
              />
              <div className="import-dialog-next">
                <span className="import-next-hint" aria-live="polite">
                  {copied ? (
                    <>
                      <Check size={14} /> 已复制，去 AI 对话框粘贴吧
                    </>
                  ) : (
                    '已有 JSON？可直接进入下一步'
                  )}
                </span>
                <button
                  type="button"
                  className="g-primary-button"
                  onClick={() => setStep('json')}
                >
                  下一步 <ArrowRight size={14} />
                </button>
              </div>
            </div>
            <div
              id="import-json-content"
              className="import-json-step"
              hidden={step !== 'json'}
            >
              <ReportJsonImport
                report={report}
                onReport={r => {
                  onReport(r);
                  onOpenChange(false);
                }}
                onToast={onToast}
              />
              <button
                type="button"
                className="import-back"
                onClick={() => setStep('prompt')}
              >
                <ArrowLeft size={14} /> 返回提示词
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
