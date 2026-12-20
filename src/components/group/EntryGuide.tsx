import corgi from '@/assets/group/corgi.webp';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowRight,
  Eye,
  FileJson,
  MessageSquareText,
  Trophy,
  UsersRound,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const questions = [
  '谁是话唠王？',
  '谁和谁偷偷处 CP？',
  '谁是群里的舔狗？',
  '谁又被渣男伤到了？',
  '谁是恋爱脑？',
];

export function EntryGuide({
  open,
  onOpenChange,
  onPreview,
  onImport,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPreview: () => void;
  onImport: () => void;
}) {
  const [greeting, setGreeting] = useState(0);
  const [question, setQuestion] = useState(0);
  useEffect(() => {
    if (!open) return;
    setQuestion(0);
    const timer = setInterval(() => setQuestion(v => (v + 1) % questions.length), 4000);
    return () => clearInterval(timer);
  }, [open]);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const greetings = [
    '本事不大，理群一把好手',
    '消息太多？本柯基帮你划重点！',
    '谁是话唠王？群英榜见！',
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="g-dialog entry-guide welcome-dialog"
        onOpenAutoFocus={event => {
          event.preventDefault();
          titleRef.current?.focus();
        }}
      >
        <DialogHeader className="welcome-header">
          <div className="entry-brand">
            <span className="welcome-brand-dot" aria-hidden="true" />
            <span>李大本事群聊助手bata</span>
            <small>开源群聊分析展示工具</small>
          </div>
          <DialogTitle ref={titleRef} tabIndex={-1}>
            今天群里聊啥了？
          </DialogTitle>
          <DialogDescription>
            将 AI 的微信群聊分析结果，变成一份看得懂的群报。
          </DialogDescription>
        </DialogHeader>
        <div className="welcome-scene">
          <span className="welcome-orbit" aria-hidden="true" />
          <span className="welcome-float welcome-float-report">
            <MessageSquareText size={14} /> 今日群报，出炉！
          </span>
          <span className="welcome-float welcome-float-rank">
            <Trophy size={14} /> {questions[question]}
          </span>
          <button
            type="button"
            className="welcome-mascot"
            aria-label="和柯基打个招呼"
            onClick={() => {
              setGreeting(v => (v + 1) % greetings.length);
              setQuestion(v => (v + 1) % questions.length);
            }}
          >
            <img src={corgi} alt="玩手机的柯基" />
          </button>
          <span key={greeting} className="welcome-greeting" aria-live="polite">
            {greetings[greeting]}
          </span>
        </div>
        <div className="welcome-features" aria-label="产品功能">
          <span>
            <MessageSquareText size={16} />
            <strong>AI 群聊总结</strong>
            <small>话题、热词与高光</small>
          </span>
          <span>
            <UsersRound size={16} />
            <strong>群友性格画像</strong>
            <small>客观 / 毒舌双版本</small>
          </span>
          <span>
            <Trophy size={16} />
            <strong>趣味排行榜</strong>
            <small>话唠、早起、深夜战神</small>
          </span>
        </div>
        <div className="entry-options welcome-options">
          <button
            type="button"
            className="entry-option entry-preview"
            onClick={onPreview}
          >
            <span className="entry-option-icon">
              <Eye size={20} />
            </span>
            <span className="welcome-action-copy">
              <strong>预览示例效果</strong>
              <small>先看看《大明王朝1566》虚构群报</small>
            </span>
            <ArrowRight size={17} />
          </button>
          <button
            type="button"
            className="entry-option entry-import"
            onClick={onImport}
          >
            <span className="entry-option-icon">
              <FileJson size={20} />
            </span>
            <span className="welcome-action-copy">
              <strong>导入我的群聊</strong>
              <small>复制提示词 → AI 分析 → 导入 JSON</small>
            </span>
            <ArrowRight size={17} />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
