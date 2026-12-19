import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import {
  evidenceSchema,
  reportSchema,
  roastSchema,
  semanticSchema,
} from './reportSchema';

const ids = z.array(z.string().min(1));
const traitSchema = z
  .object({
    label: z.string(),
    description: z.string(),
    evidenceIds: ids.min(1),
  })
  .strict();
const profileBase = {
  memberId: z.string().min(1),
  traits: z.array(traitSchema),
  interests: z.array(z.string()),
  communicationStyle: z.array(z.string()),
  communityView: z.string().nullable(),
  communityEvidenceIds: ids,
  confidence: z.enum(['high', 'medium', 'low']),
  evidenceIds: ids,
};

// v2 的 ready 画像必须同时带客观版与毒舌版；旧版报告仍由 profileSchema 兼容。
export const readyProfileSchema = z
  .object({
    ...profileBase,
    status: z.literal('ready'),
    label: z.string().min(1),
    description: z.string().min(1).max(120, '客观描述不能超过 120 字'),
    roast: roastSchema.extend({
      description: z.string().min(1).max(80, '毒舌描述不能超过 80 字'),
    }),
    traits: z
      .array(traitSchema)
      .min(2, '特点标签至少 2 条')
      .max(4, '特点标签最多 4 条'),
    communityView: z.string().min(1).nullable(),
    evidenceIds: ids.min(1),
  })
  .strict();
export const analysisProfileSchema = readyProfileSchema;

export const dailyAnalysisSchema = z
  .object({
    date: z.string().date(),
    summary: semanticSchema.shape.summary,
    topics: semanticSchema.shape.topics,
    moments: semanticSchema.shape.moments,
    tasks: semanticSchema.shape.tasks,
    hotWords: semanticSchema.shape.hotWords,
    memberProfiles: z.array(analysisProfileSchema),
  })
  .strict();
export type DailyAnalysis = z.infer<typeof dailyAnalysisSchema>;

// 导入协议只传事实和 AI 分析，统计字段由前端生成。
export const analysisFileSchema = z
  .object({
    schemaVersion: z.literal('2.0.0'),
    reportId: z.string().min(1),
    generatedAt: z.string().datetime({ offset: true }),
    timezone: z.literal('Asia/Shanghai'),
    group: reportSchema.shape.group,
    period: reportSchema.shape.period,
    analysis: z
      .object({ model: z.string().min(1), notes: z.array(z.string()) })
      .strict(),
    members: z.array(
      z
        .object({
          id: z.string().min(1),
          name: z.string().min(1),
          avatar: z.string().nullable(),
          profile: analysisProfileSchema.nullable(),
        })
        .strict(),
    ),
    messages: z.array(evidenceSchema).min(1).max(20000),
    summary: semanticSchema.shape.summary,
    topics: semanticSchema.shape.topics,
    moments: semanticSchema.shape.moments,
    tasks: semanticSchema.shape.tasks,
    hotWords: semanticSchema.shape.hotWords,
    extensions: z
      .object({ dailyReports: z.array(dailyAnalysisSchema).optional() })
      .catchall(z.unknown())
      .optional(),
  })
  .strict();

export type AnalysisFile = z.infer<typeof analysisFileSchema>;
export const analysisJsonSchema = zodToJsonSchema(analysisFileSchema, {
  name: 'GroupChatAnalysis',
  target: 'jsonSchema7',
  $refStrategy: 'root',
});

function missingRoastError(input: unknown) {
  if (!input || typeof input !== 'object') return null;
  const members = (input as { members?: unknown }).members;
  if (!Array.isArray(members)) return null;
  for (const [index, member] of members.entries()) {
    if (!member || typeof member !== 'object') continue;
    const profile = (member as { profile?: unknown }).profile;
    if (
      profile &&
      typeof profile === 'object' &&
      (profile as { status?: unknown }).status === 'ready' &&
      !(profile as { roast?: unknown }).roast
    )
      return `members.${index}.profile：status 为 ready 时必须提供 roast 毒舌评价`;
  }
  return null;
}

export function validateAnalysisFile(input: unknown): AnalysisFile {
  const roastError = missingRoastError(input);
  if (roastError) throw new Error(roastError);
  const result = analysisFileSchema.safeParse(input);
  if (result.success) return result.data;
  throw new Error(
    result.error.issues
      .slice(0, 6)
      .map(issue => {
        let message = issue.message;
        if (issue.code === 'invalid_type')
          message =
            issue.received === 'undefined'
              ? '缺少必填字段'
              : `字段类型应为 ${issue.expected}，当前为 ${issue.received}`;
        if (issue.code === 'unrecognized_keys')
          message = `存在协议未定义字段：${issue.keys.join('、')}。stats、rankings、activity、network 和 count 由前端计算，无需填写。`;
        if (issue.code === 'invalid_literal' && issue.expected === 'ready')
          message = '画像 status 只能为 ready；资料不足时 profile 应为 null';
        return `${issue.path.join('.') || 'root'}：${message}`;
      })
      .join('\n'),
  );
}
