import { compactAIPrompt, repairAIPrompt, saveFile } from '@/lib/group/ai';
import { reportToAnalysisFile } from '@/lib/group/analysisFile';
import { REPORT_FILE_LIMIT, parseReportText } from '@/lib/group/reportImport';
import type { GroupReport } from '@/lib/group/reportSchema';
import {
  ArrowDownToLine,
  ArrowRight,
  CheckCircle2,
  Copy,
  FileJson,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { number } from './shared';

export function ReportJsonImport({
  report,
  onReport,
  onToast,
  compact = false,
}: {
  report: GroupReport;
  onReport: (report: GroupReport) => void;
  onToast: (text: string) => void;
  compact?: boolean;
}) {
  const [content, setContent] = useState('');
  const [filename, setFilename] = useState('');
  const [error, setError] = useState('');
  const [valid, setValid] = useState<GroupReport | null>(null);
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [repair, setRepair] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  function check(text: string) {
    setValid(null);
    setError('');
    setRepair('');
    try {
      setValid(parseReportText(text));
    } catch (e) {
      setError(e instanceof Error ? e.message : '文件读取失败，请重新选择。');
    }
  }
  function edit(text: string) {
    request.current++;
    setReading(false);
    setContent(text);
    setFilename('');
    setError('');
    setValid(null);
    setRepair('');
  }
  async function readFile(file?: File) {
    if (!file) return;
    const current = ++request.current;
    setValid(null);
    setError('');
    setRepair('');
    setFilename(file.name);
    setContent('');
    if (fileRef.current) fileRef.current.value = '';
    if (!/\.json$/i.test(file.name)) {
      setReading(false);
      setError('请选择 .json 文件。微信原始记录需要先交给 AI 生成分析报告。');
      return;
    }
    if (file.size > REPORT_FILE_LIMIT) {
      setReading(false);
      setError(
        '报告最大支持 10 MB，请按日期拆分报告或缩小头像图片后重新导入。',
      );
      return;
    }
    setReading(true);
    try {
      const text = await file.text();
      if (request.current !== current) return;
      setContent(text);
      check(text);
    } catch {
      if (request.current === current)
        setError('文件读取失败，请重新下载 AI 生成的 JSON 再试。');
    } finally {
      if (request.current === current) setReading(false);
    }
  }
  async function copyRepair() {
    const prompt = repairAIPrompt(content, error);
    try {
      await navigator.clipboard.writeText(compactAIPrompt(prompt));
      onToast('修正提示词已复制，发回原 AI 对话并保留原始记录即可。');
    } catch {
      setRepair(compactAIPrompt(prompt));
      onToast('剪贴板不可用，已展开修正提示词，可手动复制或下载。');
    }
  }
  return (
    <>
      <section className={`g-panel report-import-panel${compact ? ' report-import-compact' : ''}`} aria-busy={reading}>
        <div className="g-table-top import-upload-head">
          <span>{compact ? <><span className="import-flow-number">2</span> 上传 JSON 文件</> : '你的群报，马上就好'}</span>
          {!compact && <button
            type="button"
            className="g-text-button"
            onClick={() =>
              saveFile(
                `${report.group.name}-完整报告.json`,
                reportToAnalysisFile(report),
              )
            }
          >
            <ArrowDownToLine size={14} />
            下载示例
          </button>}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          aria-label="导入 AI 分析 JSON 文件"
          onChange={e => {
            void readFile(e.target.files?.[0]);
          }}
        />
        {!(compact && (valid || error)) && <button
          type="button"
          className={`report-dropzone ${dragging ? 'dragging' : ''}`}
          data-status={
            reading ? 'reading' : valid ? 'valid' : error ? 'error' : 'idle'
          }
          aria-label="选择或拖入 AI 分析 JSON 文件"
          aria-describedby="report-import-local-note"
          disabled={reading}
          onClick={() => fileRef.current?.click()}
          onDragOver={e => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={e => {
            if (!e.currentTarget.contains(e.relatedTarget as Node))
              setDragging(false);
          }}
          onDrop={e => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files.length > 1) {
              request.current++;
              setReading(false);
              setContent('');
              setFilename('');
              setRepair('');
              setError('一次只支持导入一份报告，请逐个选择 JSON 文件。');
              setValid(null);
              return;
            }
            void readFile(e.dataTransfer.files[0]);
          }}
        >
          <span className="dropzone-symbol">
            {reading ? (
              <Loader2 size={26} className="spin" />
            ) : valid ? (
              <CheckCircle2 size={28} />
            ) : (
              <FileJson size={28} />
            )}
          </span>
          <span className="report-dropzone-copy">
            <strong>
              {dragging
                ? '松开，交给本柯基！'
                : reading
                  ? '正在校验…'
                  : filename || (compact ? '选择 JSON 文件' : '把 JSON 拖到这里')}
            </strong>
            {(!compact || reading || valid || error) && <span className="dropzone-description">
              {reading
                ? '正在检查报告'
                : valid
                  ? '校验通过，可以查看群报了'
                  : error
                    ? '请根据下方提示重新导入'
                    : '或点击选择文件'}
            </span>}
          </span>
          {!compact && <span className="dropzone-select">
            {filename ? '重新选择文件' : '选择 JSON 文件'}
          </span>}
          <span className="report-dropzone-meta">.json · 最大 10 MB</span>
        </button>}
        {compact && valid && (
          <div className="import-compact-success">
            <div className="import-compact-success-copy" role="status">
              <CheckCircle2 size={24} aria-hidden="true" />
              <div>
                <strong>校验通过 · {valid.group.name}</strong>
                <p>{valid.period.label} · {number(valid.stats.totalMessages)} 条消息 · {valid.stats.activeMembers} 位发言成员</p>
                <small title={filename}>{filename}</small>
              </div>
            </div>
            <div className="import-compact-success-actions">
              <button type="button" className="g-text-button" onClick={() => fileRef.current?.click()}>重新选择</button>
              <button type="button" className="g-primary-button" onClick={() => onReport(valid)}>查看群报 <ArrowRight size={15} /></button>
            </div>
          </div>
        )}
        {compact && error && <div className="import-compact-error" role="alert">
          <strong>这份 JSON 暂时无法导入</strong>
          <p title={error}>{error}</p>
          <div className="import-compact-error-actions">
            <button type="button" className="g-text-button" onClick={() => fileRef.current?.click()}>重新选择</button>
            {content.trim() && <button type="button" className="g-text-button" onClick={copyRepair}><Copy size={13} /> 复制修正提示词</button>}
          </div>
          {repair && <textarea className="prompt-repair-copy" readOnly value={repair} aria-label="手动复制 JSON 修正提示词" onFocus={e => e.target.select()} />}
        </div>}
        <p className="import-local-note" id="report-import-local-note">
          <ShieldCheck size={13} aria-hidden="true" />
          <span>此文件仅在本地展示，不会上传至服务器</span>
        </p>
        {!compact && <details className="import-paste-details">
          <summary>粘贴 JSON</summary>
          <div className="import-paste-body">
            <textarea
              id="report-paste"
              className="import-editor report-paste-editor"
              aria-label="AI 报告 JSON 内容"
              value={content}
              onChange={e => edit(e.target.value)}
              placeholder={'粘贴 AI 生成的完整 JSON 内容'}
            />
            <div className="import-editor-bottom">
              <button
                type="button"
                className="g-secondary-button"
                disabled={reading || !content.trim()}
                onClick={() => check(content)}
              >
                校验 JSON <CheckCircle2 size={14} />
              </button>
            </div>
          </div>
        </details>}
        {!compact && error && (
          <div className="import-error-panel" role="alert">
            <strong>这份报告还不能展示</strong>
            <pre>{error}</pre>
            <p>复制修正提示词，发回原 AI 对话，再导入新文件。</p>
            <div className="prompt-actions">
              <button
                type="button"
                className="g-secondary-button"
                disabled={!content.trim()}
                onClick={copyRepair}
              >
                <Copy size={14} />
                复制修正提示词
              </button>
              <button
                type="button"
                className="g-text-button"
                disabled={!content.trim()}
                onClick={() =>
                  saveFile(
                    '李大本事-JSON修正提示词.txt',
                    repairAIPrompt(content, error),
                    'text/plain;charset=utf-8',
                  )
                }
              >
                下载修正提示词
              </button>
            </div>
            {repair && (
              <textarea
                className="prompt-source"
                readOnly
                wrap="off"
                value={repair}
                aria-label="JSON 修正提示词"
                onFocus={e => e.target.select()}
              />
            )}
          </div>
        )}
        {!compact && valid && (
          <output className="import-success-panel">
            <CheckCircle2 size={23} />
            <div>
              <strong>校验通过 · {valid.group.name}</strong>
              <p>
                {valid.period.label} · {number(valid.stats.totalMessages)}{' '}
                条消息 · {valid.stats.activeMembers} 位发言成员 ·{' '}
                {valid.rankings.length} 类榜单
              </p>
            </div>
            <button
              type="button"
              className="g-primary-button"
              onClick={() => {
                onReport(valid);
              }}
            >
              查看群报 <ArrowRight size={15} />
            </button>
          </output>
        )}
      </section>
      {!compact && <details className="import-faq g-panel">
        <summary>导入遇到问题？</summary>
        <div>
          <h4>AI 返回了说明文字或输出不完整？</h4>
          <p>
            要求 AI 返回完整 JSON 或提供 .json
            文件。若达到输出长度限制，缩小聊天日期范围后重新生成。粘贴时支持去除最外层
            Markdown 代码围栏。
          </p>
          <h4>头像没有显示？</h4>
          <p>可在总览上传群头像，在成员页补充成员头像。</p>
        </div>
      </details>}
    </>
  );
}
