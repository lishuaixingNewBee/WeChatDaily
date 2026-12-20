import { Download, ExternalLink, FileJson2, Globe2, Sparkles } from 'lucide-react';
import type { ReportPromptMode } from './PromptTemplate';

const repository = 'https://github.com/lishuaixingNewBee/WeChatDaily';

export function SkillReportGuide({ mode }: { mode: ReportPromptMode }) {
  const website = mode === 'website';
  return (
    <section className={`skill-report-guide${website ? '' : ' skill-report-guide-compact'}`} aria-label="Skill 使用说明">
      <div className="skill-guide-heading">
        <span className="import-method-icon"><Sparkles size={22} aria-hidden="true" /></span>
        <div>
          <h3>{website ? '让 AI 帮你做一份专属群报' : '先安装 wechat-daily Skill'}</h3>
          <p>{website ? '从读取聊天记录到分析总结，一次生成网页与 JSON。' : '在支持 Skill 的 AI 工具中启用它，一句提示词生成群聊分析 JSON。'}</p>
        </div>
      </div>
      {website && <ol className="skill-guide-steps">
        <li><b>1</b><span><strong>安装 Skill</strong><small>在支持 Skill 的 AI 工具中安装并启用 wechat-daily。</small></span></li>
        <li><b>2</b><span><strong>发送下方提示词</strong><small>AI 读取指定群聊，分析总结并校验 JSON。</small></span></li>
        <li><b>3</b><span><strong>打开你的群报</strong><small>下载 HTML，双击即可查看；同名 JSON 可导入本站。</small></span></li>
      </ol>}
      <div className="skill-guide-links">
        <a href={`${repository}/raw/main/releases/wechat-daily.zip`} target="_blank" rel="noreferrer"><Download size={15} aria-hidden="true" />下载 Skill 安装包</a>
        <a href={`${repository}/blob/main/docs/skill-usage.md`} target="_blank" rel="noreferrer">安装与使用说明<ExternalLink size={13} aria-hidden="true" /></a>
      </div>
      <details className="skill-install-details">
        <summary>使用前需要准备什么？</summary>
        <p>下载并解压安装包，按 AI 工具的 Skill 安装入口或技能目录配置，启用 wechat-daily。需要文件读写、命令执行能力与 Node.js 20.19+；普通聊天模式可能无法运行 Skill。</p>
        <p>支持 macOS / Windows。本机读取聊天记录需安装并初始化 <a href="https://github.com/huohuoer/wechat-cli" target="_blank" rel="noreferrer">wechat-cli</a>；也可上传原始聊天记录供 AI 分析。</p>
        <p>安装包自带网页模板。需要最新样式时，请更新 Skill 安装包。</p>
      </details>
      {website && <div className="skill-output-note">
        <span><Globe2 size={15} aria-hidden="true" />HTML：资源与数据内嵌，可离线打开</span>
        <span><FileJson2 size={15} aria-hidden="true" />JSON：同一份分析数据，可导入本站</span>
      </div>}
    </section>
  );
}
