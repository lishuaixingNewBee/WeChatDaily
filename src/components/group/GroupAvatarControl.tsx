import corgi from '@/assets/group/corgi.webp';
import { avatarFile } from '@/lib/group/avatarImage';
import { Camera, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';

export function GroupAvatarControl({
  avatar,
  onUpload,
  onToast,
}: {
  avatar: string | null;
  onUpload: (value: string) => void;
  onToast: (text: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const label = avatar ? '更换群头像' : '上传群头像';
  return (
    <div className="group-avatar-control">
      <button
        type="button"
        disabled={busy}
        aria-label={label}
        title={label}
        onClick={() => ref.current?.click()}
      >
        <img
          src={avatar || corgi}
          alt={avatar ? '群头像' : '未设置群头像'}
          onError={e => {
            if (!e.currentTarget.dataset.fallback) {
              e.currentTarget.dataset.fallback = 'true';
              e.currentTarget.src = corgi;
            }
          }}
        />
        <span className="group-avatar-camera">
          {busy ? <Loader2 size={15} className="spin" /> : <Camera size={15} />}
        </span>
      </button>
      <button
        type="button"
        className="group-avatar-label"
        disabled={busy}
        onClick={() => ref.current?.click()}
      >
        {busy ? '处理中…' : label}
      </button>
      <input
        ref={ref}
        type="file"
        className="hidden"
        accept="image/png,image/jpeg,image/webp,image/gif"
        aria-label="群头像图片文件"
        onChange={async e => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          setBusy(true);
          try {
            onUpload(await avatarFile(file));
          } catch (error) {
            onToast(
              error instanceof Error
                ? error.message
                : '图片读取失败，请重新选择。',
            );
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
