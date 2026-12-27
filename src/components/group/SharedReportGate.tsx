import * as Dialog from '@radix-ui/react-dialog';
import { LockKeyhole } from 'lucide-react';
import { useRef, useState } from 'react';
import './SharedReportGate.css';

export function SharedReportGate({ onUnlock, onExit }: {
  onUnlock: () => void;
  onExit: () => void;
}) {
  const [incorrect, setIncorrect] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  return (
    <Dialog.Root open>
      <Dialog.Portal>
        <Dialog.Overlay className="shared-report-overlay" />
        <Dialog.Content className="shared-report-dialog" onEscapeKeyDown={event => event.preventDefault()}
          onPointerDownOutside={event => event.preventDefault()}>
          <span className="shared-report-icon" aria-hidden="true"><LockKeyhole size={22} /></span>
          <Dialog.Title>查看群聊报告</Dialog.Title>
          <Dialog.Description>请输入查看验证码，解锁这份分享群报。</Dialog.Description>
          <form onSubmit={event => {
            event.preventDefault();
            if (field.current?.value.trim() === '0796') onUnlock();
            else {
              setIncorrect(true);
              field.current?.select();
            }
          }}>
            <label htmlFor="shared-report-code">查看验证码</label>
            <input id="shared-report-code" ref={field} type="password" inputMode="numeric" maxLength={4}
              placeholder="输入 4 位验证码" required autoComplete="off"
              aria-invalid={incorrect || undefined} aria-describedby={incorrect ? 'shared-report-error' : undefined}
              onChange={() => setIncorrect(false)} />
            {incorrect && <p id="shared-report-error" role="alert">验证码不正确，请重新输入。</p>}
            <button type="submit" className="g-primary-button">查看报告</button>
            <button type="button" className="shared-report-exit" onClick={onExit}>返回首页</button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
