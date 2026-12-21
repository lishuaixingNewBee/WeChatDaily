import './AuthorWatermark.css';

export const AUTHOR_WATERMARK = 'Author: Li Pangxing';

export function AuthorWatermark({ className = '' }: { className?: string }) {
  return <span className={`author-watermark ${className}`}>{AUTHOR_WATERMARK}</span>;
}
