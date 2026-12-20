const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const vm = require('node:vm');
const skill = path.resolve(process.argv[2] || path.join(__dirname, '../.agents/skills/wechat-daily'));
const cli = path.join(skill, 'scripts/render_report.cjs');
assert(fs.existsSync(cli), '请先构建 Skill，或传入目录：node tests/skillReport.test.cjs <Skill目录>');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'wechat-daily-test-'));
const sample = JSON.parse(fs.readFileSync(path.join(__dirname, '../examples/大明王朝1566.json'), 'utf8'));
const input = path.join(temp, 'source.json');
const output = path.join(temp, 'report.html');
function call(...args) { return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' }); }
try {
  fs.writeFileSync(input, JSON.stringify(sample));
  let result = call('render', '--input', input, '--output', output, '--expected-count', String(sample.messages.length), '--group-id', sample.group.id, '--start', sample.period.start, '--end', sample.period.end);
  assert.equal(result.status, 0, result.stderr);
  const info = JSON.parse(result.stdout);
  assert.equal(info.recordCount, sample.messages.length);
  const html = fs.readFileSync(output, 'utf8');
  const appScript = html.match(/<script id="wechat-report-app">([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => new vm.Script(appScript), '内嵌脚本须保持完整有效的 JavaScript');
  assert(!/<script[^>]*\bsrc=/i.test(html));
  assert(!/<link[^>]*rel=["']stylesheet/i.test(html.split('</head>')[0]));
  const payload = html.match(/<script id="wechat-report-data" type="application\/json">([\s\S]*?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(payload), sample);
  assert.deepEqual(JSON.parse(fs.readFileSync(info.json, 'utf8')), sample);
  const jsonOnly = path.join(temp, 'import-to-wechatdaily.json');
  result = call('json', '--input', input, '--output', jsonOnly, '--expected-count', String(sample.messages.length), '--group-id', sample.group.id, '--start', sample.period.start, '--end', sample.period.end);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).valid, true);
  assert.deepEqual(JSON.parse(fs.readFileSync(jsonOnly, 'utf8')), sample);
  assert(!fs.existsSync(jsonOnly.replace(/\.json$/, '.html')));
  assert.notEqual(call('json', '--input', input, '--output', path.join(temp, 'wrong.html')).status, 0);
  for (const args of [
    ['--expected-count', String(sample.messages.length - 1)],
    ['--group-id', 'wrong-group'],
    ['--start', '2026-12-17'],
  ]) {
    result = call('render', '--input', input, '--output', path.join(temp, 'invalid.html'), ...args);
    assert.notEqual(result.status, 0);
    assert(!fs.existsSync(path.join(temp, 'invalid.html')));
  }
  const missingEvidence = structuredClone(sample);
  missingEvidence.summary.keyTakeaways[0].evidenceIds = ['does-not-exist'];
  fs.writeFileSync(input, JSON.stringify(missingEvidence));
  assert.notEqual(call('check', '--input', input).status, 0);
  const attack = structuredClone(sample);
  const injected = '</script><script>globalThis.wechatInjected=true</script> [ph_real_name_1_ph] $&';
  attack.messages[0].text += injected;
  fs.writeFileSync(input, JSON.stringify(attack));
  const escapedOutput = path.join(temp, 'escaped.html');
  result = call('render', '--input', input, '--output', escapedOutput);
  assert.equal(result.status, 0, result.stderr);
  const escaped = fs.readFileSync(escapedOutput, 'utf8');
  assert(!escaped.includes(injected));
  const escapedPayload = escaped.match(/<script id="wechat-report-data" type="application\/json">([\s\S]*?)<\/script>/)[1];
  assert.equal(JSON.parse(escapedPayload).messages[0].text, attack.messages[0].text);
  result = call('render', '--input', input, '--output', output);
  assert.notEqual(result.status, 0, '不得覆盖已有的不同报告');
  result = call('prompt', '--group', '相亲相爱一家人', '--start', '2026-12-18', '--source', 'file');
  assert.equal(result.status, 0, result.stderr);
  assert(result.stdout.includes('相亲相爱一家人'));
  assert(result.stdout.includes('2026/12/18'));
  result = call('prompt', '--group', '相亲相爱一家人', '--start', '2026-12-18', '--source', 'wechat-cli');
  assert.equal(result.status, 0, result.stderr);
  assert(result.stdout.includes('wechat-cli'));
  console.log('Skill 检查通过：完整记录、日期与群 ID、真实证据、内嵌资源、HTML 转义和文件覆盖保护。');
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
