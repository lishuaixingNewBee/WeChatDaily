import { Download, ExternalLink } from 'lucide-react';

const repository = 'https://github.com/lishuaixingNewBee/WeChatDaily';

export function SkillReportGuide() {
  return (
    <details className="import-skill-help">
      <summary>提示词使用帮助</summary>
      <p>这两句提示词会调用 wechat-daily Skill。若 AI 提示找不到 Skill，请在工具的 Skill / Agent 模式中启用它，或参考下方安装说明。</p>
      <p>自动读取群聊和生成离线网页，需要工具支持 Skill、文件读写及命令执行。普通聊天模式不会仅凭一句提示词自动获得这些能力。</p>
      <div className="skill-guide-links">
        <a href={`${repository}/raw/main/releases/wechat-daily.zip`} target="_blank" rel="noreferrer"><Download size={15} aria-hidden="true" />下载 Skill 安装包</a>
        <a href={`${repository}/blob/main/docs/skill-usage.md`} target="_blank" rel="noreferrer">安装与使用说明<ExternalLink size={13} aria-hidden="true" /></a>
      </div>
    </details>
  );
}
