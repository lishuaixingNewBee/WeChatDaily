import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, '.agents/skills/wechat-daily');
const output = path.join(root, 'releases/wechat-daily.zip');
const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = (value & 1) ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('._') || ['temp_data', '__pycache__', '.idea', '.DS_Store'].includes(entry.name)) return [];
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(file);
    if (!entry.isFile() || /\.(zip|pyc)$/.test(entry.name)) return [];
    return [file];
  });
}

// 只打包 Skill 源码及资源，不带运行时数据；使用标准 ZIP，Windows/macOS 均可解压。
const names = ['SKILL.md', '.skillignore'];
for (const directory of ['scripts', 'references', 'assets'])
  names.push(...walk(path.join(skill, directory)).map(file => path.relative(skill, file).split(path.sep).join('/')));
names.sort();
const unique = new Set(names);
if (unique.size !== names.length || names.length > 65535) throw new Error('Skill ZIP 文件列表异常');
if (!fs.existsSync(path.join(skill, 'references/template-version.json'))) throw new Error('请先运行 pnpm build:skill 生成同版本的模板资源');

const localRecords = [];
const centralRecords = [];
let offset = 0;
for (const name of names) {
  const data = fs.readFileSync(path.join(skill, name));
  const compressed = deflateRawSync(data);
  const filename = Buffer.from(`wechat-daily/${name}`, 'utf8');
  const crc = crc32(data);
  if (Math.max(data.length, compressed.length, offset) > 0xffffffff || filename.length > 65535) throw new Error('Skill ZIP 超出标准格式上限');
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6);
  local.writeUInt16LE(8, 8);
  // 固定为 ZIP 的基准日期 1980-01-01，避免相同源码每次构建产生不同的安装包。
  local.writeUInt16LE(33, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(compressed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(filename.length, 26);
  localRecords.push(local, filename, compressed);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(33, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(compressed.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(filename.length, 28);
  central.writeUInt32LE(offset, 42);
  centralRecords.push(central, filename);
  offset += local.length + filename.length + compressed.length;
}
const central = Buffer.concat(centralRecords);
if (offset + central.length > 0xffffffff) throw new Error('Skill ZIP 超出标准格式上限');
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(names.length, 8);
end.writeUInt16LE(names.length, 10);
end.writeUInt32LE(central.length, 12);
end.writeUInt32LE(offset, 16);
const archive = Buffer.concat([...localRecords, central, end]);
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output + '.tmp', archive);
fs.renameSync(output + '.tmp', output);
console.log(JSON.stringify({ zip: output, fileCount: names.length, bytes: archive.length, sha256: createHash('sha256').update(archive).digest('hex') }));
