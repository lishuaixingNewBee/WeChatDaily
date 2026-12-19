import { ROAST_INSTRUCTIONS, saveFile } from '@/lib/group/ai';
import { analysisExample } from '@/lib/group/analysisExample';
import { reportToAnalysisFile } from '@/lib/group/analysisFile';
import { analysisJsonSchema } from '@/lib/group/analysisSchema';
import { parseReportText } from '@/lib/group/reportImport';
import type { GroupReport } from '@/lib/group/reportSchema';
import {
  ArrowDownToLine,
  ArrowRight,
  Braces,
  CheckCircle2,
  Code2,
  FileJson,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { SectionTitle } from './shared';

const INPUT_NOTES = [
  [
    'schemaVersion / reportId',
    '版本固定 2.0.0；报告 ID 唯一。旧版 1.0.0 仍可导入。',
  ],
  [
    'group / period / generatedAt',
    '真实群名、头像、起止日期和生成时间；多日文件可通过“切换报告”查看全部日期或某一天；消息时间应在区间内，未知群总人数为 null。',
  ],
  [
    'messages',
    '完整消息明细，包含系统消息；type 区分文字、引用回复、表情包、图片、视频、分享、位置、拍一拍、系统和其它。单份最多 20000 条，文件最大 10 MB。',
  ],
  ['members', '成员 id、name、avatar、profile；无需传递个人统计。'],
  [
    'members[].profile',
    '基于本人聊天记录，参考 MBTI 生成客观与毒舌双版本；至少 5 条文字发言或引用回复且证据充足才设 ready，否则为 null。memberId 与成员 ID 一致，confidence 为 high / medium / low。',
  ],
  [
    'profile.label / description / traits',
    '客观短标签，如“氛围组组长”；描述 ≤120 字，先概括发言，再评价性格与沟通方式；特点 2—4 条，画像和特点仅引用本人消息。interests 写兴趣，communicationStyle 写表达习惯。',
  ],
  ['profile.roast', ROAST_INSTRUCTIONS],
  [
    'profile.communityView / communityEvidenceIds',
    '只记录其他成员明确给出的评价，无则 null；有评价时证据非空，且只能引用其他成员消息。所有 evidenceIds 都必须是实际存在的 messages.id。',
  ],
  [
    'summary / topics / moments / tasks',
    'AI 分析群聊总结、话题、高光与行动约定，通过 evidenceIds 引用 messages.id。',
  ],
  [
    'hotWords',
    'AI 选择原文连续出现的热词及证据，不提供 count；网页按 text / reply 文本计算次数。',
  ],
  [
    '前端自动生成',
    'stats、个人统计、rankings、activity、network；早起、深夜、话痨等榜单统一采用消息计数。',
  ],
  [
    'extensions.dailyReports',
    '多日独立 AI 分析：每项包含 date、summary、topics、moments、tasks、hotWords、memberProfiles；证据只引用当天消息，画像条件按当天发言检查。旧文件没有此字段仍可按日期查看统计。',
  ],
];

export function ProtocolView({
  report,
  onReport,
}: {
  report: GroupReport;
  onReport: (r: GroupReport) => void;
}) {
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState('');
  const [valid, setValid] = useState<GroupReport | null>(null);
  function check() {
    try {
      const parsed = parseReportText(code);
      setValid(parsed);
      setFeedback(
        `校验通过：${parsed.group.name} · ${parsed.members.length} 位成员 · ${parsed.rankings.length} 类排行榜`,
      );
    } catch (e) {
      setValid(null);
      setFeedback(e instanceof Error ? e.message : '无效 JSON');
    }
  }
  return (
    <>
      <SectionTitle
        title="一次约定，随时换数据"
        text="AI 输出分析与消息，网页计算统计和榜单"
        action={<span className="schema-badge">v2.0.0</span>}
      />
      <section className="protocol-hero">
        <span className="protocol-symbol">
          <Braces size={36} />
        </span>
        <div>
          <h2>AI 负责理解，网页负责计算与呈现。</h2>
          <p>
            把接口协议交给
            AI，生成消息明细、总结和成员画像。导入后，网页自动计算话痨、早起、深夜等九类榜单、趋势与互动关系。
          </p>
          <div className="protocol-flow">
            <span>聊天记录</span>
            <ArrowRight size={13} />
            <span>AI 分析</span>
            <ArrowRight size={13} />
            <strong>GroupChatAnalysis v2</strong>
            <ArrowRight size={13} />
            <span>网页计算并展示</span>
          </div>
        </div>
      </section>
      <div className="protocol-downloads">
        {[
          {
            icon: FileJson,
            title: 'JSON Schema',
            text: '机器可读的字段类型与必填约束',
            action: () =>
              saveFile(
                'group-chat-analysis-v2.0.0.schema.json',
                analysisJsonSchema,
              ),
            button: '下载协议',
          },
          {
            icon: Code2,
            title: '精简完整样例',
            text: '短头像占位，覆盖全部结构，导入即可计算九榜',
            action: () =>
              saveFile('group-chat-analysis-v2.sample.json', analysisExample()),
            button: '下载样例',
          },
          {
            icon: Code2,
            title: '完整群聊报告 JSON',
            text: '当前群聊全部数据与头像，可直接下载再导入',
            action: () =>
              saveFile(
                `${report.group.name}-完整报告.json`,
                reportToAnalysisFile(report),
              ),
            button: '下载真实数据',
          },
        ].map(item => (
          <article className="g-panel" key={item.title}>
            <span>
              <item.icon size={22} />
            </span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <button type="button" onClick={item.action}>
              {item.button}
              <ArrowDownToLine size={13} />
            </button>
          </article>
        ))}
      </div>
      <section className="g-panel standalone-report-note">
        <CheckCircle2 size={20} />
        <div>
          <h3>一份 JSON，完整渲染所有数据模块</h3>
          <p>
            群聊总览、AI 群报与成员画像读取 AI
            结果；群英榜、趋势图与互动关系从同一文件的 messages
            自动计算。无需上传第二份记录。群头像与成员头像可用 Base64
            嵌入文件，避免依赖外部图片地址。
          </p>
        </div>
      </section>
      <SectionTitle title="协议字段说明" text="所有页面读取同一份报告对象" />
      <section className="g-panel protocol-fields">
        <table>
          <thead>
            <tr>
              <th>字段</th>
              <th>约定与用途</th>
            </tr>
          </thead>
          <tbody>
            {INPUT_NOTES.map(([field, description]) => (
              <tr key={field}>
                <td>
                  <code>{field}</code>
                </td>
                <td>{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="protocol-required">
          <strong>完整顶层字段</strong>
          <code>
            {Object.keys(analysisExample())
              .filter(k => k !== 'extensions')
              .join(' · ')}
          </code>
        </div>
      </section>
      <SectionTitle
        title="JSON 校验台"
        text="先校验，再直接展示；失败会显示字段路径"
        action={
          <button
            type="button"
            className="g-text-button"
            onClick={() => {
              setCode(JSON.stringify(reportToAnalysisFile(report), null, 2));
              setFeedback('');
              setValid(null);
            }}
          >
            载入当前报告 <ArrowRight size={13} />
          </button>
        }
      />
      <section className="g-panel validator-panel">
        <textarea
          aria-label="报告 JSON 校验内容"
          value={code}
          onChange={e => {
            setCode(e.target.value);
            setValid(null);
            setFeedback('');
          }}
          placeholder="粘贴完整 JSON，例如从「完整群聊报告 JSON」下载的内容…"
        />
        <div>
          <span>校验字段与 ID 引用，再根据消息计算统计和榜单</span>
          <button
            type="button"
            className="g-secondary-button"
            disabled={!code.trim()}
            onClick={check}
          >
            <ShieldCheck size={14} />
            校验 JSON
          </button>
          <button
            type="button"
            className="g-primary-button"
            disabled={!valid}
            onClick={() => {
              if (valid) {
                onReport(valid);
              }
            }}
          >
            直接展示
            <ArrowRight size={14} />
          </button>
        </div>
        {feedback && (
          <output className={valid ? 'g-valid' : 'g-error'}>{feedback}</output>
        )}
      </section>
      <div className="protocol-bottom">
        <CheckCircle2 size={17} />
        <p>
          接口版本不匹配、引用成员不存在或引用原文缺失时，网页会提示修正。可选扩展放在{' '}
          <code>extensions</code>。多日独立群报放在
          extensions.dailyReports，消息只保存一份。
        </p>
      </div>
    </>
  );
}
