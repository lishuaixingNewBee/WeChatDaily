import {
  materializeAnalysisFile,
  recalculateLegacyReport,
} from './analysisFile';
import type { GroupReport } from './reportSchema';

export const REPORT_FILE_LIMIT = 10 * 1024 * 1024;
export function parseReportText(content: string): GroupReport {
  const text = content
    .replace(/^\uFEFF/, '')
    .trim()
    .replace(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i, '$1')
    .trim();
  if (!text) throw new Error('请先选择 JSON 文件或粘贴 AI 生成的完整报告。');
  if (new Blob([text]).size > REPORT_FILE_LIMIT)
    throw new Error(
      '报告最大支持 10 MB，请让 AI 按日期拆分报告或缩小头像图片。',
    );
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error(
      'JSON 语法不完整或有误。请检查输出是否被截断，去除说明文字、尾部逗号，并使用英文双引号；也可以让 AI 直接生成 .json 文件。',
    );
  }
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error(
      '报告必须是一个完整的 JSON 对象。消息数组属于原始聊天记录，请先交给 AI 和提示词生成分析报告。',
    );
  const object = value as Record<string, unknown>;
  if (
    !('schemaVersion' in object) &&
    ('messages' in object || 'items' in object)
  )
    throw new Error(
      '这是微信原始聊天记录，还不是 AI 分析报告。请使用上方提示词生成 GroupChatAnalysis v2.0.0 JSON 后再导入。',
    );
  if (
    'schemaVersion' in object &&
    !['1.0.0', '2.0.0'].includes(String(object.schemaVersion))
  )
    throw new Error(
      'schemaVersion：当前支持 "2.0.0" 和旧版 "1.0.0"。请按新版提示词重新生成完整文件，不能只修改版本号。',
    );
  return object.schemaVersion === '1.0.0'
    ? recalculateLegacyReport(value)
    : materializeAnalysisFile(value);
}
