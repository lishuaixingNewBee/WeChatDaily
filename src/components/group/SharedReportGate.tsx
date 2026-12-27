import * as Dialog from '@radix-ui/react-dialog';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';
import React, { useRef, useState, type CSSProperties } from 'react';
import './SharedReportGate.css';

const rainAlphabet = '0123456789ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾅﾆﾈﾉ<>+*';
const rainStreams = Array.from({ length: 54 }, (_, index) => {
  const length = 9 + (index * 7 % 15);
  return {
    id: `stream-${index}`,
    style: {
      '--rain-duration': `${7 + index * 31 % 101 / 10}s`,
      '--rain-delay': `-${index * 43 % 153 / 10}s`,
      '--rain-rest': `${index * 37 % 114 - 26}dvh`,
    } as CSSProperties,
    characters: Array.from({ length }, (_, step) =>
      rainAlphabet[(index * 13 + step * 11 + step * step * 3) % rainAlphabet.length],
    ),
  };
});

export function SharedReportGate({ onUnlock, onExit }: {
  onUnlock: () => void;
  onExit: () => void;
}) {
  const [incorrect, setIncorrect] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  return (
    <Dialog.Root open>
      <Dialog.Portal>
        <Dialog.Overlay className="shared-report-overlay">
          <div className="shared-report-rain" aria-hidden="true">
            {rainStreams.map(({ id, style, characters }) => (
              <span key={id} className="shared-report-stream" style={style}>
                {characters.slice(0, -1).join('\n')}{'\n'}
                <b>{characters.at(-1)}</b>
              </span>
            ))}
          </div>
        </Dialog.Overlay>
        <Dialog.Content className="g-dialog shared-report-dialog" onEscapeKeyDown={event => event.preventDefault()}
          onPointerDownOutside={event => event.preventDefault()}
          onOpenAutoFocus={event => {
            if (window.matchMedia('(pointer: coarse)').matches && event.target instanceof HTMLElement) {
              event.preventDefault();
              event.target.focus({ preventScroll: true });
            }
          }}>
          <div className="shared-report-heading">
            <div>
              <DialogTitle>查看群聊报告</DialogTitle>
              <DialogDescription>输入 4 位验证码后，即可查看这份分享报告。</DialogDescription>
            </div>
            <div className="shared-report-dog-frame" aria-hidden="true">
              <div className="shared-report-dog">
                <span className="shared-report-dog-ear" />
                <span className="shared-report-dog-ear shared-report-dog-ear-right" />
                <span className="shared-report-dog-head" />
                <span className="shared-report-dog-muzzle" />
                <span className="shared-report-dog-eye" />
                <span className="shared-report-dog-eye shared-report-dog-eye-right" />
              </div>
            </div>
          </div>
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
              placeholder="输入验证码" required autoComplete="off"
              aria-invalid={incorrect || undefined} aria-describedby={incorrect ? 'shared-report-error' : undefined}
              onChange={() => setIncorrect(false)} />
            {incorrect ? <p id="shared-report-error" role="alert">验证码不正确，请重新输入。</p> : null}
            <div className="shared-report-actions">
              <button type="button" className="g-secondary-button" onClick={onExit}>返回首页</button>
              <button type="submit" className="g-primary-button">查看报告</button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
