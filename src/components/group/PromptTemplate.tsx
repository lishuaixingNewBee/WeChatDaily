import {
  DEFAULT_PROMPT_DATE,
  DEFAULT_PROMPT_GROUP,
  externalAIPrompt,
} from '@/lib/group/ai';
import { CalendarDays, Check, Copy, UsersRound } from 'lucide-react';
import * as React from 'react';
import { PromptGuide } from './PromptGuide';

export function PromptTemplate({
  onToast,
  initialGroupName = DEFAULT_PROMPT_GROUP,
  initialDate = DEFAULT_PROMPT_DATE,
  onCopied,
}: {
  onToast: (text: string) => void;
  initialGroupName?: string;
  initialDate?: string;
  onCopied?: (copied: boolean) => void;
}) {
  const [copied, setCopied] = React.useState(false);
  const [groupName, setGroupName] = React.useState(initialGroupName);
  const [date, setDate] = React.useState(initialDate);
  const dateRef = React.useRef<HTMLInputElement>(null);
  function openDatePicker(event: React.MouseEvent<HTMLSpanElement>) {
    const input = dateRef.current;
    if (!input) return;
    input.focus();
    try {
      if (typeof input.showPicker === 'function') {
        input.showPicker();
        event.preventDefault();
      }
    } catch {
      // 不支持弹出日历时，保留原生日期输入操作。
    }
  }
  let prompt = '';
  let compact = '';
  let error = '';
  try {
    prompt = externalAIPrompt({
      groupName,
      date,
      endDate: date,
      source: 'wechat-cli',
    });
    compact = externalAIPrompt({
      groupName,
      date,
      endDate: date,
      source: 'wechat-cli',
      format: 'compact',
    });
  } catch (e) {
    error = e instanceof Error ? e.message : '请填写群名和聊天日期。';
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(compact);
      setCopied(true);
      onCopied?.(true);
      onToast('已复制，粘贴到 AI 对话框即可。');
    } catch {
      setCopied(false);
      onCopied?.(false);
      onToast('复制失败，请检查浏览器剪贴板权限后重试。');
    }
  }
  return (
    <section className="g-panel prompt-template">
      <div className="prompt-parameters">
        <label className="prompt-field">
          <span>微信群</span>
          <span className="prompt-input-shell">
            <UsersRound size={15} />
            <input
              aria-label="提示词微信群名称"
              type="text"
              value={groupName}
              maxLength={100}
              placeholder="例如：相亲相爱一家人"
              onChange={e => {
                setGroupName(e.target.value);
                setCopied(false);
                onCopied?.(false);
              }}
            />
          </span>
        </label>
        <label className="prompt-field prompt-field-date">
          <span>聊天日期</span>
          <span className="prompt-input-shell prompt-date-control" onClick={openDatePicker}>
            <CalendarDays size={15} />
            <input
              ref={dateRef}
              aria-label="提示词聊天日期"
              type="date"
              value={date}
              onChange={e => {
                setDate(e.target.value);
                setCopied(false);
                onCopied?.(false);
              }}
            />
          </span>
        </label>
      </div>
      {error.length > 0 && (
        <p className="prompt-form-error" role="alert">
          {error}
        </p>
      )}
      {prompt.length > 0 && (
        <div className="prompt-preview-wrap">
          <div className="prompt-preview-head">
            <div className="prompt-preview-title">
              <i />
              <span>提示词预览</span>
            </div>
            <button
              type="button"
              className="g-primary-button"
              aria-label="复制压缩后的单行提示词"
              title="复制完整提示词，自动压缩为单行文字"
              onClick={copy}
              disabled={!compact}
              data-copied={copied}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? '已复制' : '复制提示词'}
            </button>
          </div>
          <div className="prompt-reading-area">
            <pre className="prompt-preview" aria-label="完整 AI 分析提示词预览">
              {prompt}
            </pre>
            <PromptGuide />
          </div>
        </div>
      )}
    </section>
  );
}
