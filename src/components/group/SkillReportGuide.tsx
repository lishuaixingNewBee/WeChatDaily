import { ExternalLink } from 'lucide-react';

const repository = 'https://github.com/lishuaixingNewBee/WeChatDaily';

export function SkillReportGuide() {
  return (
    <a className="import-skill-help" href={`${repository}/blob/main/docs/skill-usage.md`}
      target="_blank" rel="noreferrer" title="提示词需在支持 wechat-daily Skill 的 AI 工具中使用">
      提示词使用说明 <ExternalLink size={12} aria-hidden="true" />
    </a>
  );
}
