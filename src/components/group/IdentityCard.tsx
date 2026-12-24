import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { GroupMember, GroupReport } from '@/lib/group/reportSchema';
import { buildNetworkInsights } from '@/lib/group/networkInsights';
import { Download, Fingerprint } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { EvaluationSwitch, memberEvaluation, type EvaluationMode } from './MemberEvaluation';
import { Avatar } from './shared';
import './GroupPlay.css';
import './IdentityCard.css';
import { AUTHOR_WATERMARK, AuthorWatermark } from './AuthorWatermark';

export function IdentityCard({ report, member, onClose }: { report: GroupReport; member: GroupMember; onClose: () => void }) {
  const [mode, setMode] = useState<EvaluationMode>('objective');
  const [chosen, setChosen] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const preview = previewRef.current;
    if (!viewport || !preview) return;
    const fit = () => {
      if (!preview.offsetWidth || !preview.offsetHeight) return;
      const scale = Math.min(1, viewport.clientWidth / preview.offsetWidth, viewport.clientHeight / preview.offsetHeight);
      preview.style.setProperty('--identity-scale', String(Math.max(0, scale)));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(viewport); observer.observe(preview);
    fit();
    return () => observer.disconnect();
  }, [viewport]);
  const labels = useMemo(() => buildNetworkInsights(report).memberLabels.get(member.id) || [], [report, member.id]);
  const evaluation = memberEvaluation(member, mode);
  const titles = [...new Set([...labels.map(l => `${l.icon} ${l.title}`), ...(evaluation.label ? [evaluation.label] : [])])];
  const title = titles.includes(chosen) ? chosen : titles[0] || '今日群友';
  const description = member.profile?.status === 'ready' ? evaluation.description : labels[0]?.description.replaceAll('你', 'TA') || '每次开口，都给群聊留下一点自己的痕迹。';
  const quote = report.evidence.find(e => e.memberId === member.id && evaluation.evidenceIds.includes(e.id) &&
    (e.type === 'text' || e.type === 'reply') && !!e.text.trim()) ||
    report.evidence.find(e => e.memberId === member.id && (e.type === 'text' || e.type === 'reply') && e.text.trim().length >= 4);
  const quoteText = quote?.text || '';
  async function save() {
    setSaving(true); setError('');
    try {
      const canvas = await renderIdentity({ member, group: report.group.name, period: report.period.label, title, description, quote: quoteText, mode });
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('图片生成失败')), 'image/png'));
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url;
      link.download = `${member.name.replace(/[\\/:*?"<>|]/g, '_').slice(0, 40)}-群聊身份证.png`;
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch { setError('图片暂时生成失败，请重试。'); }
    finally { setSaving(false); }
  }
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="g-dialog play-dialog identity-dialog">
      <DialogHeader><DialogTitle><Fingerprint size={18} />我的群聊身份证</DialogTitle>
        <DialogDescription>挑个称号，保存属于 TA 的群聊名片</DialogDescription></DialogHeader>
      <EvaluationSwitch mode={mode} onMode={setMode} />
      {!!titles.length && <label className="play-card-label">展示称号<select value={title} onChange={e => setChosen(e.target.value)}>
        {titles.map(t => <option key={t} value={t}>{t}</option>)}</select></label>}
      <div className="play-identity-viewport" ref={setViewport}>
      <div className="play-identity-preview" data-mode={mode} ref={previewRef}>
        <div className="play-identity-top"><span>群聊身份证</span><Fingerprint size={24} /></div>
        <div className="play-identity-person"><Avatar member={member} size="large" /><div><h3>{member.name}</h3><small>{report.group.name} · {report.period.label}</small></div></div>
        <strong className="play-identity-title">{title}</strong><p>{description}</p>
        {quoteText && <blockquote>“{quoteText}”</blockquote>}
        <div className="play-identity-stats"><span><strong>{member.stats.messages}</strong>条发言</span><span><strong>{member.stats.replies}</strong>次引用</span><span><strong>{member.stats.receivedReplies}</strong>次被回复</span></div>
        <footer>Lee大本事 · {mode === 'roast' ? '毒舌版' : '客观版'} · 本次群聊限定</footer>
        <AuthorWatermark />
      </div>
      </div>
      {error && <p role="alert" className="g-error">{error}</p>}
      <button type="button" className="g-primary-button" disabled={saving} onClick={save}><Download size={15} />{saving ? '正在生成图片…' : '保存人设卡 PNG'}</button>
    </DialogContent>
  </Dialog>;
}
type CardData = { member: GroupMember; group: string; period: string; title: string; description: string; quote: string; mode: EvaluationMode };
async function renderIdentity(data: CardData) {
  const { drawImageExportFooter, imageExportFooterHeight } = await import('./imageExportFooter');
  const canvas = document.createElement('canvas'); canvas.width = 720;
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas unavailable');
  const font = (size: number, weight = 400) => { ctx.font = `${weight} ${size}px system-ui, sans-serif`; };
  const lines = (text: string, width: number) => {
    const result: string[] = []; let line = '';
    for (const char of text) {
      if (char === '\n') { result.push(line); line = ''; continue; }
      if (ctx.measureText(line + char).width > width && line) { result.push(line); line = char; }
      else line += char;
    }
    if (line) result.push(line); return result;
  };
  font(24); const desc = lines(data.description, 596), quote = lines(data.quote ? `“${data.quote}”` : '', 556);
  font(34, 650); const title = lines(data.title, 596);
  font(34, 650); const name = lines(data.member.name, 464);
  font(18); const meta = lines(`${data.group} · ${data.period}`, 464);
  const headExtra = Math.max(0, name.length - 1) * 40 + Math.max(0, meta.length - 1) * 24;
  const bodyHeight = 520 + headExtra + title.length * 44 + desc.length * 38 + (quote.length ? 40 + quote.length * 36 : 0);
  canvas.height = bodyHeight + imageExportFooterHeight(canvas.width);
  const gradient = ctx.createLinearGradient(0, 0, 720, bodyHeight);
  gradient.addColorStop(0, '#eee9ff'); gradient.addColorStop(.5, '#faf7ff'); gradient.addColorStop(1, data.mode === 'roast' ? '#fcece9' : '#e8f2f1');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 720, bodyHeight);
  ctx.fillStyle = '#ffffffa8'; ctx.beginPath(); ctx.roundRect(26, 26, 668, bodyHeight - 52, 28); ctx.fill();
  ctx.fillStyle = '#927aaf'; font(20, 600); ctx.fillText('群聊身份证 · Lee大本事', 62, 82);
  let avatar: HTMLImageElement | null = null;
  if (data.member.avatar) avatar = await new Promise<HTMLImageElement | null>(resolve => {
    const img = new Image(); img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 3000);
    img.onload = () => { clearTimeout(timer); resolve(img); }; img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = data.member.avatar!;
  });
  ctx.save(); ctx.beginPath(); ctx.arc(110, 168, 48, 0, Math.PI * 2); ctx.clip();
  if (avatar) {
    const side = Math.min(avatar.naturalWidth, avatar.naturalHeight);
    ctx.drawImage(avatar, (avatar.naturalWidth - side) / 2, (avatar.naturalHeight - side) / 2, side, side, 62, 120, 96, 96);
  } else { ctx.fillStyle = '#d9c9ed'; ctx.fillRect(62, 120, 96, 96); ctx.fillStyle = '#70518e'; font(36, 600); ctx.fillText([...data.member.name][0] || '群', 89, 182); }
  ctx.restore();
  ctx.fillStyle = '#605074'; font(34, 650); name.forEach((line, i) => ctx.fillText(line, 184, 160 + i * 40));
  ctx.fillStyle = '#9a87ad'; font(18); meta.forEach((line, i) => ctx.fillText(line, 184, 192 + (name.length - 1) * 40 + i * 24));
  let y = 278 + headExtra;
  ctx.fillStyle = '#80609f'; font(34, 650); title.forEach(line => { ctx.fillText(line, 62, y); y += 44; }); y += 12;
  ctx.fillStyle = '#766485'; font(24); desc.forEach(line => { ctx.fillText(line, 62, y); y += 38; });
  if (quote.length) { y += 12; ctx.fillStyle = '#f0e9f7'; ctx.beginPath(); ctx.roundRect(62, y - 4, 596, quote.length * 36 + 24, 14); ctx.fill();
    ctx.fillStyle = '#927fa3'; y += 24; quote.forEach(line => { ctx.fillText(line, 82, y); y += 36; }); }
  y += 48;
  for (const [i, value] of [data.member.stats.messages, data.member.stats.replies, data.member.stats.receivedReplies].entries()) {
    ctx.fillStyle = '#80689b'; font(30, 650); ctx.fillText(String(value), 62 + i * 200, y);
    ctx.fillStyle = '#9c8aad'; font(18); ctx.fillText(['条发言', '次引用', '次被回复'][i], 62 + i * 200, y + 29);
  }
  ctx.fillStyle = '#a293b1'; font(17); ctx.fillText(`${data.mode === 'roast' ? '毒舌版' : '客观版'} · 本次群聊限定`, 62, bodyHeight - 56);
  ctx.fillStyle = 'rgba(121,130,146,.4)'; font(15); ctx.textAlign = 'right';
  ctx.fillText(AUTHOR_WATERMARK, 658, bodyHeight - 42);
  await drawImageExportFooter(ctx, bodyHeight);
  return canvas;
}
