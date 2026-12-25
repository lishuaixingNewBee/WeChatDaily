import type { ScenePoster } from './SharePicture';

const frameItems = '.live-bullet, .live-hearts .comic-pop, .ad-snow i, .roof-train, .pa-smile .pa-tile, .festive-lamp';

export function captureFilmFrame({ scene, kind, name, year }: ScenePoster) {
  // The live parade is a snapshot; the portrait mosaic is always fully assembled.
  const coasterPoses = [...scene.querySelectorAll('.valley-car')].map(car => car.getAttribute('transform'));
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
  const height = kind === 'dinner' ? Math.max(scene.clientHeight, scene.scrollHeight) : scene.clientHeight;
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
      width,
      height,
      onclone: (doc, copy) => {
        // Freeze the export copy before html2canvas measures it. Removing a
        // button would reflow the comic footer and shift adjacent panels.
        copy.dataset.exportFrame = '';
        const style = doc.createElement('style');
        style.textContent = `
          [data-export-frame], [data-export-frame] *,
          [data-export-frame] *::before, [data-export-frame] *::after {
            animation: none !important;
            transition: none !important;
          }
          [data-export-frame] :is(.pa-export, .live-like, .cast-static-next, .pa-cast-actions button) {
            visibility: hidden !important;
          }
          [data-export-frame].dinner-comic .dc-panel {
            opacity: 1 !important;
            transform: none !important;
          }
          [data-export-frame].dinner-comic .dc-lines span {
            position: relative;
            top: -.17em;
          }`;
        doc.head.append(style);
        if (kind === 'dinner') {
          copy.style.height = `${height}px`;
          copy.style.overflow = 'clip';
          copy.scrollTop = 0;
        }
        copy.querySelectorAll('.valley-car').forEach((car, i) => {
          const pose = coasterPoses[i];
          if (pose) car.setAttribute('transform', pose);
        });
        copy.querySelectorAll<HTMLElement | SVGElement>(frameItems).forEach((item, i) => {
          const pose = poses[i];
          if (!pose) return;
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
    const subject = { flight: '群友弹幕截屏', smile: '群友合影', dinner: '饭局漫画' };
    const title = [name, year, subject[kind]]
      .filter(Boolean).join('-').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_');
    return { file: new File([blob], title + '.png', { type: 'image/png' }), width: canvas.width, height: canvas.height };
  };
}
