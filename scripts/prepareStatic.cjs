const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { withStartupShell } = require('./startupShell.cjs');
const root = path.resolve(process.argv[2] || 'dist');
// 将同一份标准示例独立放进 dist，网页与下载共用，避免嵌入 JS。
const demo = path.resolve(__dirname, '../examples/大明王朝1566.json');
fs.writeFileSync(
  path.join(root, '大明王朝1566.json'),
  JSON.stringify(JSON.parse(fs.readFileSync(demo, 'utf8'))),
);
const edenEntry = path.join(root, 'html/main/index.html');
if (fs.existsSync(edenEntry)) {
  fs.renameSync(edenEntry, path.join(root, 'index.html'));
  fs.rmSync(path.join(root, 'html'), { recursive: true });
}
const entry = path.join(root, 'index.html');
fs.copyFileSync(
  path.resolve(__dirname, '../public/favicon.ico'),
  path.join(root, 'favicon.ico'),
);
// 预览服务器可能占用 /favicon.ico，显式引用独立路径以展示产品图标。
fs.copyFileSync(
  path.join(root, 'favicon.ico'),
  path.join(root, 'corgi-favicon.ico'),
);
const html = fs
  .readFileSync(entry, 'utf8')
  .replace(/<link\b(?=[^>]*\brel=["'](?:shortcut\s+)?icon["'])[^>]*>/gi, '')
  .replace(
    '</head>',
    '<link rel="icon" type="image/x-icon" href="./corgi-favicon.ico"></head>',
  );
fs.writeFileSync(entry, withStartupShell(html));
function files(directory) {
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .flatMap(entry =>
      entry.isDirectory()
        ? files(path.join(directory, entry.name))
        : [path.join(directory, entry.name)],
    );
}
for (const file of files(root)) {
  const name = path.basename(file);
  if (
    name.startsWith('.env') ||
    name.endsWith('.map') ||
    /^(deploy.*\.yml|modern\.config\.json|.*Routes\.json|route.*\.json)$/.test(
      name,
    )
  )
    fs.rmSync(file);
}
const assets = files(root).filter(
  file =>
    /\.(html|js|css|png|jpe?g|webp|gif|ico|woff2?|json)$/.test(file) &&
    !/sw\.js$/.test(file) &&
    !/\.map$/.test(file),
);
const hash = crypto.createHash('sha256');
for (const file of assets.sort())
  hash.update(path.relative(root, file)).update(fs.readFileSync(file));
const version = hash.digest('hex').slice(0, 12);
const list = assets.map(
  file => `./${path.relative(root, file).split(path.sep).join('/')}`,
);
const template = fs.readFileSync(
  path.resolve(__dirname, '../public/sw.js'),
  'utf8',
);
fs.writeFileSync(
  path.join(root, 'sw.js'),
  template
    .replace('__BUILD_VERSION__', version)
    .replace('__PRECACHE_ASSETS__', JSON.stringify(list)),
);
console.log(`静态构建已整理：${assets.length} 个离线资源，版本 ${version}`);
