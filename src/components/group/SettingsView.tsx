import {
  ArrowLeft,
  Braces,
  ChevronRight,
  Heart,
  Info,
  Settings2,
} from 'lucide-react';
import type { ReactNode } from 'react';

const PAGES = [
  {
    id: 'protocol',
    title: '接口协议',
    description: '独立 JSON 文件、字段说明与校验台',
    icon: Braces,
    color: 'purple',
  },
  {
    id: 'product',
    title: '产品方案',
    description: '模块设计、功能融合与数据流程',
    icon: Info,
    color: 'green',
  },
  {
    id: 'about',
    title: '关于我们',
    description: '认识本事，给柯基投喂一点灵感',
    icon: Heart,
    color: 'pink',
  },
];
export function SettingsView({
  section,
  onSection,
  children,
}: { section: string; onSection: (id: string) => void; children?: ReactNode }) {
  if (section !== 'home')
    return (
      <div className="settings-detail" data-setting-section={section}>
        <div className="settings-detail-bar">
          <button
            type="button"
            className="settings-back"
            onClick={() => onSection('home')}
          >
            <ArrowLeft size={16} />
            设置
          </button>
          <div className="settings-segments" aria-label="设置分类">
            {PAGES.map(p => (
              <button
                type="button"
                key={p.id}
                data-setting={p.id}
                className={section === p.id ? 'active' : ''}
                onClick={() => onSection(p.id)}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>
        {children}
      </div>
    );
  return (
    <section className="settings-home settings-simple">
      <div className="settings-heading">
        <span className="settings-heading-icon">
          <Settings2 size={30} />
        </span>
        <div>
          <h1>设置</h1>
          <p>协议、产品与本事的故事。</p>
        </div>
      </div>
      <div className="settings-group">
        {PAGES.map(p => (
          <button
            type="button"
            className="settings-row"
            data-setting={p.id}
            key={p.id}
            onClick={() => onSection(p.id)}
          >
            <span className={`settings-app-icon ${p.color}`}>
              <p.icon size={19} />
            </span>
            <span className="settings-row-text">
              <strong>{p.title}</strong>
              <small>{p.description}</small>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
      </div>
      <div className="settings-about">
        <strong>
          李大本事群聊助手 <span>bata</span>
        </strong>
        <p>群聊有本事 · GroupChatAnalysis v2.0.0</p>
      </div>
    </section>
  );
}
