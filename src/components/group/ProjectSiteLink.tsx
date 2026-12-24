import type { ReactNode } from 'react';

export function ProjectSiteLink({
  children,
  className,
  href = 'https://gordanlee.cn/ai/WeChatDaily',
}: { children: ReactNode; className?: string; href?: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only">（在新标签页打开）</span>
    </a>
  );
}
