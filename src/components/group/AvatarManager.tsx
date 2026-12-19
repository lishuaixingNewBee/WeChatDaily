import { avatarFile } from '@/lib/group/avatarImage';
import type { GroupReport } from '@/lib/group/reportSchema';
import {
  Check,
  ImagePlus,
  Images,
  Loader2,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Avatar, SectionTitle } from './shared';

export function AvatarManager({
  report,
  overrides,
  onAvatar,
  onNickname,
}: {
  report: GroupReport;
  overrides: Record<string, string>;
  onAvatar: (id: string, value: string | null) => void;
  onNickname: (id: string, value: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const nicknameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editing) nicknameRef.current?.focus();
  }, [editing]);
  const fileRef = useRef<HTMLInputElement>(null);
  const target = useRef<string | null>(null);
  const members = report.members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()),
  );
  const available = report.members.filter(m => m.avatar).length;
  async function upload(file?: File) {
    const id = target.current;
    if (!file || !id) return;
    setBusy(id);
    setError('');
    try {
      onAvatar(id, await avatarFile(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : '头像上传失败。');
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  }
  return (
    <>
      <SectionTitle
        title="头像与昵称"
        text={`${report.group.name} · ${available} / ${report.members.length} 位群友已有头像`}
      />
      <section className="avatar-source-note">
        <span>
          <Images size={24} />
        </span>
        <div>
          <h3>随手换个头像，再起个好记的名字</h3>
          <p>
            点击铅笔修改昵称，点击图片按钮上传头像。修改会同步到群报、画像、榜单和互动网络。
          </p>
        </div>
      </section>
      {report.reportId === 'ji-an-shenzhen-2026-12-18-v1' && (
        <details className="avatar-field-help avatar-origin-help">
          <summary>参考产品是怎么展示头像的？</summary>
          <p>
            参考 HTML 内嵌了 SENDER_AVATARS 映射：以原始微信 ID 为键，保存 50
            位成员的 Base64 图片，再用消息的 sender
            匹配头像。它额外携带了头像数据；最初的聊天 JSON 只有成员 ID
            和昵称，没有成员头像。当前示例已完整合并这批图片。
          </p>
          <p>
            HTML
            没有保留提取头像的过程，因此无法确定上游是通过哪种方式获取的。以后导入时携带
            sender_avatars 映射或 participants[].avatar，就能自动展示。
          </p>
        </details>
      )}
      <div className="avatar-manager-toolbar">
        <span>上传后会裁切为方形并压缩，方便保存和分享。</span>
        <label className="g-search">
          <Search size={15} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="搜索成员信息"
            placeholder="搜索群友昵称…"
          />
        </label>
      </div>
      <input
        ref={fileRef}
        className="hidden"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        aria-label="上传成员头像图片"
        onChange={e => upload(e.target.files?.[0])}
      />
      {error && (
        <div className="g-error" role="alert">
          {error}
        </div>
      )}
      <div className="avatar-manager-grid">
        {members.map(m => (
          <article className="avatar-manager-card" key={m.id}>
            <Avatar member={m} size="large" />
            <div>
              {editing === m.id ? (
                <form
                  className="member-nickname-form"
                  onSubmit={e => {
                    e.preventDefault();
                    const name = nickname.trim();
                    if (!name || Array.from(name).length > 40) {
                      setError('昵称请填写 1–40 个字。');
                      return;
                    }
                    onNickname(m.id, name);
                    setEditing(null);
                    setError('');
                  }}
                >
                  <input
                    ref={nicknameRef}
                    aria-label={`修改${m.name}的昵称`}
                    value={nickname}
                    onChange={e => setNickname(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Escape') {
                        e.stopPropagation();
                        setEditing(null);
                      }
                    }}
                    placeholder="填写昵称"
                  />
                  <button type="submit" aria-label="保存昵称">
                    <Check size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="取消修改昵称"
                    onClick={() => {
                      setEditing(null);
                      setError('');
                    }}
                  >
                    <X size={15} />
                  </button>
                </form>
              ) : (
                <div className="member-nickname-display">
                  <h3 title={m.name}>{m.name}</h3>
                  <button
                    type="button"
                    aria-label={`修改${m.name}的昵称`}
                    onClick={() => {
                      setEditing(m.id);
                      setNickname(m.name);
                      setError('');
                    }}
                  >
                    <Pencil size={13} />
                  </button>
                </div>
              )}
              <span>
                {overrides[m.id]
                  ? '已补充头像'
                  : m.avatar
                    ? '来自导入记录'
                    : '暂无头像'}
              </span>
              <code>{m.id}</code>
            </div>
            <button
              type="button"
              className="avatar-upload"
              disabled={!!busy}
              aria-label={`上传${m.name}的头像`}
              onClick={() => {
                target.current = m.id;
                fileRef.current?.click();
              }}
            >
              {busy === m.id ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <ImagePlus size={17} />
              )}
            </button>
            {overrides[m.id] && (
              <button
                type="button"
                className="avatar-remove"
                disabled={!!busy}
                aria-label={`移除${m.name}补充的头像`}
                onClick={() => onAvatar(m.id, null)}
              >
                <Trash2 size={14} />
              </button>
            )}
          </article>
        ))}
      </div>
      {!members.length && <div className="g-empty-small">没有匹配的群友</div>}
      <details className="avatar-field-help">
        <summary>聊天 JSON 如何携带成员头像？</summary>
        <p>
          在 participants 中，与成员 ID 一起提供 avatar（图片地址），或提供
          avatar 对象（base64 与 mime_type）。消息数组也支持
          sender_avatar。分析报告使用 members[].avatar。
        </p>
        <pre>
          {
            '{ "participants": [\n  { "wxid": "成员原始ID", "name": "昵称", "avatar": "https://你的图片地址/头像.jpg" }\n], "messages": [ … ] }'
          }
        </pre>
      </details>
    </>
  );
}
