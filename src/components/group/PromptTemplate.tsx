import {
  DEFAULT_PROMPT_DATE,
  DEFAULT_PROMPT_GROUP,
  compactAIPrompt,
} from '@/lib/group/ai';
import { CalendarDays, Check, Copy, UsersRound } from 'lucide-react';
import * as React from 'react';

export type ReportPromptMode = 'json' | 'website';

export function PromptTemplate({
  mode = 'json',
  onToast,
  initialGroupName = DEFAULT_PROMPT_GROUP,
  initialDate = DEFAULT_PROMPT_DATE,
}: {
  mode?: ReportPromptMode;
  onToast: (text: string) => void;
  initialGroupName?: string;
  initialDate?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const [manualCopy, setManualCopy] = React.useState(false);
  const [groupName, setGroupName] = React.useState(initialGroupName);
  const [date, setDate] = React.useState(initialDate);
  const dateRef = React.useRef<HTMLInputElement>(null);
  const previewRef = React.useRef<HTMLTextAreaElement>(null);
  const copyRequest = React.useRef(0);
  React.useEffect(() => {
    copyRequest.current++;
    setCopied(false);
    setManualCopy(false);
    return () => { copyRequest.current++; };
  }, [mode, groupName, date]);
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
  let error = '';
  try {
    if (!groupName.trim()) throw new Error('请填写微信群名称。');
    if ([...groupName].some(char => char.charCodeAt(0) < 32))
      throw new Error('群名称不能包含换行或控制字符。');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)
      throw new Error('请选择有效的聊天日期。');
    const request = `请使用 wechat-daily Skill，生成微信群【${groupName.trim()}】${date.replace(/-/g, '/')} 的`;
    prompt = request + (mode === 'website' ? '群聊AI总结网页。' : '群聊JSON文件，用于导入 WeChatDaily。');
  } catch (e) {
    error = e instanceof Error ? e.message : '请填写群名和聊天日期。';
  }
  async function copy() {
    const request = ++copyRequest.current;
    try {
      await navigator.clipboard.writeText(compactAIPrompt(prompt));
      if (request !== copyRequest.current) return;
      setCopied(true);
      onToast('提示词已复制，粘贴到 AI 对话框即可。');
    } catch {
      if (request !== copyRequest.current) return;
      setCopied(false);
      setManualCopy(true);
      onToast('无法自动复制，请选中提示词手动复制。');
      requestAnimationFrame(() => {
        previewRef.current?.focus();
        previewRef.current?.select();
      });
    }
  }
  const website = mode === 'website';
  return (
    <section className="g-panel prompt-template" aria-label={website ? '网页生成提示词' : 'JSON 生成提示词'}>
      <div className="import-section-heading">
        <h3>{website ? '一句提示词，生成专属群报' : '复制提示词，让 AI 生成 JSON'}</h3>
        <p>填写群名和日期，粘贴到已启用 wechat-daily 的 AI 工具中。</p>
      </div>
      <div className="prompt-parameters">
        <label className="prompt-field">
          <span>微信群</span>
          <span className="prompt-input-shell">
            <UsersRound size={15} aria-hidden="true" />
            <input aria-label="提示词微信群名称" type="text" value={groupName} maxLength={100}
              placeholder="例如：相亲相爱一家人" onChange={e => setGroupName(e.target.value)} />
          </span>
        </label>
        <label className="prompt-field prompt-field-date">
          <span>聊天日期</span>
          <span className="prompt-input-shell prompt-date-control" onClick={openDatePicker}>
            <CalendarDays size={15} aria-hidden="true" />
            <input ref={dateRef} aria-label="提示词聊天日期" type="date" value={date}
              onChange={e => setDate(e.target.value)} />
          </span>
        </label>
      </div>
      {error && <p className="prompt-form-error" role="alert">{error}</p>}
      <div className="prompt-preview-wrap">
        <div className="prompt-preview-head">
          <span className="prompt-output-note">{website ? 'HTML 网页 + 同名 JSON' : '生成可下载、可导入的 JSON 文件'}</span>
          <button type="button" className="g-primary-button" onClick={copy} disabled={!prompt}
            aria-label={website ? '复制网页生成提示词' : '复制 JSON 生成提示词'} data-copied={copied}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? '已复制' : '复制提示词'}
          </button>
        </div>
        {prompt && <textarea ref={previewRef} className="prompt-preview prompt-method-preview" readOnly value={prompt}
          aria-label={website ? '网页生成提示词预览' : 'JSON 生成提示词预览'} />}
        {manualCopy && <p className="prompt-form-error" role="status">请选中上方提示词，按 ⌘C / Ctrl+C 复制。</p>}
        <p className="prompt-protocol-note">{website ? 'Skill 使用 WeChatDaily 模板生成网页，HTML 内嵌同一份 JSON，可离线打开。' : 'JSON 格式、客观与毒舌评价、本人证据限制由 Skill 统一处理。下载生成的分析 JSON 后，在下方上传。'}</p>
      </div>
    </section>
  );
}
