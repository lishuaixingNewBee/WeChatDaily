#!/usr/bin/env node
// 与 WeChatDaily 预编译模板配套；仅访问本地文件，不调用模型或上传报告。
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { parseReportText, externalAIPrompt, REPORT_FILE_LIMIT } = require('./report_runtime.cjs');
const skillRoot = path.resolve(__dirname, '..');
const help = `wechat-daily（需要 Node.js 20.19+）
  node scripts/render_report.cjs prompt --group 群名 --start YYYY-MM-DD [--end YYYY-MM-DD] [--source wechat-cli|file] [--output 提示词.txt]
  node scripts/render_report.cjs check --input 报告.json [--expected-count N] [--group-id ID] [--start YYYY-MM-DD] [--end YYYY-MM-DD]
  node scripts/render_report.cjs render --input 报告.json --output 报告.html [--expected-count N] [--group-id ID] [--start YYYY-MM-DD] [--end YYYY-MM-DD]
  node scripts/render_report.cjs json --input 报告.json --output 报告.json [--expected-count N] [--group-id ID] [--start YYYY-MM-DD] [--end YYYY-MM-DD]
render 同时输出同名 .json；json 只输出可导入 WeChatDaily 的 JSON；已有不同内容的文件不会被覆盖。
`;

function parseArgs(argv) {
  const [command, ...args] = argv;
  if (!command || command === '--help' || command === '-h') return { command: 'help', options: {} };
  if (!['prompt', 'check', 'render', 'json'].includes(command)) throw new Error(`未知命令：${command}`);
  const allowed = new Set(command === 'prompt'
    ? ['group', 'start', 'end', 'source', 'output']
    : ['input', 'output', 'expected-count', 'group-id', 'start', 'end']);
  const options = {};
  for (let i = 0; i < args.length; i += 2) {
    const name = args[i].replace(/^--/, '');
    if (!args[i].startsWith('--') || !allowed.has(name) || !args[i + 1] || args[i + 1].startsWith('--'))
      throw new Error(`无效或缺少值的参数：${args[i]}`);
    if (name in options) throw new Error(`重复参数：${name}`);
    options[name] = args[i + 1];
  }
  return { command, options };
}

function requireOption(options, name) {
  if (!options[name]) throw new Error(`缺少 --${name}`);
  return options[name];
}

function plainJson(text) {
  return text.replace(/^\uFEFF/, '').trim().replace(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i, '$1').trim();
}

function serializeReport(data) {
  const pretty = JSON.stringify(data, null, 2) + '\n';
  if (Buffer.byteLength(pretty, 'utf8') <= REPORT_FILE_LIMIT) return pretty;
  const compact = JSON.stringify(data);
  if (Buffer.byteLength(compact, 'utf8') <= REPORT_FILE_LIMIT) return compact;
  throw new Error('最终 JSON 超过网站的 10 MB 上限，请按日期拆分报告或缩小头像图片。');
}

function validateDailyCoverage(data) {
  const dates = [...new Set(data.messages.flatMap(message => message.time ? [message.time.slice(0, 10)] : []))].sort();
  const multiDay = dates.length > 1 || (data.period.start && data.period.end && data.period.start !== data.period.end);
  if (!multiDay) return;
  const provided = new Set((data.extensions?.dailyReports || []).map(day => day.date));
  const missing = dates.filter(date => !provided.has(date));
  if (missing.length)
    throw new Error(`多日群报缺少以下日期的独立分析：${missing.join('、')}。请基于当天原始记录补齐 extensions.dailyReports，不要补造消息或时间。`);
}

function validate(options) {
  const text = fs.readFileSync(requireOption(options, 'input'), 'utf8');
  const report = parseReportText(text);
  const data = JSON.parse(plainJson(text));
  if (data.schemaVersion !== '2.0.0') throw new Error('Skill 只生成 v2.0.0 数据，请按新版协议填写。');
  if (options['expected-count'] !== undefined) {
    if (!/^\d+$/.test(options['expected-count'])) throw new Error('--expected-count 必须是非负整数');
    if (data.messages.length !== Number(options['expected-count']))
      throw new Error(`完整性检查失败：来源共 ${options['expected-count']} 条，报告含 ${data.messages.length} 条（包括系统消息）。`);
  }
  if (options['group-id'] && data.group.id !== options['group-id']) throw new Error('报告群 ID 与已确认的来源群 ID 不一致。');
  for (const key of ['start', 'end']) {
    if (options[key] && data.period[key] !== options[key]) throw new Error(`报告 period.${key} 与请求日期不一致。`);
  }
  validateDailyCoverage(data);
  return { report, data, json: serializeReport(data) };
}

function ensureAvailable(file, content) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') !== content)
    throw new Error(`输出文件已存在，请换一个文件名：${file}`);
}

function writeFile(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

function readTemplate() {
  const version = JSON.parse(fs.readFileSync(path.join(skillRoot, 'references/template-version.json'), 'utf8'));
  const bytes = fs.readFileSync(path.join(skillRoot, 'assets/report-template.html'));
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const expected = version.files?.['assets/report-template.html'];
  if (version.formatVersion !== 1 || expected?.sha256 !== sha256 || expected?.bytes !== bytes.length)
    throw new Error('模板与版本清单不一致，请从 GitHub main 重新获取完整 Skill 目录。');
  if (version.sourceCommit !== null && !/^[a-f0-9]{40}$/.test(version.sourceCommit))
    throw new Error('模板来源提交无效，请重新获取完整 Skill 目录。');
  return { content: bytes.toString('utf8'), version: { sourceCommit: version.sourceCommit, sha256 } };
}

function run(argv) {
  const { command, options } = parseArgs(argv);
  if (command === 'help') { process.stdout.write(help); return; }
  if (command === 'prompt') {
    const source = options.source || 'wechat-cli';
    if (!['wechat-cli', 'file'].includes(source)) throw new Error('--source 只能为 wechat-cli 或 file');
    const text = externalAIPrompt({ groupName: requireOption(options, 'group'), date: requireOption(options, 'start'), endDate: options.end || options.start, source });
    if (options.output) {
      const file = path.resolve(options.output); ensureAvailable(file, text); writeFile(file, text);
      process.stdout.write(JSON.stringify({ prompt: file }) + '\n');
    } else process.stdout.write(text + '\n');
    return;
  }
  const { report, data, json } = validate(options);
  const info = { groupId: data.group.id, groupName: data.group.name, period: data.period, recordCount: data.messages.length, memberCount: data.members.length, schemaVersion: data.schemaVersion, jsonBytes: Buffer.byteLength(json, 'utf8'), undatedCount: data.messages.filter(message => !message.time).length };
  if (command === 'check') { process.stdout.write(JSON.stringify({ valid: true, ...info }, null, 2) + '\n'); return; }
  if (command === 'json') {
    const output = path.resolve(requireOption(options, 'output'));
    if (path.extname(output).toLowerCase() !== '.json') throw new Error('--output 必须以 .json 结尾');
    ensureAvailable(output, json);
    writeFile(output, json);
    process.stdout.write(JSON.stringify({ valid: true, ...info, json: output, jsonBytes: Buffer.byteLength(json) }, null, 2) + '\n');
    return;
  }
  const output = path.resolve(requireOption(options, 'output'));
  if (path.extname(output).toLowerCase() !== '.html') throw new Error('--output 必须以 .html 结尾');
  const jsonOutput = output.slice(0, -5) + '.json';
  const { content: template, version: templateVersion } = readTemplate();
  const token = '__WECHAT_REPORT_JSON__';
  if (template.split(token).length !== 2) throw new Error('模板数据入口损坏，请重新获取 Skill 包。');
  // 转义 HTML 解析器识别的字符，防止聊天原文闭合 script 标签；文本仍由 React 正常显示。
  const encoded = json.trimEnd().replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const metadata = `<meta name="wechat-template-source-commit" content="${templateVersion.sourceCommit || 'unknown'}"><meta name="wechat-template-sha256" content="${templateVersion.sha256}">`;
  const html = template.replace(token, () => encoded).replace('</head>', () => metadata + '</head>');
  ensureAvailable(output, html); ensureAvailable(jsonOutput, json);
  writeFile(output, html); writeFile(jsonOutput, json);
  process.stdout.write(JSON.stringify({ valid: true, ...info, html: output, json: jsonOutput, htmlBytes: Buffer.byteLength(html), calculatedMessageCount: report.stats.totalMessages, templateVersion }, null, 2) + '\n');
}

try { run(process.argv.slice(2)); }
catch (error) { process.stderr.write(`生成失败：${error.message}\n`); process.exitCode = 1; }
