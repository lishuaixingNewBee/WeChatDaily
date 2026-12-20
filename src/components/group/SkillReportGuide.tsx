import { ExternalLink } from 'lucide-react';

const repository = 'https://github.com/lishuaixingNewBee/WeChatDaily';

export function SkillReportGuide() {
  return (
    <div className="import-skill-prerequisites">
      <p>需支持读取仓库、运行脚本。普通聊天模式无法自动读取本机微信。</p>
      <a className="import-skill-help" href={`${repository}/blob/main/docs/skill-usage.md`}
        target="_blank" rel="noreferrer">
        提示词使用说明 <ExternalLink size={12} aria-hidden="true" />
      </a>
    </div>
  );
}
