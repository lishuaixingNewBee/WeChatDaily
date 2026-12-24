const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const skill = path.resolve(process.argv[2] || path.join(__dirname, '../.agents/skills/wechat-daily'));
const cli = path.join(skill, 'scripts/render_report.cjs');
assert(fs.existsSync(cli), '请先构建 Skill，或传入目录：node tests/skillReport.test.cjs <Skill目录>');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'wechat-daily-test-'));
const sample = JSON.parse(fs.readFileSync(path.join(__dirname, '../examples/相亲相爱一家人.json'), 'utf8'));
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
  const manifest = JSON.parse(fs.readFileSync(path.join(skill, 'references/template-version.json'), 'utf8'));
  assert.deepEqual(info.templateVersion, { sourceCommit: manifest.sourceCommit, sha256: manifest.files['assets/report-template.html'].sha256 });
  assert(html.includes(`<meta name="wechat-template-source-commit" content="${manifest.sourceCommit || 'unknown'}">`));
  assert(html.includes(`<meta name="wechat-template-sha256" content="${info.templateVersion.sha256}">`));
  const appScript = html.match(/<script id="wechat-report-app">([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => new vm.Script(appScript), '内嵌脚本须保持完整有效的 JavaScript');
  assert(!/<script[^>]*\bsrc=/i.test(html));
  assert(!/<link[^>]*rel=["']stylesheet/i.test(html.split('</head>')[0]));
  const payload = html.match(/<script id="wechat-report-data" type="application\/json">([\s\S]*?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(payload), sample);
  assert(!fs.existsSync(output.replace(/\.html$/, '.json')), '网页模式只生成 HTML');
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

  const multi = structuredClone(sample);
  const startDate = sample.period.start;
  const endDate = '2026-12-23';
  multi.extensions = { ...multi.extensions };
  delete multi.extensions.dailyReports;
  multi.period.end = endDate;
  multi.messages.push({ ...multi.messages[0], id: 'coverage-system', memberId: null, replyToMemberId: null, time: endDate + ' 08:00:00', type: 'system', text: '系统提示' });
  fs.writeFileSync(input, JSON.stringify(multi));
  const missingJson = path.join(temp, 'missing-day.json');
  const missingHtml = path.join(temp, 'missing-day.html');
  for (const args of [['check'], ['json', '--output', missingJson], ['render', '--output', missingHtml]]) {
    result = call(...args, '--input', input);
    assert.notEqual(result.status, 0, '多日缺少日报时各交付入口都应失败');
    assert(result.stderr.includes(startDate) && result.stderr.includes(endDate));
  }
  assert(!fs.existsSync(missingJson) && !fs.existsSync(missingHtml));
  const firstDay = { date: startDate, summary: sample.summary, topics: sample.topics, moments: sample.moments, tasks: sample.tasks, hotWords: sample.hotWords, memberProfiles: sample.members.flatMap(member => member.profile ? [member.profile] : []) };
  multi.extensions = { ...multi.extensions, dailyReports: [firstDay] };
  fs.writeFileSync(input, JSON.stringify(multi));
  result = call('check', '--input', input);
  assert.notEqual(result.status, 0);
  assert(result.stderr.includes(endDate));
  multi.extensions.dailyReports.push({ date: endDate, summary: { headline: '当天系统提示', overview: '当天只有一条系统提示。', mood: '', keyTakeaways: [] }, topics: [], moments: [], tasks: [], hotWords: [], memberProfiles: [] });
  multi.messages.push({ ...multi.messages.at(-1), id: 'coverage-undated', time: null });
  multi.analysis.notes.push('有一条系统消息未提供时间，未猜测日期。');
  fs.writeFileSync(input, JSON.stringify(multi));
  result = call('check', '--input', input);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).undatedCount, 1);
  assert(!multi.extensions.dailyReports.some(day => day.date === '2026-12-22'), '没有消息的日期不需要空日报');
  result = call('render', '--input', input, '--output', path.join(temp, 'multi.html'));
  assert.equal(result.status, 0, result.stderr);

  const { parseReportText, REPORT_FILE_LIMIT } = require(path.join(skill, 'scripts/report_runtime.cjs'));
  assert.equal(REPORT_FILE_LIMIT, 10 * 1024 * 1024, '使用网站同一个大小限制');
  const large = structuredClone(sample);
  large.analysis.notes.push('');
  const baseBytes = Buffer.byteLength(JSON.stringify(large), 'utf8');
  large.analysis.notes[large.analysis.notes.length - 1] = '群'.repeat(Math.floor((REPORT_FILE_LIMIT - baseBytes - 128) / 3));
  assert(Buffer.byteLength(JSON.stringify(large, null, 2), 'utf8') > REPORT_FILE_LIMIT, '覆盖格式化后超限的真实边界');
  fs.writeFileSync(input, JSON.stringify(large));
  result = call('check', '--input', input);
  assert.equal(result.status, 0, result.stderr);
  assert(JSON.parse(result.stdout).jsonBytes <= REPORT_FILE_LIMIT);
  const largeJson = path.join(temp, 'large.json');
  result = call('json', '--input', input, '--output', largeJson);
  assert.equal(result.status, 0, result.stderr);
  assert(fs.statSync(largeJson).size <= REPORT_FILE_LIMIT);
  assert.deepEqual(JSON.parse(fs.readFileSync(largeJson, 'utf8')), large);
  assert.doesNotThrow(() => parseReportText(fs.readFileSync(largeJson, 'utf8')));
  result = call('render', '--input', input, '--output', path.join(temp, 'large-web.html'));
  assert.equal(result.status, 0, result.stderr);
  const largeInfo = JSON.parse(result.stdout);
  assert(!fs.existsSync(largeInfo.html.replace(/\.html$/, '.json')));
  const largePayload = fs.readFileSync(largeInfo.html, 'utf8').match(/<script id="wechat-report-data" type="application\/json">([\s\S]*?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(largePayload), JSON.parse(fs.readFileSync(largeJson, 'utf8')));

  const version = JSON.parse(fs.readFileSync(path.join(skill, 'references/template-version.json'), 'utf8'));
  for (const [file, expected] of Object.entries(version.files)) {
    const bytes = fs.readFileSync(path.join(skill, file));
    assert.equal(bytes.length, expected.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected.sha256);
  }
  const template = fs.readFileSync(path.join(skill, 'assets/report-template.html'), 'utf8');
  assert(!/jsx\("span",\{children:"(?:点赞|倒赞)"\}\)/.test(template), '模板须同步为纯图标按钮');
  const damagedSkill = path.join(temp, 'damaged-skill');
  fs.cpSync(skill, damagedSkill, { recursive: true });
  fs.appendFileSync(path.join(damagedSkill, 'assets/report-template.html'), '<!-- mismatched template -->');
  fs.writeFileSync(input, JSON.stringify(sample));
  const damagedOutput = path.join(temp, 'damaged.html');
  result = spawnSync(process.execPath, [path.join(damagedSkill, 'scripts/render_report.cjs'), 'render', '--input', input, '--output', damagedOutput], { encoding: 'utf8' });
  assert.notEqual(result.status, 0, '混用模板和版本清单时须拒绝生成');
  assert(result.stderr.includes('模板与版本清单不一致'));
  assert(!fs.existsSync(damagedOutput) && !fs.existsSync(damagedOutput.replace(/\.html$/, '.json')));
  console.log('Skill 检查通过：完整记录、日期与群 ID、真实证据、多日日报覆盖、最终文件大小、内嵌资源、HTML 转义、模板摘要和文件覆盖保护。');
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
