export async function avatarFile(file: File): Promise<string> {
  if (
    !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)
  )
    throw new Error('请选择 JPG、PNG、WebP 或 GIF 图片。');
  if (file.size > 5 * 1024 * 1024) throw new Error('头像图片最大支持 5 MB。');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('当前浏览器无法处理图片。');
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 128, 128);
    ctx.drawImage(
      image,
      (image.naturalWidth - size) / 2,
      (image.naturalHeight - size) / 2,
      size,
      size,
      0,
      0,
      128,
      128,
    );
    return canvas.toDataURL('image/webp', 0.84);
  } catch (e) {
    throw e instanceof Error && e.message.includes('当前浏览器')
      ? e
      : new Error('这张图片无法读取，请换一张 JPG 或 PNG。');
  } finally {
    URL.revokeObjectURL(url);
  }
}
