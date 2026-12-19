import type { Skin } from '@/hooks/useSkin';
import { Palette } from 'lucide-react';
import './SkinSwitch.css';

export function SkinSwitch({
  skin,
  onSkin,
}: { skin: Skin; onSkin: (skin: Skin) => void }) {
  const label = skin === 'comic' ? '漫画风' : '简约风';
  const next = skin === 'comic' ? 'glass' : 'comic';
  const nextLabel = next === 'comic' ? '漫画风' : '简约风';
  return (
    <button
      type="button"
      className="g-secondary-button skin-switch"
      data-skin={skin}
      aria-label={`切换皮肤，当前${label}，切换为${nextLabel}`}
      aria-pressed={skin === 'comic'}
      title={`当前：${label} · 点击切换为${nextLabel}`}
      onClick={() => onSkin(next)}
    >
      <Palette key={skin} className="skin-switch-icon" size={16} />
      <span className="skin-switch-label">{label}</span>
    </button>
  );
}
