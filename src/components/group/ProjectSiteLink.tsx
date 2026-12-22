import type { ReactNode } from 'react';

export function ProjectSiteLink({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <a className={className} href="https://gordanlee.cn/ai/WeChatDaily" target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only">（在新标签页打开）</span>
    </a>
  );
}
