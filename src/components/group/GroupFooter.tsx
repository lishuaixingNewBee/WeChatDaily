import corgi from '@/assets/group/corgi.webp';
import { CheckCircle2 } from 'lucide-react';
import { ProjectSiteLink } from './ProjectSiteLink';

export function GroupFooter() {
  return (
    <footer className="g-footer">
      <ProjectSiteLink>
        <img src={corgi} alt="" />
        李大本事，帮你把群聊捋明白。
      </ProjectSiteLink>
      <ProjectSiteLink href="https://gordanlee.cn/ai/WeChatDaily/#/settings">
        <CheckCircle2 size={12} aria-hidden="true" />
        网络乞讨· 技术开源{'   '}Author:李胖醒
      </ProjectSiteLink>
    </footer>
  );
}
