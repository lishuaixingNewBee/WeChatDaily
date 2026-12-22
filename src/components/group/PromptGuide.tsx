import downloadExample from '@/assets/group/prompt-guide-download.webp';
import sendExample from '@/assets/group/prompt-guide-send.webp';
import websiteExample from '@/assets/group/prompt-guide-website.webp';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ArrowLeft, ArrowRight, Image, Maximize2 } from 'lucide-react';
import * as React from 'react';

const jsonSteps = [
  {
    image: sendExample,
    width: 2468,
    height: 1146,
    title: '粘贴提示词并发送',
    description: '粘贴已复制的提示词，点击发送，等待 AI 生成 JSON 文件。',
  },
  {
    image: downloadExample,
    width: 2458,
    height: 1144,
    title: '下载生成的 JSON 文件',
    description: '点击 AI 生成的 JSON 文件，下载后回到这里导入。',
  },
];

const websiteSteps = [
  {
    image: websiteExample,
    width: 2556,
    height: 1240,
    title: '生成并打开 AI 群报网页',
    description: '以豆包工作为例：粘贴提示词，选择模型并发送，生成后打开 HTML 文件查看群报。',
  },
];

export function PromptGuide({ mode = 'json' }: { mode?: 'json' | 'website' }) {
  const website = mode === 'website';
  const steps = website ? websiteSteps : jsonSteps;
  const [selected, setSelected] = React.useState<number | null>(null);
  const current = selected === null ? null : steps[selected];
  return (
    <aside className={`prompt-guide${website ? ' prompt-guide-website' : ''}`} aria-label={website ? '网页生成操作说明' : '提示词操作说明'}>
      <div className="prompt-guide-heading">
        <span>
          <Image size={13} aria-hidden="true" /> 操作图解
        </span>
        <small>点击放大</small>
      </div>
      <div className="prompt-guide-list">
        {steps.map((step, index) => (
          <button
            type="button"
            className="prompt-guide-card"
            key={step.title}
            onClick={() => setSelected(index)}
            aria-label={`放大操作说明：${step.title}`}
          >
            <span className="prompt-guide-image">
              <img
                src={step.image}
                alt={step.title}
                width={step.width}
                height={step.height}
                decoding="async"
              />
              <Maximize2 size={12} aria-hidden="true" />
            </span>
            <span className="prompt-guide-caption">
              <b>{index + 1}</b>
              {step.title}
            </span>
          </button>
        ))}
      </div>
      <Dialog
        open={current !== null}
        onOpenChange={open => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent
          className="g-dialog prompt-guide-dialog"
          onKeyDown={event => {
            if (
              steps.length === 1 || selected === null ||
              !['ArrowLeft', 'ArrowRight'].includes(event.key)
            )
              return;
            event.preventDefault();
            event.stopPropagation();
            setSelected(
              Math.max(
                0,
                Math.min(
                  steps.length - 1,
                  selected + (event.key === 'ArrowRight' ? 1 : -1),
                ),
              ),
            );
          }}
        >
          <DialogHeader className="prompt-guide-viewer-header">
            <DialogTitle>操作说明</DialogTitle>
            <DialogDescription>{current?.description}</DialogDescription>
          </DialogHeader>
          {steps.length > 1 && <nav className="prompt-guide-viewer-steps" aria-label="操作说明步骤">
            {steps.map((step, index) => (
              <button
                type="button"
                key={step.title}
                aria-pressed={selected === index}
                aria-controls="prompt-guide-viewer-image"
                onClick={() => setSelected(index)}
              >
                <b>{index + 1}</b>
                <span>{step.title}</span>
              </button>
            ))}
          </nav>}
          <div
            id="prompt-guide-viewer-image"
            className="prompt-guide-viewer-image"
          >
            {current !== null && (
              <img
                src={current.image}
                alt={current.title}
                width={current.width}
                height={current.height}
                decoding="async"
              />
            )}
          </div>
          {steps.length > 1 && <div className="prompt-guide-viewer-footer">
            <button
              type="button"
              disabled={selected === null || selected === 0}
              onClick={() =>
                setSelected(index => Math.max(0, (index ?? 0) - 1))
              }
            >
              <ArrowLeft size={14} aria-hidden="true" /> 上一步
            </button>
            <span aria-live="polite">
              第 {(selected ?? 0) + 1} / {steps.length} 步 · 豆包示例
            </span>
            <button
              type="button"
              disabled={selected === null || selected === steps.length - 1}
              onClick={() =>
                setSelected(index =>
                  Math.min(steps.length - 1, (index ?? 0) + 1),
                )
              }
            >
              下一步 <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>}
        </DialogContent>
      </Dialog>
    </aside>
  );
}
