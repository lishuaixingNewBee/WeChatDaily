import corgi from '@/assets/group/corgi.webp';
import { CheckCircle2 } from 'lucide-react';

export function GroupFooter() {
  return (
    <footer className="g-footer">
      <span>
        <img src={corgi} alt="" />
        李大本事，帮你把群聊捋明白。
      </span>
      <span>
        <CheckCircle2 size={12} />
        原文可查 · 数据可导出 <i />
        GroupChatAnalysis v2.0.0
      </span>
    </footer>
  );
}
