import { build } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destination = path.resolve(process.argv[2] || path.join(root, '.agents/skills/wechat-daily'));
const buildDir = path.join(root, '.cache/standalone');
const shared = {
  configFile: false,
  root,
  resolve: { alias: { '@': path.join(root, 'src') } },
  logLevel: 'warn',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
};
await build({
  ...shared,
  plugins: [react()],
  build: {
    outDir: path.join(buildDir, 'ui'), emptyOutDir: true, minify: true,
    lib: { entry: path.join(root, 'src/standalone.tsx'), name: 'WeChatDaily', formats: ['iife'], fileName: () => 'report.js', cssFileName: 'report' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
await build({
  ...shared,
  build: {
    outDir: path.join(buildDir, 'runtime'), emptyOutDir: true, minify: true,
    lib: { entry: path.join(root, 'src/lib/group/skillRuntime.ts'), formats: ['cjs'], fileName: () => 'report_runtime.cjs' },
  },
});
const ui = path.join(buildDir, 'ui');
const script = fs.readFileSync(path.join(ui, 'report.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const css = fs.readdirSync(ui).filter(name => name.endsWith('.css')).map(name => fs.readFileSync(path.join(ui, name), 'utf8')).join('\n');
const icon = fs.readFileSync(path.join(root, 'public/favicon.ico')).toString('base64');
const require = createRequire(import.meta.url);
const html = fs.readFileSync(path.join(root, 'scripts/standalone-shell.html'), 'utf8')
  .replace('<!--REPORT_ASSETS-->', () => `<link rel="icon" href="data:image/x-icon;base64,${icon}"><style>${css}</style>`)
  .replace('<!--REPORT_APP-->', () => `<script id="wechat-report-app">${script}</script>`);
fs.mkdirSync(path.join(destination, 'assets'), { recursive: true });
fs.mkdirSync(path.join(destination, 'scripts'), { recursive: true });
fs.mkdirSync(path.join(destination, 'references'), { recursive: true });
fs.writeFileSync(path.join(destination, 'assets/report-template.html'), html);
fs.copyFileSync(path.join(buildDir, 'runtime/report_runtime.cjs'), path.join(destination, 'scripts/report_runtime.cjs'));
const runtime = require(path.join(buildDir, 'runtime/report_runtime.cjs'));
fs.writeFileSync(path.join(destination, 'references/report-schema.json'), JSON.stringify(runtime.analysisJsonSchema, null, 2));
fs.copyFileSync(path.join(root, 'examples/相亲相爱一家人.json'), path.join(destination, 'references/example-report.json'));
let sourceCommit = process.env.WECHAT_BUILD_SOURCE_COMMIT || null;
if (!sourceCommit) {
  try { sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { /* 源码压缩包不一定包含 Git 历史，仍记录产物摘要。 */ }
}
const files = {};
for (const name of ['assets/report-template.html', 'scripts/report_runtime.cjs', 'references/report-schema.json', 'references/example-report.json']) {
  const content = fs.readFileSync(path.join(destination, name));
  files[name] = { bytes: content.length, sha256: createHash('sha256').update(content).digest('hex') };
}
fs.writeFileSync(path.join(destination, 'references/template-version.json'), JSON.stringify({ formatVersion: 1, sourceCommit, files }, null, 2) + '\n');
console.log(`Skill 模板与共用校验器已生成：${destination}`);
