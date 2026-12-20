import { useCallback, useEffect, useRef, useState } from 'react';

export type ReactionKind = 'like' | 'egg';
const SOUND_KEY = 'lidabenshi-reaction-muted-v1';

/** 音效只由点击触发，使用本地合成音，偏好仅保存在当前会话。 */
export function useReactionSound() {
  const [muted, setMuted] = useState(() => {
    try { return sessionStorage.getItem(SOUND_KEY) === 'true'; }
    catch { return false; }
  });
  const contextRef = useRef<AudioContext | null>(null);
  const sources = useRef(new Set<AudioScheduledSourceNode>());
  const stop = useCallback(() => {
    for (const source of sources.current) {
      try { source.stop(); } catch { /* 已结束的声音无需再次停止。 */ }
      source.disconnect();
    }
    sources.current.clear();
  }, []);
  useEffect(() => () => {
    stop();
    void contextRef.current?.close().catch(() => {});
    contextRef.current = null;
  }, [stop]);
  const toggleMuted = () => {
    const next = !muted;
    setMuted(next);
    if (next) stop();
    try { sessionStorage.setItem(SOUND_KEY, String(next)); } catch { /* 保留当前页面偏好。 */ }
  };
  function play(kind: ReactionKind) {
    stop();
    if (muted) return;
    try {
      const Audio = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) return;
      const context = contextRef.current || new Audio();
      contextRef.current = context;
      void context.resume().catch(() => {});
      const start = context.currentTime + 0.02;
      const track = (source: AudioScheduledSourceNode, nodes: AudioNode[]) => {
        sources.current.add(source);
        source.onended = () => {
          sources.current.delete(source);
          source.disconnect();
          nodes.forEach(node => node.disconnect());
        };
      };
      const tone = (frequency: number, end: number, at: number, duration: number, shape: OscillatorType = 'triangle') => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = shape;
        oscillator.frequency.setValueAtTime(frequency, at);
        oscillator.frequency.exponentialRampToValueAtTime(end, at + duration);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.08, at + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        oscillator.connect(gain).connect(context.destination);
        track(oscillator, [gain]);
        oscillator.start(at);
        oscillator.stop(at + duration);
      };
      const noise = (at: number, duration: number, frequency: number, volume: number) => {
        const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
        const source = context.createBufferSource();
        const filter = context.createBiquadFilter();
        const gain = context.createGain();
        source.buffer = buffer;
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(frequency, at);
        filter.frequency.exponentialRampToValueAtTime(Math.max(80, frequency / 3), at + duration);
        gain.gain.setValueAtTime(volume, at);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        source.connect(filter).connect(gain).connect(context.destination);
        track(source, [filter, gain]);
        source.start(at);
        source.stop(at + duration);
      };
      if (kind === 'like') {
        tone(130, 50, start, 0.3, 'sine');
        [523, 659, 784, 1047].forEach((frequency, i) => tone(frequency, frequency * 1.01, start + 0.12 + i * 0.13, 0.3));
        for (let i = 0; i < 6; i++) noise(start + 0.32 + i * 0.12, 0.09, 2200, 0.065);
      } else {
        for (let i = 0; i < 8; i++) {
          const at = start + i * 0.19;
          noise(at, 0.15, 1600, 0.055);
          noise(at + 0.48, 0.1, 550, 0.07);
          tone(170, 48, at + 0.48, 0.14, 'sawtooth');
        }
      }
    } catch { /* 浏览器禁用音频时仍正常播放视觉效果。 */ }
  }
  return { muted, toggleMuted, play, stop };
}
