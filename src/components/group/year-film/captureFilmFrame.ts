import type { ScenePoster } from './SharePicture';

const frameItems = '.live-bullet, .live-hearts .comic-pop, .ad-snow i, .roof-train, .pa-smile .pa-tile, .festive-lamp';

export function captureFilmFrame({ scene, kind, name, year }: ScenePoster) {
  // Read animation positions before opening the dialog pauses the film.
  const poses = [...scene.querySelectorAll<HTMLElement | SVGElement>(frameItems)].map(item => {
    const style = getComputedStyle(item);
    const translate = style.translate === 'none' ? '' : `translate(${style.translate.trim().split(/\s+/).slice(0, 2).join(',')})`;
    const transform = kind === 'smile' && item.classList.contains('pa-tile') ? '' : style.transform;
    return {
      transform: [translate, transform === 'none' ? '' : transform].filter(Boolean).join(' ') || 'none',
      opacity: kind === 'smile' && item.classList.contains('pa-tile') ? '1' : style.opacity,
    };
  });
  const width = scene.clientWidth;
  const height = Math.max(scene.clientHeight, scene.scrollHeight);
  return async () => {
    const [{ default: render }, { drawImageExportFooter, imageExportFooterHeight }] = await Promise.all([
      import('html2canvas'), import('../imageExportFooter'),
    ]);
    const body = await render(scene, {
      backgroundColor: '#253d3e',
      scale: Math.min(4, Math.max(2, 1080 / width)),
      logging: false,
      useCORS: true,
      imageTimeout: 3000,
      height: kind === 'dinner' ? height : undefined,
      ignoreElements: element => element.matches('.pa-export, .live-like, .cast-static-next, .pa-cast-actions button'),
      onclone: (_doc, copy) => {
        copy.style.setProperty('animation', 'none', 'important');
        if (kind === 'dinner') {
          copy.style.height = height + 'px';
          copy.style.overflow = 'visible';
          copy.scrollTop = 0;
          copy.querySelectorAll<HTMLElement>('.dc-panel').forEach(panel => panel.style.animation = 'none');
        }
        copy.querySelectorAll<HTMLElement | SVGElement>(frameItems).forEach((item, i) => {
          const pose = poses[i];
          if (!pose) return;
          item.style.setProperty('animation', 'none', 'important');
          item.style.setProperty('translate', 'none', 'important');
          item.style.transform = pose.transform;
          item.style.opacity = pose.opacity;
        });
      },
    });
    const canvas = document.createElement('canvas');
    canvas.width = body.width;
    canvas.height = body.height + imageExportFooterHeight(body.width);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法创建图片');
    ctx.drawImage(body, 0, 0);
    await drawImageExportFooter(ctx, body.height);
    body.width = body.height = 1;
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(result =>
      result ? resolve(result) : reject(new Error('图片生成失败')), 'image/png'));
    const subject = { flight: '群友弹幕截屏', smile: '笑脸合影', dinner: '饭局漫画' };
    const title = [name, year, subject[kind]]
      .filter(Boolean).join('-').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_');
    return { file: new File([blob], title + '.png', { type: 'image/png' }), width: canvas.width, height: canvas.height };
  };
}
