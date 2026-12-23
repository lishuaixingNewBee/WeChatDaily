const fs = require('node:fs');
const path = require('node:path');

function withStartupShell(html) {
  let nonBlocking = html.replace(
    /<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi,
    tag =>
      tag.includes('media=')
        ? tag
        : tag.replace(/>$/, ` media="print" onload="this.media='all'">`),
  );
  const bootstrap = `<script id="skin-bootstrap">(function(){var skin='glass';try{if(localStorage.getItem('lidabenshi-skin')==='comic')skin='comic'}catch(e){}var root=document.documentElement;root.classList.toggle('comic-theme',skin==='comic');root.dataset.skin=skin})()</script>`;
  if (nonBlocking.includes('id="skin-bootstrap"')) {
    nonBlocking = nonBlocking.replace(/<script\b[^>]*id=["']skin-bootstrap["'][^>]*>[\s\S]*?<\/script>/i, bootstrap);
  } else {
    nonBlocking = nonBlocking.replace(
      /<head\b[^>]*>/i,
      tag => `${tag}${bootstrap}`,
    );
  }
  const image = fs
    .readFileSync(
      path.join(__dirname, '../src/assets/group/startup-corgi.webp'),
    )
    .toString('base64');
  const style = `<style id="startup-style">
html,body{margin:0;min-height:100%;background:#faf5e9}
#startup-splash{position:fixed;inset:0;display:grid;place-items:center;padding:24px;background:radial-gradient(circle,#b5a89142 .8px,transparent 1px) 0 0/14px 14px,#faf5e9;color:#2d2935;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;box-sizing:border-box}
.startup-card{width:min(340px,100%);text-align:center;padding:32px 28px;border:2.5px solid #2d2935;border-radius:16px 12px 17px 13px;background:#fffdf7;box-shadow:6px 7px 0 #2d2935;box-sizing:border-box}
.startup-corgi{width:80px;height:106px;object-fit:contain;animation:startup-bob 2.2s ease-in-out infinite}
.startup-card h1{font-size:22px;margin:14px 0 8px;font-weight:850}.startup-card p{font-size:13px;line-height:1.8;color:#706676;margin:0 0 20px}.startup-bar{height:6px;border:1.5px solid #2d2935;background:#f1e6cd;border-radius:5px;overflow:hidden}.startup-bar span{display:block;width:35%;height:100%;border-radius:3px;background:#ffda6a;animation:startup-progress 1.5s ease-in-out infinite}
.startup-card small{display:block;font-size:11px;color:#706676;margin-top:14px}.startup-card button{margin-top:16px;border:2px solid #2d2935;background:#ffda6a;color:#2d2935;border-radius:6px;padding:8px 18px;box-shadow:2px 3px 0 #2d2935;cursor:pointer}.startup-card button[hidden]{display:none}
html:not(.comic-theme),html:not(.comic-theme) body{background:#f3f0fa}
html:not(.comic-theme) #startup-splash{background:radial-gradient(ellipse at 20% 25%,#dfebf8 0,transparent 55%),radial-gradient(ellipse at 85% 80%,#eadcf7 0,transparent 55%),#f5f4fa;color:#554564}
html:not(.comic-theme) .startup-card{border:1px solid #fff;border-radius:28px;background:#ffffffc9;box-shadow:0 20px 70px #82709518}
html:not(.comic-theme) .startup-card h1{font-weight:650}html:not(.comic-theme) .startup-card p{color:#897899}
html:not(.comic-theme) .startup-bar{height:4px;border:0;background:#e9e2f2;border-radius:10px}html:not(.comic-theme) .startup-bar span{border-radius:10px;background:linear-gradient(90deg,#a99ac6,#78669f)}
html:not(.comic-theme) .startup-card small{color:#a092aa}html:not(.comic-theme) .startup-card button{border:1px solid #d7cbe7;background:#fff;color:#786394;border-radius:10px;box-shadow:none}
@keyframes startup-bob{50%{transform:translateY(-6px) rotate(-3deg)}}@keyframes startup-progress{0%{transform:translateX(-110%)}100%{transform:translateX(390%)}}
@media(prefers-reduced-motion:reduce){.startup-corgi,.startup-bar span{animation:none}}
</style>`;
  const help = `<noscript><h1 class="startup-browser-hint">请用浏览器打开群报</h1></noscript>`;
  const loading = `<div id="startup-loading"><h1>今天群里聊啥了？</h1><p id="startup-status" role="status">本事正在整理桌面，马上就好…</p><div class="startup-bar" aria-hidden="true"><span></span></div><button id="startup-retry" type="button" hidden onclick="location.reload()">重新加载</button></div>`;
  const shell = `<div id="startup-splash"><section class="startup-card" aria-label="群聊助手"><img class="startup-corgi" src="data:image/webp;base64,${image}" alt="本事柯基">${help}${loading}<small>李大本事群聊助手bata</small></section></div>`;
  const script = `<script>(function(){var status=document.getElementById('startup-status'),retry=document.getElementById('startup-retry'),root=document.getElementById('root');function message(text){if(document.getElementById('startup-splash')){status.textContent=text;retry.hidden=false}}var slow=setTimeout(function(){message('网络有点慢，本事还在努力加载…')},10000);var timeout=setTimeout(function(){message('加载时间较长，你可以重新试试。')},30000);function failed(event){if(event.target&&(event.target.tagName==='SCRIPT'||event.target.tagName==='LINK'))message('有些资源没加载成功，请重新试试。')}window.addEventListener('error',failed,true);var observer=new MutationObserver(function(){if(!document.getElementById('startup-splash')){clearTimeout(slow);clearTimeout(timeout);window.removeEventListener('error',failed,true);observer.disconnect()}});observer.observe(root,{childList:true,subtree:true})})()</script>`;
  const noScriptStyle = `<noscript><style id="startup-noscript-style">
#startup-loading{display:none}
#startup-splash .startup-corgi{animation:none}
.startup-browser-hint::after{content:"";display:block;width:5em;max-width:85%;height:4px;margin:8px auto 0;border-radius:4px;background:#8a67aa}
html.comic-theme .startup-browser-hint::after{background:#dc9e22}
@media(prefers-reduced-motion:no-preference){
  .startup-browser-hint{animation:startup-hint-lift 1.4s ease-in-out 2}
  .startup-browser-hint::after{animation:startup-hint-stroke 1.4s ease-in-out 2}
}
@keyframes startup-hint-lift{0%,100%{transform:translateY(0)}45%{transform:translateY(-3px)}}
@keyframes startup-hint-stroke{0%{transform:scaleX(.45)}60%{transform:scaleX(1.1)}100%{transform:scaleX(1)}}
</style></noscript>`;
  const existingNoScriptStyle = /<noscript>\s*<style id="startup-noscript-style">[\s\S]*?<\/style>\s*<\/noscript>/;
  nonBlocking = existingNoScriptStyle.test(nonBlocking)
    ? nonBlocking.replace(existingNoScriptStyle, () => noScriptStyle)
    : nonBlocking.replace('</head>', () => noScriptStyle + '</head>');
  // 已带启动页的网页入口也要同步更新，否则会一直沿用旧提示。
  if (nonBlocking.includes('id="startup-splash"')) {
    return nonBlocking.replace(
      /<div id="startup-splash">[\s\S]*?<\/section><\/div><\/div><script>[\s\S]*?<\/script>/,
      () => `${shell}</div>${script}`,
    );
  }
  return nonBlocking
    .replace('</head>', `${style}</head>`)
    .replace(
      /(<div\s+id=["']root["'][^>]*>)[\s\S]*?(<\/div>)/,
      `$1${shell}$2${script}`,
    );
}
module.exports = { withStartupShell };
