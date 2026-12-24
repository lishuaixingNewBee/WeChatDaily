#!/usr/bin/env node
// Local-only wechat-cli collector for wechat-daily.
// Reads local WeChat data via wechat-cli, normalizes the history text, resolves
// the "me" sender to the account's real group nickname, and prepares avatars.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);

const HELP = `wechat-daily 采集与消息预处理（本地执行，不上传）
  node scripts/prepare_wechat.cjs --group 群名 --start YYYY-MM-DD --end YYYY-MM-DD --out 目录 [选项]

选项:
  --group-id ID       可选；传了就直接用它，不再调用较慢的 sessions 列表
  --self-name 昵称    wechat-cli 的 me 成员展示名；自动推断失败时使用
  --concurrency N     contacts --detail 与头像下载的并发数，默认 6
  --cli PATH          wechat-cli 可执行文件，默认 WECHAT_CLI 环境变量或 wechat-cli
  --cache-dir DIR     头像 URL 缓存目录，默认系统临时目录下的 wechat-daily-avatar-cache
  --help              显示帮助

生成:
  --out 目录下保存 history/members/stats/group_detail 等原始 JSON、头像文件及 data URL；
  context.json 内含与报告 schema 对齐的 group/period/members/messages 与 review；
  transcript.txt 是带 eN 消息 ID 的全量回读稿。`
;

const BLOCK_START = /^\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}\]/;

function parseArgs(argv) {
  const options = { concurrency: '6' };
  const allowed = new Set(['group', 'group-id', 'start', 'end', 'out', 'self-name', 'concurrency', 'cli', 'cache-dir']);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') return { help: true, options };
    if (!arg.startsWith('--')) throw new Error(`无效参数：${arg}`);
    let name = arg.slice(2);
    let value;
    const eq = name.indexOf('=');
    if (eq >= 0) { value = name.slice(eq + 1); name = name.slice(0, eq); }
    else {
      if (i + 1 >= argv.length) throw new Error(`缺少 --${name} 的值`);
      value = argv[++i];
    }
    if (!allowed.has(name)) throw new Error(`未知参数：--${name}`);
    options[name] = value;
  }
  if (!options.group) throw new Error('缺少 --group 群名');
  if (!options.start) throw new Error('缺少 --start YYYY-MM-DD');
  options.end = options.end || options.start;
  for (const key of ['start', 'end']) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(options[key]) || new Date(options[key] + 'T00:00:00Z').toISOString().slice(0, 10) !== options[key])
      throw new Error(`--${key} 必须是 YYYY-MM-DD 格式的有效日期`);
  }
  if (options.start > options.end) throw new Error('--start 不能晚于 --end');
  const concurrency = Number(options.concurrency);
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 32) throw new Error('--concurrency 应为 1-32 的整数');
  options.concurrency = concurrency;
  options.out = options.out || `temp_data/wechat-daily-${options.start}`;
  return { help: false, options };
}

function jsonText(value, label) {
  try { return JSON.parse(String(value).replace(/^\uFEFF/, '').trim()); }
  catch (error) { throw new Error(`${label} 不是合法 JSON：${error.message}`); }
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}

function clip(text, max = 600) {
  const s = String(text || '').trim();
  return s.length > max ? s.slice(0, max) + '…' : s;
}

async function runCli(cli, args, timeout = 240000) {
  try {
    const result = await execFileAsync(cli, args, {
      encoding: 'utf8', maxBuffer: 128 * 1024 * 1024, timeout, windowsHide: true,
    });
    return result.stdout;
  } catch (error) {
    const stderr = clip(error.stderr || error.message || String(error));
    throw new Error(`wechat-cli ${args.slice(0, 2).join(' ')} 执行失败：${stderr}`);
  }
}

function normalizeSpace(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

function decodeXmlText(text) {
  return String(text || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function quoteText(quote) {
  if (!quote) return '';
  const title = String(quote).match(/<title>([\s\S]*?)<\/title>/i);
  const source = title ? title[1] : quote;
  return decodeXmlText(source);
}

function quoteMatches(quote, text) {
  const q = normalizeSpace(quoteText(quote)).replace(/(?:\.\.\.|…)+$/, '').trim();
  const t = normalizeSpace(text);
  if (q.length < 2 || t.length < 2) return false;
  if (q === t) return true;
  if (q.length >= 4 && (t.startsWith(q) || q.startsWith(t))) return true;
  if (q.length >= 8 && t.startsWith(q.slice(0, 16))) return true;
  return false;
}

function splitMessageBlocks(rawMessages) {
  const blocks = [];
  let current = null;
  for (const raw of rawMessages || []) {
    if (typeof raw !== 'string') throw new Error('history.messages 含有非字符串项，当前解析器无法识别');
    if (BLOCK_START.test(raw)) {
      if (current !== null) blocks.push(current);
      current = raw;
    } else if (current !== null) {
      current += '\n' + raw;
    } else if (raw.trim()) {
      throw new Error('history 消息块没有时间戳开头，请按实际 wechat-cli 输出调整解析');
    }
  }
  if (current !== null) blocks.push(current);
  return blocks;
}

function classifyContent(content) {
  if (content.startsWith('[图片]')) return { type: 'image', text: '[图片]' };
  if (content.startsWith('[视频]')) return { type: 'video', text: '[视频]' };
  if (content.startsWith('[表情]')) return { type: 'emoji', text: '[表情]' };
  if (content.startsWith('[位置]')) return { type: 'location', text: '[位置]' };
  if (content.startsWith('[语音]')) return { type: 'other', text: '[语音]' };
  if (/^\[(?:文件|红包|转账)\]/u.test(content)) return { type: 'other', text: content.match(/^\[[^\]]+\]/u)[0] };
  if (content.startsWith('[链接/文件]')) {
    const title = content.replace(/^\[链接\/文件\]\s*/, '').trim();
    return { type: 'share', text: !title || title.includes('当前微信版本不支持展示') ? '[分享]' : title };
  }
  if (content.startsWith('[链接]')) {
    const title = content.replace(/^\[链接\]\s*/, '').trim();
    return { type: 'share', text: title || '[分享]' };
  }
  if (content.includes('<appmsg')) {
    const title = content.match(/<title>([\s\S]*?)<\/title>/i);
    return { type: 'share', text: title ? decodeXmlText(title[1]) || '[分享]' : '[分享]' };
  }
  if (content.includes('<img ')) return { type: 'image', text: '[图片]' };
  if (content.includes('<videomsg')) return { type: 'video', text: '[视频]' };
  return { type: 'text', text: content };
}

function parseMessageBlock(block, seq) {
  const head = block.match(/^\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2})\] ([\s\S]*)$/);
  if (!head) throw new Error(`第 ${seq} 条消息没有有效时间戳`);
  const time = head[1] + ':00';
  const rest = head[2];

  if (rest.startsWith('[系统] ')) {
    const content = rest.slice('[系统] '.length);
    const m = content.match(/<content>([\s\S]*?)<\/content>/);
    const text = normalizeSpace(decodeXmlText(m ? m[1] : content)) || '系统消息';
    return { seq, time, senderName: null, type: 'system', text, replyName: null, quote: null };
  }
  if (rest.startsWith('[链接/文件] ') && rest.includes('拍了拍')) {
    return { seq, time, senderName: null, type: 'pat', text: '[拍一拍]', replyName: null, quote: null };
  }

  const sep = rest.indexOf(': ');
  if (sep < 0) throw new Error(`第 ${seq} 条消息无法找到“发言人之冒号内容”结构`);
  const senderName = rest.slice(0, sep).trim();
  let content = rest.slice(sep + 2);
  const marker = '  ↳ 回复';
  const idx = content.indexOf(marker);

  if (idx >= 0) {
    const before = content.slice(0, idx).replace(/\s+$/, '');
    const after = content.slice(idx + marker.length);
    let replyName = null;
    let quote = after;
    if (after.startsWith(': ')) {
      quote = after.slice(2);
    } else {
      const newline = after.indexOf('\n');
      const first = newline >= 0 ? after.slice(0, newline) : after;
      const colon = first.indexOf(': ');
      if (colon >= 0) {
        replyName = first.slice(0, colon).trim() || null;
        quote = first.slice(colon + 2) + (newline >= 0 ? after.slice(newline) : '');
      }
    }
    let text = before;
    if (!text) {
      text = /<img\b|<msg>[^]*?<img\b/i.test(quote) ? '[引用图片]' : '[引用回复]';
    }
    return { seq, time, senderName, type: 'reply', text, replyName, quote: quote || '' };
  }

  const classified = classifyContent(content);
  return { seq, time, senderName, type: classified.type, text: classified.text, replyName: null, quote: null };
}

function buildMemberNameMap(membersPayload) {
  const list = (membersPayload.members || []).map(member => ({
    id: member.username,
    name: member.display_name || member.nick_name || member.username,
  }));
  const byName = new Map();
  for (const member of list) {
    if (!byName.has(member.name)) byName.set(member.name, []);
    byName.get(member.name).push(member);
  }
  return { list, byName };
}

/**
 * Resolve wechat-cli's literal "me" sender to the account's real group nickname.
 * Evidence: someone's reply quotes "我"-authored message text, and the reply
 * header names the account's group nickname (for example 李胖醒Plus🐶).
 */
function inferSelfName(records, membersPayload, explicitSelfName = null) {
  const memberNames = new Set((membersPayload.members || []).map(m => m.display_name || m.nick_name || m.username));
  const meRecords = records.filter(record => record.senderName === 'me');
  const counts = new Map();
  for (const record of records) {
    if (!record.replyName) continue;
    for (const mine of meRecords) {
      if (quoteMatches(record.quote, mine.text)) {
        counts.set(record.replyName, (counts.get(record.replyName) || 0) + 1);
      }
    }
  }
  const candidates = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, matches]) => ({ name, matches }));
  if (explicitSelfName) return { name: explicitSelfName, method: 'explicit', candidates };
  if (candidates.length === 1) return { name: candidates[0].name, method: 'quoted-reply', candidates };
  if (!meRecords.length) return { name: null, method: 'no-me-messages', candidates };
  return { name: null, method: candidates.length ? 'ambiguous' : 'unresolved', candidates };
}

function normalizeHistory(historyPayload, membersPayload, options = {}) {
  const rawMessages = Array.isArray(historyPayload) ? historyPayload : historyPayload.messages;
  if (!Array.isArray(rawMessages)) throw new Error('history 输出没有 messages 数组');
  const blocks = splitMessageBlocks(rawMessages);
  const records = blocks.map((block, index) => parseMessageBlock(block, index + 1));
  const { list: memberList, byName } = buildMemberNameMap(membersPayload);
  const self = inferSelfName(records, membersPayload, options.selfName || null);
  const duplicateNames = [...byName.entries()].filter(([, list]) => list.length > 1).map(([name, list]) => ({ name, ids: list.map(x => x.id) }));

  const memberForName = (name) => {
    const list = byName.get(name);
    return list && list.length === 1 ? list[0] : null;
  };
  const selfMember = self.name ? memberForName(self.name) : null;
  const speakerProps = new Map();

  const messages = records.map(record => {
    let memberId = null;
    if (record.senderName && record.type !== 'system' && record.type !== 'pat') {
      if (record.senderName === 'me') {
        memberId = self.name ? (selfMember ? selfMember.id : 'me') : 'me';
        if (!speakerProps.has(memberId)) speakerProps.set(memberId, { id: memberId, name: self.name || 'me' });
      } else {
        const found = memberForName(record.senderName);
        memberId = found ? found.id : `unresolved:${record.senderName}`;
        if (!speakerProps.has(memberId)) speakerProps.set(memberId, { id: memberId, name: record.senderName });
      }
    }
    return {
      id: 'e' + record.seq,
      memberId,
      time: record.time,
      type: record.type,
      text: record.text,
      replyToMemberId: null,
      _replyName: record.replyName,
    };
  });

  const nameToId = new Map();
  for (const member of memberList) {
    if (byName.get(member.name)?.length === 1) nameToId.set(member.name, member.id);
  }
  // wechat-cli says "me" for messages sent by the current account.
  if (self.name) nameToId.set('me', selfMember ? selfMember.id : 'me');

  const unresolvedTargets = new Map();
  const noNameReplies = [];
  for (const message of messages) {
    if (message.type !== 'reply') { delete message._replyName; continue; }
    if (message._replyName) {
      const targetId = nameToId.get(message._replyName) || null;
      message.replyToMemberId = targetId;
      if (!targetId) unresolvedTargets.set(message._replyName, (unresolvedTargets.get(message._replyName) || 0) + 1);
    } else {
      message.replyToMemberId = null;
      noNameReplies.push(message.id);
    }
    delete message._replyName;
  }

  const typeCounts = {};
  for (const message of messages) typeCounts[message.type] = (typeCounts[message.type] || 0) + 1;

  // Speaker list includes every sender, including ones that could not be matched to members.
  const speakerStats = new Map();
  for (const message of messages) {
    if (!message.memberId) continue;
    if (!speakerStats.has(message.memberId)) speakerStats.set(message.memberId, {
      id: message.memberId,
      name: speakerProps.get(message.memberId)?.name || '',
      total: 0, text: 0, reply: 0,
    });
    const stat = speakerStats.get(message.memberId);
    stat.total += 1;
    if (message.type === 'text') stat.text += 1;
    if (message.type === 'reply') stat.reply += 1;
  }
  const statsArray = [...speakerStats.values()].map(stat => ({
    ...stat, textReply: stat.text + stat.reply, eligibleForProfile: stat.text + stat.reply >= 5,
  })).sort((a, b) => b.total - a.total);
  const relevantMembers = [...new Set(messages.map(m => m.memberId).filter(Boolean))].map(id => {
    const found = memberList.find(member => member.id === id);
    return found || { id, name: speakerProps.get(id)?.name || (id === 'me' ? self.name || '我' : id) };
  });
  const unresolvedSenders = statsArray.filter(s => !memberList.some(m => m.id === s.id)).map(s => s.name);
  const warnings = [];
  if (!self.name && records.some(r => r.senderName === 'me')) {
    warnings.push('wechat-cli 的 me 发言人未能自动解析：请用 --self-name 指定真实群昵称，避免最终展示 me');
    if (self.candidates.length) warnings.push('候选: ' + self.candidates.map(c => `${c.name}(${c.matches})`).join('、'));
  }
  if (duplicateNames.length) warnings.push('成员表存在同名成员，未猜测身份：' + duplicateNames.map(d => d.name).join('、'));
  if (unresolvedSenders.length) warnings.push('以下发言人无法在成员表唯一匹配，已用临时 memberId（unresolved:昵称）：' + unresolvedSenders.join('、'));

  return {
    messages,
    members: relevantMembers.map(member => ({
      id: member.id,
      name: member.name,
      avatar: null,
      profile: null,
    })),
    speakerStats: statsArray,
    warningList: warnings,
    review: {
      messageCount: messages.length,
      typeCounts,
      speakerCount: relevantMembers.length,
      speakerStats: statsArray,
      eligibleProfileIds: statsArray.filter(s => s.eligibleForProfile).map(s => s.id),
      selfAlias: { ...self, resolvedMemberId: selfMember ? selfMember.id : (self.name ? 'me' : null) },
      unresolvedReplyTargets: [...unresolvedTargets.entries()].map(([name, count]) => ({ name, count })),
      replyWithoutNameCount: noNameReplies.length,
      unresolvedSenderCount: unresolvedSenders.length,
      duplicateNames,
      warnings,
    },
  };
}

function sniffMime(buffer) {
  if (!buffer || buffer.length < 4) return null;
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'image/png';
  if (buffer[0] === 0xff && buffer[1] === 0xd8) return 'image/jpeg';
  if (buffer.slice(0, 4).toString() === 'RIFF' && buffer.slice(8, 12).toString() === 'WEBP') return 'image/webp';
  if (buffer.slice(0, 3).toString() === 'GIF') return 'image/gif';
  return null;
}

function cacheKey(url) { return crypto.createHash('sha256').update(url).digest('hex'); }

async function fetchAvatar(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    const mime = sniffMime(buffer);
    if (!mime) throw new Error('返回内容不是可识别的图片');
    return { mime, buffer, dataUrl: `data:${mime};base64,${buffer.toString('base64')}` };
  } finally { clearTimeout(timer); }
}

async function mapConcurrent(items, concurrency, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

function timestampShanghai(date = new Date()) {
  return new Date(date.getTime() + 8 * 3600 * 1000).toISOString().slice(0, 19) + '+08:00';
}

function toTitleDate(start, end) { return start === end ? start : `${start} ~ ${end}`; }

/**
 * wechat-cli decrypts contact.db into its own temp cache. Reading that same
 * local cache lets us resolve 30 member avatars in one SQLite query instead of
 * 30 slow `contacts --detail` process launches. Falls back to the CLI whenever
 * the cache or Node's built-in SQLite is unavailable.
 */
function loadContactSnapshot(usernames) {
  let sqlite;
  const originalEmitWarning = process.emitWarning;
  process.emitWarning = function (...args) {
    if (args.map(String).join(' ').includes('SQLite is an experimental')) return;
    return originalEmitWarning.apply(this, args);
  };
  try { sqlite = require('node:sqlite'); }
  catch { return null; }
  finally { process.emitWarning = originalEmitWarning; }
  try {
    const metaFile = path.join(os.tmpdir(), 'wechat_cli_cache', '_mtimes.json');
    if (!fs.existsSync(metaFile)) return null;
    const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
    const entry = Object.entries(meta).find(([key, value]) =>
      key.replace(/\\/g, '/').endsWith('contact/contact.db') && value.path && fs.existsSync(value.path));
    if (!entry) return null;
    const db = new sqlite.DatabaseSync(entry[1].path, { readOnly: true });
    try {
      const ids = [...new Set(usernames)];
      if (!ids.length) return { contacts: new Map() };
      const placeholders = ids.map(() => '?').join(',');
      const rows = db.prepare(
        `SELECT username, nick_name, remark, small_head_url, big_head_url FROM contact WHERE username IN (${placeholders})`
      ).all(...ids);
      const contacts = new Map();
      for (const row of rows) {
        contacts.set(row.username, {
          username: row.username,
          nick_name: row.nick_name || '',
          remark: row.remark || '',
          avatar: row.small_head_url || row.big_head_url || null,
        });
      }
      return { contacts };
    } finally { db.close(); }
  } catch { return null; }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) { process.stdout.write(HELP); return; }
  const o = args.options;
  const outDir = path.resolve(o.out);
  fs.mkdirSync(outDir, { recursive: true });
  const cli = o.cli || process.env.WECHAT_CLI || 'wechat-cli';
  const timing = {};
  let tick = Date.now();
  const lap = name => { timing[name] = Date.now() - tick; tick = Date.now(); };

  const versionText = await runCli(cli, ['--version']);
  const cliVersion = (versionText.match(/\d+\.\d+\.\d+/) || [versionText.trim()])[0];

  let groupId = o['group-id'] || null;

  // With --group-id we can skip the (slow) session list entirely. Otherwise
  // resolve it from sessions as before, and stop on ambiguous same-name groups.
  if (!groupId) {
    const sessionsText = await runCli(cli, ['sessions', '--limit', '200', '--format', 'json']);
    const sessions = jsonText(sessionsText, 'sessions');
    const sessionMatches = (Array.isArray(sessions) ? sessions : []).filter(item =>
      item.is_group !== false && item.chat === o.group
    );
    const distinctIds = [...new Set(sessionMatches.map(item => item.username))];
    if (distinctIds.length > 1) throw new Error('同名群有多个：' + distinctIds.join('、') + '；请加 --group-id 指定');
    groupId = sessionMatches[0]?.username || null;
    writeJson(path.join(outDir, 'sessions.json'), sessions);
    lap('sessions');
  }

  // These CLI invocations share one WeChat process/cache and do not speed up
  // when launched concurrently (observed on wechat-cli 0.2.4), so run them
  // sequentially. history asks for the maximum supported interval in one shot
  // to avoid offset loops.
  const HISTORY_LIMIT = 20000;
  const chatRef = groupId || o.group; // wechat-cli 0.2.4 accepts the chatroom id directly
  const membersText = await runCli(cli, ['members', chatRef, '--format', 'json']);
  const membersPayload = jsonText(membersText, 'members');
  groupId = groupId || membersPayload.username || null;
  if (groupId && membersPayload.username && membersPayload.username !== groupId) throw new Error('members 返回的群 ID 与已确认的群 ID 不一致');
  writeJson(path.join(outDir, 'members.json'), membersPayload);
  lap('members');

  const statsText = await runCli(cli, ['stats', chatRef, '--start-time', o.start, '--end-time', o.end, '--format', 'json']);
  const stats = jsonText(statsText, 'stats');
  writeJson(path.join(outDir, 'stats.json'), stats);
  lap('stats');

  const historyText = await runCli(cli, ['history', chatRef, '--start-time', o.start, '--end-time', o.end, '--limit', String(HISTORY_LIMIT), '--offset', '0', '--format', 'json']);
  const history = jsonText(historyText, 'history');
  writeJson(path.join(outDir, 'history.json'), history);
  lap('history');
  const total = Number(stats.total);
  if (!Number.isInteger(total) || total < 0) throw new Error('stats.total 缺失，无法确认数据完整');
  if (total > HISTORY_LIMIT) throw new Error(`本区间 ${total} 条超过 20000 条；请按日期拆小区间分别生成`);
  if (total === 0) throw new Error('该日期区间 stats.total=0，没有可分析的聊天消息');
  if (!Array.isArray(history.messages) || history.messages.length !== total) {
    throw new Error(`history 返回 ${history.messages?.length ?? 0} 条，stats.total=${total}；请按日期拆分或手工分页核对，不能抽样`);
  }
  const historyFailures = Array.isArray(history.failures) ? history.failures : [];

  const normalized = normalizeHistory(history, membersPayload, { selfName: o['self-name'] || null });
  const review = normalized.review;
  if (normalized.members.some(m => m.name === 'me' || m.name === '我')) {
    review.warnings.push('成员展示名仍为 me/我：请用 --self-name 指定真实昵称后重跑，最终不要展示 me');
  }
  const warnings = [...review.warnings];
  if (historyFailures.length) warnings.push(`history 有 ${historyFailures.length} 条查询失败：${clip(historyFailures.slice(0, 2).join('；'), 240)}`);

  // Prefer the contact.db cache already decrypted by wechat-cli. If Node's
  // SQLite is unavailable, fall back to bounded-concurrency contacts --detail.
  const detailsDir = path.join(outDir, 'contacts');
  fs.mkdirSync(detailsDir, { recursive: true });
  const contactTargets = new Map();
  contactTargets.set('group', groupId);
  for (const member of normalized.members) contactTargets.set(member.id, member.id);
  const snapshot = loadContactSnapshot([...contactTargets.values()]);
  if (snapshot) writeJson(path.join(outDir, 'contact_snapshot.json'), { source: 'wechat-cli contact cache', contacts: [...snapshot.contacts.values()] });
  const detailResults = [];
  const detailTargets = [];
  for (const [key, id] of contactTargets) {
    const cachedContact = snapshot?.contacts.get(id);
    if (cachedContact && cachedContact.avatar) {
      detailResults.push({ key, id, detail: { ...cachedContact, avatar: cachedContact.avatar }, source: 'contact-cache' });
    } else {
      detailTargets.push({ key, id });
    }
  }
  const detailCalls = detailTargets.length;

  const avatarDir = path.join(outDir, 'avatars');
  fs.mkdirSync(avatarDir, { recursive: true });
  const cacheDir = o['cache-dir'] ? path.resolve(o['cache-dir']) : path.join(os.tmpdir(), 'wechat-daily-avatar-cache');
  fs.mkdirSync(cacheDir, { recursive: true });
  const cacheFile = path.join(cacheDir, 'avatars.json');
  let cache = {};
  try { cache = JSON.parse(fs.readFileSync(cacheFile, 'utf8')); } catch { cache = {}; }
  let cacheDirty = false;

  const detailFallback = await mapConcurrent(detailTargets, o.concurrency, async item => {
    try {
      const text = await runCli(cli, ['contacts', '--detail', item.id, '--format', 'json']);
      const detail = jsonText(text, 'contacts --detail ' + item.id);
      fs.writeFileSync(path.join(detailsDir, encodeURIComponent(item.key) + '.json'), text);
      return { ...item, detail, source: 'contacts --detail' };
    } catch (error) {
      warnings.push(`contacts --detail 失败（${item.key}）：${clip(error.message, 240)}`);
      return { ...item, detail: null, source: 'contacts --detail' };
    }
  });
  detailResults.push(...detailFallback);
  lap('contacts');

  const avatarMap = {};
  let avatarCacheHits = 0;
  const avatarFetchResults = await mapConcurrent(detailResults.filter(x => x.detail?.avatar), o.concurrency, async item => {
    const url = item.detail.avatar;
    const key = cacheKey(url);
    if (cache[key] && cache[key].dataUrl) {
      avatarCacheHits += 1;
      return { item, cached: cache[key] };
    }
    try {
      const image = await fetchAvatar(url);
      const cached = { url, mime: image.mime, dataUrl: image.dataUrl };
      cache[key] = cached;
      cacheDirty = true;
      fs.writeFileSync(path.join(avatarDir, key + '.img'), image.buffer);
      return { item, cached };
    } catch (error) {
      warnings.push(`头像下载失败（${item.key}）：${clip(error.message, 240)}；avatar=null`);
      return { item, cached: null };
    }
  });
  if (cacheDirty) writeJson(cacheFile, cache);
  for (const result of avatarFetchResults) {
    const dataUrl = result.cached?.dataUrl || null;
    if (result.item.key === 'group') avatarMap.group = dataUrl;
    else avatarMap[result.item.key] = dataUrl;
  }
  lap('avatars');

  const groupDetail = detailResults.find(x => x.key === 'group')?.detail || {};
  const groupAvatar = avatarMap.group || null;
  const groupName = groupDetail.nick_name || membersPayload.group || o.group;
  const group = {
    id: groupId || membersPayload.username || '',
    name: groupName,
    avatar: groupAvatar,
    memberCount: Number.isInteger(membersPayload.member_count) ? membersPayload.member_count : (membersPayload.members?.length ?? null),
  };
  if (!group.id) throw new Error('无法确定群 ID');
  if (groupName !== o.group) warnings.push(`实际群名是“${groupName}”，与入参“${o.group}”不同`);

  for (const member of normalized.members) member.avatar = avatarMap[member.id] || null;

  const context = {
    schemaVersion: '2.0.0',
    timezone: 'Asia/Shanghai',
    group,
    period: { start: o.start, end: o.end, label: toTitleDate(o.start, o.end) },
    members: normalized.members,
    messages: normalized.messages,
    review: {
      ...review,
      warnings,
      cliVersion,
      generatedAt: timestampShanghai(),
      groupMemberCount: group.memberCount,
      avatarCacheHits,
      contactDetailCalls: detailCalls,
      avatarSource: detailCalls === 0 ? 'contact-cache' : (snapshot ? 'contact-cache+contacts --detail' : 'contacts --detail'),
      durationMs: Object.values(timing).reduce((a, b) => a + b, 0),
    },
  };
  writeJson(path.join(outDir, 'context.json'), context);
  writeJson(path.join(outDir, 'avatar_dataurls.json'), avatarMap);
  writeJson(path.join(outDir, 'run-meta.json'), { generatedAt: context.review.generatedAt, cliVersion, timing, command: process.argv.slice(2) });

  // Full readable transcript with the real member names (never the literal "me").
  const nameById = new Map(normalized.members.map(m => [m.id, m.name]));
  const lines = normalized.messages.map(message => {
    const name = message.memberId ? (nameById.get(message.memberId) || message.memberId) : (message.type === 'system' ? '[系统]' : '[拍一拍]');
    let line = `${message.id} ${message.time.slice(11, 16)} ${name} (${message.type})`;
    if (message.type === 'reply') {
      const target = message.replyToMemberId ? (nameById.get(message.replyToMemberId) || message.replyToMemberId) : null;
      line += target ? ` ↪${target}` : ' ↪?';
    }
    return line + ': ' + message.text.replace(/\n/g, ' ⏎ ');
  });
  fs.writeFileSync(path.join(outDir, 'transcript.txt'), lines.join('\n') + '\n');

  process.stdout.write(JSON.stringify({
    ok: true,
    outDir,
    context: path.join(outDir, 'context.json'),
    transcript: path.join(outDir, 'transcript.txt'),
    messageCount: normalized.messages.length,
    speakerCount: normalized.members.length,
    profileEligible: review.eligibleProfileIds.length,
    selfAlias: review.selfAlias,
    warnings: [...new Set(warnings)],
    timing,
  }, null, 2) + '\n');
}

if (require.main === module) {
  main().catch(error => { process.stderr.write(`准备数据失败：${error.message}\n`); process.exitCode = 1; });
}

module.exports = {
  parseArgs, splitMessageBlocks, parseMessageBlock, classifyContent,
  inferSelfName, normalizeHistory, quoteMatches, quoteText, sniffMime, fetchAvatar, main,
};
