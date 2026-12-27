import * as Dialog from '@radix-ui/react-dialog';
import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react';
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
        <Dialog.Content className="shared-report-dialog" onEscapeKeyDown={event => event.preventDefault()}
          onPointerDownOutside={event => event.preventDefault()}>
          <div className="shared-report-heading">
            <div>
              <div className="shared-report-terminal" aria-hidden="true">
                <span className="shared-report-icon"><LockKeyhole size={19} strokeWidth={1.5} /></span>
                <span>WECHATDAILY <i>/</i> ARCHIVE</span>
              </div>
              <Dialog.Title>查看群聊报告</Dialog.Title>
              <Dialog.Description>请输入查看验证码，解锁这份分享群报。</Dialog.Description>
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
              placeholder="输入 4 位验证码" required autoComplete="off"
              aria-invalid={incorrect || undefined} aria-describedby={incorrect ? 'shared-report-error' : undefined}
              onChange={() => setIncorrect(false)} />
            {incorrect ? <p id="shared-report-error" role="alert">验证码不正确，请重新输入。</p> : null}
            <button type="submit" className="shared-report-submit">查看报告 <ArrowRight size={17} aria-hidden="true" /></button>
            <button type="button" className="shared-report-exit" onClick={onExit}><ArrowLeft size={15} aria-hidden="true" /> 返回首页</button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
