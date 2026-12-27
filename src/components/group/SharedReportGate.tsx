import * as Dialog from '@radix-ui/react-dialog';
import { DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import React, { useRef, useState, type CSSProperties } from 'react';
import './SharedReportGate.css';

const rainAlphabet = '0123456789ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾅﾆﾈﾉ<>+*';
const codeSlots = [1, 2, 3, 4];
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
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const field = useRef<HTMLInputElement>(null);
  return (
    <Dialog.Root open onOpenChange={open => { if (!open) onExit(); }}>
        <DialogContent className="g-dialog shared-report-dialog"
          onOpenAutoFocus={event => {
            if (window.matchMedia('(pointer: coarse)').matches && event.target instanceof HTMLElement) {
              event.preventDefault();
              event.target.focus({ preventScroll: true });
            }
          }}
          overlayContent={(
          <div className="shared-report-rain" aria-hidden="true">
            {rainStreams.map(({ id, style, characters }) => (
              <span key={id} className="shared-report-stream" style={style}>
                {characters.slice(0, -1).join('\n')}{'\n'}
                <b>{characters.at(-1)}</b>
              </span>
            ))}
          </div>
          )}>
          <div className="shared-report-heading">
            <div>
              <DialogTitle>查看群聊报告</DialogTitle>
              <DialogDescription>输入 4 位验证码后，即可查看这份分享报告。</DialogDescription>
            </div>
            <div className="shared-report-dog-frame" aria-hidden="true">
              <div className="shared-report-dog" data-covering={code.length > 0}>
                <span className="shared-report-dog-ear" />
                <span className="shared-report-dog-ear shared-report-dog-ear-right" />
                <span className="shared-report-dog-head" />
                <span className="shared-report-dog-muzzle" />
                <span className="shared-report-dog-eye" />
                <span className="shared-report-dog-eye shared-report-dog-eye-right" />
                <span className="shared-report-dog-paw" />
                <span className="shared-report-dog-paw shared-report-dog-paw-right" />
              </div>
            </div>
          </div>
          <form onSubmit={event => {
            event.preventDefault();
            if (code.length !== codeSlots.length) {
              setError('请输入完整的 4 位验证码。');
              field.current?.focus();
              return;
            }
            if (field.current?.value.trim() === '0796') onUnlock();
            else {
              setError('验证码不正确，请重新输入。');
              field.current?.select();
            }
          }}>
            <label htmlFor="shared-report-code">查看验证码</label>
            <div className="shared-report-code" data-invalid={!!error}>
              <input id="shared-report-code" ref={field} type="password" inputMode="numeric" required
                autoComplete="off" value={code}
                aria-invalid={error ? true : undefined} aria-describedby={error ? 'shared-report-error' : undefined}
                onChange={event => {
                  setCode(event.target.value.replace(/[^0-9]/g, '').slice(0, codeSlots.length));
                  setError('');
                }} />
              {codeSlots.map(slot => (
                <span key={slot} className="shared-report-code-slot" aria-hidden="true"
                  data-active={slot === Math.min(code.length + 1, codeSlots.length)}>
                  {slot <= code.length ? '•' : ''}
                </span>
              ))}
            </div>
            {error ? <p id="shared-report-error" role="alert">{error}</p> : null}
            <div className="shared-report-actions">
              <button type="button" className="g-secondary-button" onClick={onExit}>返回首页</button>
              <button type="submit" className="g-primary-button">查看报告</button>
            </div>
          </form>
        </DialogContent>
    </Dialog.Root>
  );
}
