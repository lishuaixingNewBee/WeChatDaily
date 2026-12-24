/*! @license QR Code Generator for JavaScript
 * Copyright (c) 2009 Kazuhiko Arase
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import qrcode from 'qrcode-generator';
import corgi from '@/assets/group/corgi.webp';
import { AUTHOR_WATERMARK } from './AuthorWatermark';

const SITE_URL = 'https://gordanlee.cn/ai/WeChatDaily';
const BASE_WIDTH = 720;
const FOOTER_HEIGHT = 116;
const CJK_FONT = '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif';

export function imageExportFooterHeight(width: number) {
  return Math.round(FOOTER_HEIGHT * width / BASE_WIDTH);
}

export async function drawImageExportFooter(ctx: CanvasRenderingContext2D, top: number) {
  const logo = new Image();
  logo.src = corgi;
  await logo.decode();

  const width = ctx.canvas.width;
  const scale = width / BASE_WIDTH;
  const height = imageExportFooterHeight(width);
  const margin = Math.round(24 * scale);
  const qr = qrcode(0, 'M');
  qr.addData(SITE_URL);
  qr.make();
  const modules = qr.getModuleCount();
  const quietZone = 4;
  const moduleSize = Math.max(1, Math.floor((height - Math.round(4 * scale)) / (modules + 2 * quietZone)));
  const qrSize = (modules + 2 * quietZone) * moduleSize;
  const qrX = width - margin - qrSize + quietZone * moduleSize;
  const qrY = top + Math.floor((height - qrSize) / 2) + quietZone * moduleSize;

  ctx.save();
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, top, width, height);
  ctx.fillStyle = '#000';
  for (let row = 0; row < modules; row++) {
    for (let col = 0; col < modules; col++) {
      if (qr.isDark(row, col)) ctx.fillRect(qrX + col * moduleSize, qrY + row * moduleSize, moduleSize, moduleSize);
    }
  }

  const brandScale = scale * 0.9;
  const brandCenter = top + height / 2;
  const logoSize = 60 * brandScale;
  const logoScale = logoSize / Math.max(logo.naturalWidth, logo.naturalHeight);
  const logoWidth = logo.naturalWidth * logoScale;
  const logoHeight = logo.naturalHeight * logoScale;
  ctx.drawImage(logo, margin + (logoSize - logoWidth) / 2, top + (height - logoHeight) / 2, logoWidth, logoHeight);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const textX = margin + logoSize + 16 * brandScale;
  const name = 'Lee大本事群聊助手';
  const titleY = brandCenter - 17 * brandScale;
  ctx.font = `700 ${21 * brandScale}px ${CJK_FONT}`;
  ctx.fillStyle = '#241c35';
  ctx.fillText(name, textX, titleY);
  const betaX = textX + ctx.measureText(name).width + 10 * brandScale;
  ctx.font = `650 ${10 * brandScale}px ${CJK_FONT}`;
  const badgeWidth = ctx.measureText('beta').width + 10 * brandScale;
  ctx.fillStyle = '#f0e9f7';
  ctx.fillRect(betaX, titleY - 12 * brandScale, badgeWidth, 15 * brandScale);
  ctx.fillStyle = '#6b5180';
  ctx.fillText('beta', betaX + 5 * brandScale, titleY - 1 * brandScale);
  ctx.font = `500 ${14 * brandScale}px ${CJK_FONT}`;
  ctx.fillStyle = '#554a63';
  ctx.fillText('本事不大，理群一把好手', textX, brandCenter + 8 * brandScale);
  ctx.font = `400 ${10.5 * brandScale}px ${CJK_FONT}`;
  ctx.fillStyle = '#756b83';
  ctx.fillText(AUTHOR_WATERMARK, textX, brandCenter + 29 * brandScale);
  ctx.restore();
}
