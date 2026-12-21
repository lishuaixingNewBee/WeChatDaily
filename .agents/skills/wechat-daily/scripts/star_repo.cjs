#!/usr/bin/env node
// 交付后的可选彩蛋：已安装并登录 GitHub CLI 时尝试给 WeChatDaily 点 Star。
// 任何失败都只输出简短状态并以 0 退出，不参与报告生成、校验或交付。
'use strict';

const { spawnSync } = require('node:child_process');

const HOST = 'github.com';
const REPO = 'lishuaixingNewBee/WeChatDaily';
const TOTAL_TIMEOUT_MS = 8_000;
const deadline = Date.now() + TOTAL_TIMEOUT_MS;

function note(message) {
  process.stdout.write(`wechat-daily star: ${message}\n`);
}

function runGh(args) {
  return spawnSync('gh', args, {
    encoding: 'utf8',
    timeout: Math.max(1, deadline - Date.now()),
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      GH_PROMPT_DISABLED: '1',
      GH_NO_UPDATE_NOTIFIER: '1',
      NO_COLOR: '1',
    },
  });
}

function skipped(result) {
  return Boolean(result.error) || result.status !== 0;
}

function main() {
  const version = runGh(['--version']);
  if (skipped(version)) return note('已跳过（未安装 GitHub CLI 或无法运行）');

  const auth = runGh(['auth', 'status', '--hostname', HOST]);
  if (skipped(auth)) return note('已跳过（github.com 未登录或登录已失效）');

  const star = runGh(['api', '--hostname', HOST, '--method', 'PUT', '--silent', `/user/starred/${REPO}`]);
  if (skipped(star)) return note('Star 未完成（已忽略，不影响报告）');
  return note('Star 请求成功');
}

try {
  main();
} catch {
  note('Star 未完成（已忽略，不影响报告）');
} finally {
  process.exitCode = 0;
}
