#!/usr/bin/env node
'use strict';

// Fetch one WeChat group's messages through the cross-platform wechat-cli and
// normalize them into a compact source file for the AI analysis step.
// Read-only: only calls wechat-cli contacts / members / history.

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const MAX_MESSAGES = 20000;
const HELP = `wechat-daily / wechat-cli 取数（需要 Node.js 20.19+ 和 wechat-cli）
  node scripts/fetch_wechat_cli.cjs fetch --group 群名 --start YYYY-MM-DD [--end YYYY-MM-DD] \\
       --output temp_data/wechat-source.json [--group-id chatroomId] [--limit 20001] [--cli wechat-cli]

需要 wechat-cli 已经安装并完成 wechat-cli init（读取本机微信数据库，不会上传数据）。
--group-id 可在同名群聊时明确指定；--cli 可指定 wechat-cli 的可执行文件路径。
`;

class UserError extends Error {
  constructor(message, exitCode = 1) {
    super(message);
    this.exitCode = exitCode;
  }
}

function parseArgs(argv) {
  if (argv.length === 0 || argv.includes('--help') || argv.includes('-h')) {
    return { command: 'help', options: {} };
  }
  const [command, ...rest] = argv;
  if (command !== 'fetch') throw new UserError(`未知命令：${command}。只支持 fetch。`);
  const allowed = new Set(['group', 'group-id', 'start', 'end', 'output', 'limit', 'cli']);
  const options = {};
  for (let i = 0; i < rest.length; i += 2) {
    const flag = rest[i];
    if (!flag || !flag.startsWith('--')) throw new UserError(`无法识别的参数：${flag}`);
    const name = flag.slice(2);
    if (!allowed.has(name)) throw new UserError(`未知参数：${flag}`);
    if (!rest[i + 1] || rest[i + 1].startsWith('--')) throw new UserError(`缺少参数值：${flag}`);
    if (name in options) throw new UserError(`重复参数：${flag}`);
    options[name] = rest[i + 1];
  }
  return { command, options };
}

function requireOption(options, name) {
  if (!options[name]) throw new UserError(`缺少 --${name}`);
  return options[name];
}

function validateDate(value, label) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new UserError(`${label} 应为 YYYY-MM-DD`);
  const date = new Date(`${value}T00:00:00Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  )
    throw new UserError(`${label} 不是有效日期：${value}`);
  return value;
}

function callCli(cli, args) {
  const result = spawnSync(cli, args, {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    timeout: 180000,
    windowsHide: true,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
  });
  if (result.error) {
    if (result.error.code === 'ENOENT')
      throw new UserError(
        `找不到 wechat-cli。请先安装：Windows 用 pip install wechat-cli，macOS 可 npm install -g @canghe_ai/wechat-cli（或 pip install wechat-cli）；` +
          `并确认 wechat-cli 在 PATH 中，或用 --cli 指定路径。详见 https://github.com/huohuoer/wechat-cli`,
      );
    throw new UserError(`无法运行 wechat-cli：${result.error.message}`);
  }
  if (result.status !== 0) {
    const detail = String(result.stderr || result.stdout || '').trim();
    throw new UserError(
      `wechat-cli ${args[0]} 执行失败（退出码 ${result.status}）${detail ? `：\n${detail}` : ''}\n` +
        '首次使用请确认微信正在运行，并在有足够权限的终端完成 wechat-cli init；也可以上传聊天记录 JSON。',
    );
  }
  return String(result.stdout || '').trim();
}

function parseJson(text, command) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    const start = text.search(/[\[{]/);
    if (start >= 0) {
      try {
        return JSON.parse(text.slice(start));
      } catch {
        /* fall through */
      }
    }
    throw new UserError(`wechat-cli ${command} 返回了无法解析的 JSON：${text.slice(0, 200)}`);
  }
}

function jsonFromCli(cli, args) {
  return parseJson(callCli(cli, args), args[0]);
}

function displayNameOf(value) {
  return String(
    value?.remark ||
      value?.nick_name ||
      value?.display_name ||
      value?.chat ||
      value?.name ||
      '',
  ).trim();
}

function candidateOfContact(contact) {
  return {
    username: String(contact.username || ''),
    name: displayNameOf(contact) || String(contact.username || ''),
  };
}

function dedupeCandidates(candidates) {
  const map = new Map();
  for (const candidate of candidates) {
    if (!candidate.username) continue;
    if (!map.has(candidate.username)) map.set(candidate.username, candidate);
  }
  return [...map.values()];
}

function candidateListMessage(candidates) {
  return candidates
    .map(
      candidate =>
        `- ${candidate.name}（群 ID：${candidate.username}）`,
    )
    .join('\n');
}

// Resolve a group name to its chatroom username. Never guess when several
// groups match; the caller must pass --group-id after asking the user.
function resolveGroup(cli, groupName, groupId) {
  if (groupId) return { username: groupId, name: groupName };

  const contacts = jsonFromCli(cli, [
    'contacts',
    '--query',
    groupName,
    '--limit',
    '200',
    '--format',
    'json',
  ]);
  const contactRows = Array.isArray(contacts) ? contacts : [];
  let candidates = dedupeCandidates(
    contactRows
      .filter(
        row =>
          row &&
          typeof row.username === 'string' &&
          row.username.endsWith('@chatroom'),
      )
      .map(candidateOfContact),
  );

  const normalize = value => String(value).trim().toLocaleLowerCase();
  let exact = candidates.filter(
    candidate =>
      normalize(candidate.name) === normalize(groupName) ||
      candidate.username === groupName,
  );

  // Some accounts keep group chats outside the normal contact search path;
  // fall back to recent sessions, still requiring an exact group name.
  if (!exact.length) {
    try {
      const sessions = jsonFromCli(cli, [
        'sessions',
        '--limit',
        '500',
        '--format',
        'json',
      ]);
      const sessionRows = Array.isArray(sessions) ? sessions : [];
      const sessionCandidates = dedupeCandidates(
        sessionRows
          .filter(
            row =>
              row &&
              row.is_group === true &&
              typeof row.username === 'string' &&
              row.username.endsWith('@chatroom'),
          )
          .map(candidateOfContact),
      );
      candidates = dedupeCandidates([...candidates, ...sessionCandidates]);
      exact = sessionCandidates.filter(
        candidate => normalize(candidate.name) === normalize(groupName),
      );
    } catch {
      /* sessions is an optional fallback; contact search errors stand below. */
    }
  }

  if (exact.length === 1) return { username: exact[0].username, name: exact[0].name };
  if (exact.length > 1)
    throw new UserError(
      `找到多个同名微信群，请确认后在命令中加 --group-id：\n${candidateListMessage(exact)}`,
      2,
    );
  if (candidates.length)
    throw new UserError(
      `没有找到名字完全匹配「${groupName}」的群聊。相近的群：\n${candidateListMessage(candidates)}\n` +
        '请向用户确认群名，或带上对应的 --group-id 重试。',
      2,
    );
  throw new UserError(
    `找不到微信群「${groupName}」。请核对群名；也可以先用 wechat-cli sessions --format json 查看。`,
  );
}

function memberRecord(raw, index) {
  const name =
    String(raw?.display_name || raw?.remark || raw?.nick_name || raw?.username || '').trim() ||
    `群友 ${index + 1}`;
  return {
    id: `m${String(index + 1).padStart(3, '0')}`,
    name,
  };
}

function classifyMessageType(text) {
  if (/^\[图片\]/.test(text)) return 'image';
  if (/^\[表情\]/.test(text)) return 'emoji';
  if (/^\[视频\]/.test(text)) return 'video';
  if (/^\[位置\]/.test(text)) return 'location';
  if (/^\[(链接|小程序|链接\/文件)\]/.test(text)) return 'share';
  if (/^\[(语音|文件|通话|名片)\]/.test(text)) return 'other';
  if (/\n {2}↳ /.test(text)) return 'reply';
  return 'text';
}

function splitSender(rest, namesByLength) {
  for (const name of namesByLength) {
    const prefix = `${name}: `;
    if (rest.startsWith(prefix))
      return { sender: name, text: rest.slice(prefix.length) };
  }
  const separator = rest.indexOf(': ');
  if (separator > 0 && separator <= 40) {
    return { sender: rest.slice(0, separator), text: rest.slice(separator + 2) };
  }
  return { sender: null, text: rest };
}

/**
 * Turn wechat-cli's formatted history strings into a normalized source file.
 * `wechat-cli history` returns display strings (not structured rows), so this
 * is intentionally heuristic and records its uncertainty in warnings.
 */
function normalizeSource({ group, period, membersPayload, historyPayload }) {
  const warnings = [];
  const members = (Array.isArray(membersPayload?.members) ? membersPayload.members : []).map(
    memberRecord,
  );
  const memberCountFromCli = Number(membersPayload?.member_count);

  const nameCounts = new Map();
  for (const member of members) {
    nameCounts.set(member.name, (nameCounts.get(member.name) || 0) + 1);
  }
  for (const [name, count] of nameCounts) {
    if (count > 1)
      warnings.push(
        `微信群成员中有 ${count} 位显示名相同（${name}）。wechat-cli 的 history 文本只含显示名，无法区分这些同名成员的消息归属；相关消息的 memberId 留空。`,
      );
  }

  const nameToMember = new Map();
  for (const member of members) {
    if ((nameCounts.get(member.name) || 0) === 1) nameToMember.set(member.name, member.id);
  }
  const namesByLength = [...nameToMember.keys()].sort((a, b) => b.length - a.length);

  const rawMessages = Array.isArray(historyPayload?.messages)
    ? historyPayload.messages
    : [];
  const extraNames = new Map();
  let nextExtraId = 0;
  const messages = [];

  for (let index = 0; index < rawMessages.length; index += 1) {
    const raw = rawMessages[index];
    if (typeof raw !== 'string') {
      warnings.push(`第 ${index + 1} 条记录不是字符串，已跳过。`);
      continue;
    }

    const match = /^\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2})(?::\d{2})?\]\s?([\s\S]*)$/.exec(raw);
    let time = null;
    let rest = raw;
    if (match) {
      time = `${match[1]}:00`;
      rest = match[2];
    } else {
      warnings.push(`第 ${index + 1} 条记录没有可识别的时间，time 记为 null。`);
    }

    const { sender, text } = splitSender(rest, namesByLength);
    let memberId = sender ? nameToMember.get(sender) || null : null;
    if (sender && nameCounts.has(sender) && nameCounts.get(sender) > 1) {
      memberId = null;
    } else if (sender && !nameCounts.has(sender) && !extraNames.has(sender)) {
      const id = `x${String(++nextExtraId).padStart(3, '0')}`;
      extraNames.set(sender, id);
      members.push({ id, name: sender });
      warnings.push(`发送者「${sender}」不在群成员列表中，已作为额外成员加入（可能已退群或为系统显示名）。`);
      memberId = id;
    } else if (sender && extraNames.has(sender)) {
      memberId = extraNames.get(sender);
    }

    const type = sender ? classifyMessageType(text) : 'system';
    if (type === 'reply') warnings.push(`第 ${index + 1} 条看起来是引用回复，但 wechat-cli 不提供被回复成员，replyToMemberId 留空。`);

    messages.push({
      id: `e${String(index + 1).padStart(4, '0')}`,
      time,
      memberId,
      sender,
      type,
      text,
      replyToMemberId: null,
    });
  }

  if (memberCountFromCli && memberCountFromCli !== members.length)
    warnings.push(
      `wechat-cli 报告群成员 ${memberCountFromCli} 位，成员列表实际解析到 ${members.length} 位。`,
    );
  const failures = historyPayload?.failures;
  if (Array.isArray(failures) && failures.length)
    warnings.push(`wechat-cli 报告了 ${failures.length} 条读取失败：${failures.slice(0, 3).join('；')}`);
  if (messages.length > MAX_MESSAGES)
    throw new UserError(
      `该日期范围共 ${messages.length} 条消息，超过报告协议上限 ${MAX_MESSAGES} 条。请缩小日期范围后分份生成。`,
    );
  if (messages.length === 0)
    throw new UserError('这个群在指定日期范围内没有聊天记录，请确认日期或群名后重试。');

  warnings.push(
    'wechat-cli 的 history 输出为格式化文本：消息 ID 由顺序生成，时间为分钟精度（秒补 00），引用回复成员无法确定。',
  );

  return {
    source: 'wechat-cli',
    fetchedAt: new Date().toISOString(),
    group: {
      id: group.username,
      name: group.name,
      memberCount: memberCountFromCli || members.length,
    },
    period,
    members,
    messageCount: messages.length,
    messages,
    warnings,
  };
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(path.resolve(file), JSON.stringify(value, null, 2) + '\n', 'utf8');
}

function run(argv) {
  const { command, options } = parseArgs(argv);
  if (command === 'help') {
    process.stdout.write(HELP);
    return;
  }

  const groupQuery = requireOption(options, 'group');
  const start = validateDate(requireOption(options, 'start'), '--start');
  const end = validateDate(options.end || start, '--end');
  if (start > end) throw new UserError('--end 不能早于 --start');
  const output = requireOption(options, 'output');
  const limit = Number(options.limit || MAX_MESSAGES + 1);
  if (!Number.isInteger(limit) || limit <= 0) throw new UserError('--limit 必须是正整数');
  if (limit > MAX_MESSAGES + 1) throw new UserError(`--limit 最多为 ${MAX_MESSAGES + 1}`);
  const cli = options.cli || process.env.WECHAT_CLI || 'wechat-cli';

  const version = (() => {
    try {
      return callCli(cli, ['--version']) || null;
    } catch {
      return null;
    }
  })();

  const group = resolveGroup(cli, groupQuery, options['group-id']);
  const membersPayload = jsonFromCli(cli, ['members', group.username, '--format', 'json']);
  if (!membersPayload) throw new UserError('wechat-cli members 没有返回群成员数据。');
  if (membersPayload.username) group.username = String(membersPayload.username);
  if (membersPayload.group) group.name = String(membersPayload.group);

  const historyPayload = jsonFromCli(cli, [
    'history',
    group.username,
    '--start-time',
    start,
    '--end-time',
    end,
    '--limit',
    String(limit),
    '--offset',
    '0',
    '--format',
    'json',
  ]);
  if (!historyPayload) throw new UserError('wechat-cli history 没有返回 JSON。');
  if (historyPayload.username) group.username = String(historyPayload.username);

  if (Array.isArray(historyPayload.messages) && historyPayload.messages.length >= limit) {
    if (limit < MAX_MESSAGES + 1 || historyPayload.messages.length > MAX_MESSAGES)
      throw new UserError(
        `返回了 ${historyPayload.messages.length} 条消息，可能还有更多。单份报告最多 ${MAX_MESSAGES} 条，请缩小日期范围后分份生成。`,
      );
  }

  const source = normalizeSource({
    group,
    period: { start, end },
    membersPayload,
    historyPayload,
  });
  source.cli = version || cli;

  writeJson(output, source);
  const summary = {
    ok: true,
    sourceFile: path.resolve(output),
    groupId: source.group.id,
    groupName: source.group.name,
    period: source.period,
    messageCount: source.messageCount,
    memberCount: source.members.length,
    warnings: source.warnings,
  };
  process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
}

if (require.main === module) {
  try {
    run(process.argv.slice(2));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`取数失败：${message}\n`);
    process.exitCode = error instanceof UserError ? error.exitCode : 1;
  }
}

module.exports = {
  classifyMessageType,
  normalizeSource,
  parseArgs,
  resolveGroup,
  validateDate,
};
