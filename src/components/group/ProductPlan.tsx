import {
  ArrowRight,
  Braces,
  CheckCircle2,
  Layers3,
  MessageCircle,
} from 'lucide-react';
import { SectionTitle } from './shared';

const BREAKDOWN = [
  [
    '群聊总览',
    '消息量、活跃成员、活跃天数等指标，让群的规模和热度先被看见。',
    '保留指标卡，明确区分群总人数与发言人数、系统消息与聊天消息。',
  ],
  [
    '趋势与消息类型',
    '小时／日期热度和消息组成，找到高峰时段与交流形式。',
    '提供可交互图表；缺失时间不填假值，媒体只统计类型。',
  ],
  [
    '成员排行榜与勋章',
    '活跃榜、互动榜和趣味称号，帮助群友参与分享。',
    '采用 9 类有明确口径的榜单，支持搜索、同分并列和原文回溯。',
  ],
  [
    '成员画像与群友评价',
    '人物标签、表达特征和聊天举例，是参考产品的记忆点。',
    'AI 结合当前时段原文生成画像；资料不足留空，群友评价须有明确依据。',
  ],
  [
    '热词与互动网络',
    '关键词和群友关系，让群聊内容及互动更直观。',
    'AI 选择热词，网页计算次数；关系只来自明确引用回复。',
  ],
  [
    '报告分享',
    '将数据、榜单和人物汇成适合群内传播的报告。',
    '增加可复制文本群报和完整 JSON 导出，让结果也能再次导入。',
  ],
];
const FUNCTIONS = [
  [
    '群聊总览',
    '群档案与指标合并展示；今日总结、口头禅、热度图与群聊勋章。',
    'daily',
  ],
  [
    'AI 群报',
    '关键词在开头；关键发现、话题原话、高光时间线和有依据的行动约定。',
    'report',
  ],
  [
    '群英榜',
    '发言、表情包、分享、深夜、早起、接话、被回复、图片与长文。',
    'rankings',
  ],
  [
    '成员画像',
    '当前时段的表达画像、兴趣、交流方式、群友评价与证据。',
    'members',
  ],
  [
    '互动与统计',
    '明确引用的互动网络、消息趋势、类型构成和统计口径。',
    'statistics',
  ],
  [
    '导入与接口',
    '原记录加提示词交给 AI，输出消息与画像；网页计算榜单与统计。',
    'protocol',
  ],
];
const FUSION_CHOICES = [
  [
    '视觉风格',
    '现有版的 iOS 毛玻璃、半透明卡片和柯基品牌形象。',
    '统一材质、颜色与控件，不混用两种视觉语言。',
  ],
  [
    '页面结构',
    '参考 HTML 的四个主入口与结论优先的总览。',
    '四个主入口集中在顶部毛玻璃导航；数据和互动作为总览页顶部子视图，手机也保持可见。',
  ],
  [
    '群报阅读',
    '参考 HTML 的话题原话、高光时间线和阅读目录。',
    '加入现有版的证据弹窗、上下文与明确行动；减少重复摘要。',
  ],
  [
    '成员体验',
    '参考 HTML 的精选角色卡与全部发言人目录。',
    '先展示六张精选卡，支持全部画像与搜索；顶部切换客观评价 / 毒舌评价，详情同步；资料较少的成员保留统计。',
  ],
  [
    '排行榜',
    '参考 HTML 的榜单分类和勋章墙；现有版的九类真实榜单。',
    '九榜同屏展示，每榜预览前六名；单榜详情展示完整排名和原文，同分并列。',
  ],
  [
    '导入与协议',
    '外部 AI 的语义分析、完整 JSON 校验和导入导出。',
    '顶部“导入数据”打开两步弹窗；设置仅保留协议、产品和关于我们。',
  ],
  [
    '成员头像',
    '参考 HTML 中按成员 ID 提供的五十位头像。',
    '分析 JSON 中有真实头像则展示；继续支持上传覆盖、出错回退与随 JSON 导出。',
  ],
];
export function ProductPlan({
  onNavigate,
}: { onNavigate: (v: string) => void }) {
  return (
    <>
      <SectionTitle
        title="先看参考，再把功能定下来"
        text="《李大本事群聊助手bata》的产品拆解与功能定稿"
      />
      <section className="product-intro">
        <span>
          <Layers3 size={29} />
        </span>
        <div>
          <h2>让群聊有总结，让每位群友有故事。</h2>
          <p>
            融合你提供的 HTML 与现有网页：保留 iOS
            毛玻璃视觉，用四个主入口串起总结、群报、成员与榜单。内容有原话，统计有口径，数据能继续导入和复用。
          </p>
        </div>
      </section>
      <SectionTitle
        title="01 · 参考产品拆解"
        text="基于你提供的 9 张产品截图"
      />
      <section className="g-panel product-breakdown">
        <table>
          <thead>
            <tr>
              <th>模块</th>
              <th>参考产品的作用</th>
              <th>本事的功能决定</th>
            </tr>
          </thead>
          <tbody>
            {BREAKDOWN.map(([title, description, decision]) => (
              <tr key={title}>
                <th>{title}</th>
                <td>{description}</td>
                <td>{decision}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <SectionTitle
        title="02 · 两版融合决策"
        text="基于新提供的 HTML 与现有群聊助手，逐项择优"
      />
      <section className="g-panel product-breakdown">
        <table>
          <thead>
            <tr>
              <th>模块</th>
              <th>择优保留</th>
              <th>融合后的体验</th>
            </tr>
          </thead>
          <tbody>
            {FUSION_CHOICES.map(([title, keep, result]) => (
              <tr key={title}>
                <th>{title}</th>
                <td>{keep}</td>
                <td>{result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <SectionTitle
        title="03 · bata 完整功能"
        text="使用《大明王朝1566》虚构群聊体验全部模块"
      />
      <div className="product-functions">
        {FUNCTIONS.map(([title, text, view], i) => (
          <button
            type="button"
            className="g-panel"
            key={title}
            onClick={() => onNavigate(view)}
          >
            <span>0{i + 1}</span>
            <h3>
              {title}
              <ArrowRight size={16} />
            </h3>
            <p>{text}</p>
          </button>
        ))}
      </div>
      <SectionTitle title="04 · 示例体验与真实导入，共用一个协议" />
      <div className="product-pipelines">
        <article className="g-panel">
          <MessageCircle size={24} />
          <h3>默认群聊 → 快速体验</h3>
          <p>
            首次进入显示引导 → 选择预览示例 → 加载电视剧人物原创虚构群报 →
            体验总结、画像和排行榜。
          </p>
          <button
            type="button"
            className="g-text-button"
            onClick={() => onNavigate('import')}
          >
            开始导入真实报告 <ArrowRight size={13} />
          </button>
        </article>
        <article className="g-panel">
          <Braces size={24} />
          <h3>外部 AI → 固定 JSON</h3>
          <p>
            原始记录 + 提示词与样例 → AI 生成总结、成员画像与消息明细 → 获得
            GroupChatAnalysis v2.0.0 → 网页计算统计、九榜与互动并展示。
          </p>
          <button
            type="button"
            className="g-text-button"
            onClick={() => onNavigate('protocol')}
          >
            查看接口协议 <ArrowRight size={13} />
          </button>
        </article>
      </div>
      <section className="product-decisions">
        <h3>
          <CheckCircle2 size={19} />
          本次定稿的几条原则
        </h3>
        <p>
          昵称用于展示，ID 用于关联；AI 理解语义并输出标准
          JSON，网页校验引用并计算统计、榜单和互动关系；每个主要判断链接原文；未知数据用
          null，空内容用 []；成员性格只描述当前时段的表达风格。
        </p>
        <p>
          bata 支持手动导入、本次打开期间切换多份报告、在 sessionStorage
          中保存最近一次导入的报告、文本分享和 JSON
          导出。微信自动同步、语音转写、媒体内容识别与跨日画像积累留作后续版本。
        </p>
      </section>
    </>
  );
}
