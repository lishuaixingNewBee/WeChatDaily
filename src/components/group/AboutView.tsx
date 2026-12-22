import corgiSupport from '@/assets/group/corgi-support.webp';
import douyinFollow from '@/assets/group/douyin-follow.webp';
import supportQR from '@/assets/group/support-qr.webp';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ArrowUpRight, Github, Heart, ScanLine, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ProjectSiteLink } from './ProjectSiteLink';
import './AboutCompact.css';

export function AboutView() {
  const [qr, setQR] = useState<'support' | 'douyin' | null>(null);
  const isDouyin = qr === 'douyin';
  return (
    <section className="about-view">
      <div className="about-heading">
        <span className="about-heart">
          <Heart size={19} />
        </span>
        <div>
          <h1>关于我们</h1>
          <p>一点本事，一点热爱。</p>
        </div>
      </div>
      <div className="g-panel about-card">
        <div className="about-copy">
          <span className="about-eyebrow">
            <Sparkles size={14} /> 群聊有本事
          </span>
          <div className="about-product-title">
            <h2>李大本事群聊助手</h2>
            <div className="about-title-tags">
              <span className="about-bata">bata</span>
              <ProjectSiteLink className="about-latest-version">
                <span className="release-charm">
                  <Sparkles size={13} aria-hidden="true" />
                  获取最新版本 <ArrowUpRight size={11} aria-hidden="true" />
                </span>
              </ProjectSiteLink>
            </div>
          </div>
          <h3>本事不大，理群一把好手</h3>
          <p>
            消息太多，来不及爬楼？让本事帮你捡起话题、记住高光，看看今天谁又把群聊整活了。
          </p>
          <div className="about-feature-tags">
            {['三分钟读群报', '群友小档案', '今日群英榜'].map((text, i) => (
              <span className={`color-tag tag-color-${i + 1}`} key={text}>
                {text}
              </span>
            ))}
          </div>
        </div>
        <div className="about-links">
          <a
            className="about-github"
            href="https://github.com/lishuaixingNewBee/WeChatDaily"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="about-github-icon">
              <Github size={23} />
            </span>
            <span>
              <strong>去 GitHub 逛逛</strong>
              <small>lishuaixingNewBee / WeChatDaily</small>
            </span>
            <ArrowUpRight size={18} />
          </a>
          <button
            type="button"
            className="about-douyin"
            onClick={() => setQR('douyin')}
            aria-label="放大抖音关注码"
          >
            <img src={douyinFollow} alt="抖音关注码缩略图" />
            <span>
              <strong>关注我们的抖音</strong>
              <small>抖音扫一扫，和本事一起整活。</small>
              <span>
                点击放大关注码 <ScanLine size={12} />
              </span>
            </span>
            <ArrowUpRight size={17} />
          </button>
        </div>
        <div className="about-mascot-area">
          <div className="about-mascot-stage">
            <span className="about-speech">
              V我50<span>汪！</span>
            </span>
            <button
              type="button"
              className="about-corgi-button"
              onClick={() => setQR('support')}
              aria-label="放大柯基手中的二维码"
            >
              <img
                className="about-corgi"
                src={corgiSupport}
                width={427}
                height={600}
                alt="本事柯基举着V我50二维码，点击放大"
              />
            </button>
          </div>
          <button
            type="button"
            className="about-zoom"
            onClick={() => setQR('support')}
          >
            <ScanLine size={15} /> 放大二维码 <ArrowUpRight size={13} />
          </button>
        </div>
        <div className="about-note">
          <Heart size={14} />
          <p>如果本事帮上了忙，欢迎给这只柯基投喂一点灵感。</p>
        </div>
      </div>
      <div className="about-footer">
        <span>今天群里聊啥了？</span>
        <span>让本事陪你一起看看。</span>
      </div>
      <Dialog
        open={qr !== null}
        onOpenChange={open => {
          if (!open) setQR(null);
        }}
      >
        <DialogContent
          className={`g-dialog about-qr-dialog ${isDouyin ? 'about-douyin-dialog' : ''}`}
        >
          <DialogHeader>
            <DialogTitle>{isDouyin ? '关注我们的抖音' : 'V我50'}</DialogTitle>
            <DialogDescription>
              {isDouyin
                ? '抖音扫一扫，和本事一起整活。'
                : '给本事柯基投喂一点灵感。汪！'}
            </DialogDescription>
          </DialogHeader>
          <img
            src={isDouyin ? douyinFollow : supportQR}
            alt={isDouyin ? '完整抖音关注码' : '原尺寸 V我50二维码'}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
