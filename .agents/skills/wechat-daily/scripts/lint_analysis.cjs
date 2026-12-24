#!/usr/bin/env node
// Semantic preflight for GROUP_CHAT_ANALYSIS v2.0.0.
// Complements render_report.cjs check/render (which remain the protocol gate).
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const HELP = `wechat-daily 语义预检（在 render_report.cjs check 之前运行）
  node scripts/lint_analysis.cjs --input 报告.json

检查正式校验器没有表达清楚的写作规则：字数、话题/高光/热词数量、
证据 ID 是否存在且归属于本人、热词是否出现在原消息、画像门槛等。
有 error 时退出码为 1；只有 warning 时退出码为 0。`;

function parseArgs(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') return { help: true };
    if (!arg.startsWith('--')) throw new Error(`无效参数：${arg}`);
    let name = arg.slice(2);
    let value;
    const eq = name.indexOf('=');
    if (eq >= 0) { value = name.slice(eq + 1); name = name.slice(0, eq); }
    else { value = argv[++i]; }
    if (name !== 'input' || !value) throw new Error('只支持 --input 报告.json');
    options[name] = value;
  }
  if (!options.input) throw new Error('缺少 --input');
  return { help: false, options };
}

const cp = value => Array.from(String(value ?? '')).length;

function textOf(value) { return typeof value === 'string' ? value : ''; }

function lintReport(report) {
  const errors = [];
  const warnings = [];
  const mark = (list, area, message) => list.push(`${area}: ${message}`);
  const messageList = Array.isArray(report.messages) ? report.messages : [];
  const messageById = new Map(messageList.map(message => [message.id, message]));
  const memberList = Array.isArray(report.members) ? report.members : [];
  const memberById = new Map(memberList.map(member => [member.id, member]));
  const memberIds = new Set(memberList.map(member => member.id));
  const hasMessage = id => messageById.has(id);

  const checkCount = (area, list, min, max, label) => {
    const count = Array.isArray(list) ? list.length : 0;
    if (count < min || count > max) mark(warnings, area, `${label}数量为 ${count}，通常应在 ${min}–${max} 条`);
  };
  const checkEvidence = (area, value, label) => {
    if (!Array.isArray(value)) { mark(errors, area, `${label} evidenceIds 不是数组`); return []; }
    if (!value.length) mark(warnings, area, `${label} 缺少 evidenceIds`);
    for (const id of value) if (!hasMessage(id)) mark(errors, area, `${label} 引用了不存在的消息 ${id}`);
    return value;
  };
  const checkMax = (area, value, max, label) => {
    if (typeof value !== 'string' || !value.trim()) { mark(errors, area, `${label} 为空`); return; }
    if (cp(value) > max) mark(errors, area, `${label} ${cp(value)} 字，超过 ${max} 字`);
  };

  const summary = report.summary || {};
  checkMax('summary', summary.headline, 20, 'headline');
  checkMax('summary', summary.overview, 180, 'overview');
  if (!textOf(summary.mood).trim()) mark(warnings, 'summary', 'mood 为空');
  checkCount('summary', summary.keyTakeaways, 2, 4, 'keyTakeaways');
  for (const [index, item] of (summary.keyTakeaways || []).entries()) {
    checkEvidence('summary', item.evidenceIds, `keyTakeaway[${index}]`);
  }

  const topics = Array.isArray(report.topics) ? report.topics : [];
  checkCount('topics', topics, 3, 6, '话题');
  for (const [index, topic] of topics.entries()) {
    const area = `topic[${index}] ${topic.id || ''}`.trim();
    checkMax(area, topic.title, 20, 'title');
    checkMax(area, topic.summary, 60, 'summary');
    checkCount(area, topic.keywords, 2, 4, 'keywords');
    if (!Array.isArray(topic.memberIds) || !topic.memberIds.length) mark(warnings, area, 'memberIds 为空');
    for (const id of topic.memberIds || []) if (!memberIds.has(id)) mark(errors, area, `memberId 不存在：${id}`);
    checkEvidence(area, topic.evidenceIds, area);
  }

  const moments = Array.isArray(report.moments) ? report.moments : [];
  checkCount('moments', moments, 2, 5, '高光');
  for (const [index, moment] of moments.entries()) {
    const area = `moment[${index}] ${moment.id || ''}`.trim();
    checkMax(area, moment.description, 60, 'description');
    if (!['quote', 'event', 'decision'].includes(moment.kind)) mark(errors, area, `kind 无效：${moment.kind}`);
    checkEvidence(area, moment.evidenceIds, area);
  }

  const tasks = Array.isArray(report.tasks) ? report.tasks : [];
  for (const [index, task] of tasks.entries()) {
    const area = `task[${index}] ${task.id || ''}`.trim();
    if (!['proposed', 'confirmed'].includes(task.status)) mark(errors, area, `status 无效：${task.status}`);
    if (task.ownerId !== null && task.ownerId !== undefined && !memberIds.has(task.ownerId)) mark(errors, area, `ownerId 不存在：${task.ownerId}`);
    checkEvidence(area, task.evidenceIds, area);
  }

  const hotWords = Array.isArray(report.hotWords) ? report.hotWords : [];
  checkCount('hotWords', hotWords, 5, 10, '热词');
  const seenHotWords = new Set();
  for (const [index, word] of hotWords.entries()) {
    const area = `hotWord[${index}] ${word.text || ''}`.trim();
    if (seenHotWords.has(word.text)) mark(errors, area, '热词重复');
    seenHotWords.add(word.text);
    const ids = checkEvidence(area, word.evidenceIds, area);
    if (!ids.length) mark(errors, area, '至少需要一条原文');
    const hits = ids.filter(id => {
      const message = messageById.get(id);
      return message && (message.type === 'text' || message.type === 'reply') && String(message.text || '').includes(word.text);
    });
    if (!hits.length) mark(errors, area, '没有任何 text/reply 证据包含该热词原文');
    for (const id of ids) {
      const message = messageById.get(id);
      if (message && !String(message.text || '').includes(word.text)) mark(warnings, area, `证据 ${id} 不含该热词`);
    }
  }

  const textReplyCounts = new Map();
  for (const message of messageList) {
    if (!message.memberId || (message.type !== 'text' && message.type !== 'reply')) continue;
    textReplyCounts.set(message.memberId, (textReplyCounts.get(message.memberId) || 0) + 1);
  }

  for (const [index, member] of memberList.entries()) {
    const area = `member[${index}] ${member.name || member.id}`.trim();
    if (member.name === 'me' || member.name === '我') mark(warnings, area, '展示名仍是 me/我；请使用本人真实群昵称');
    const profile = member.profile;
    const eligible = (textReplyCounts.get(member.id) || 0) >= 5;
    if (profile === null || profile === undefined) {
      if (eligible) mark(warnings, 'members', `${area} 有 ${textReplyCounts.get(member.id)} 条文字/回复但无画像；证据充足时才应生成`);
      continue;
    }
    if (!eligible) mark(errors, area, `画像存在，但文字/回复只有 ${textReplyCounts.get(member.id) || 0} 条（少于 5 条）`);
    if (profile.memberId !== member.id) mark(errors, area, 'profile.memberId 与成员 id 不一致');
    checkMax(area, profile.description, 120, 'profile.description');
    if (profile.roast?.description) checkMax(area, profile.roast.description, 80, 'profile.roast.description');
    checkCount(area, profile.traits, 2, 4, 'traits');
    for (const item of [...(profile.traits || []), profile.roast].filter(Boolean)) {
      const ids = checkEvidence(area, item.evidenceIds, '肖像证据');
      for (const id of ids) {
        const message = messageById.get(id);
        if (!message) continue;
        if (message.memberId !== member.id) mark(errors, area, `证据 ${id} 不是本人消息`);
        if (message.type !== 'text' && message.type !== 'reply') mark(errors, area, `证据 ${id} 不是 text/reply`);
      }
    }
    checkEvidence(area, profile.evidenceIds, 'profile');
    for (const id of profile.evidenceIds || []) {
      const message = messageById.get(id);
      if (!message) continue;
      if (message.memberId !== member.id) mark(errors, area, `profile 证据 ${id} 不是本人消息`);
      if (message.type !== 'text' && message.type !== 'reply') mark(errors, area, `profile 证据 ${id} 不是 text/reply`);
    }
    if (profile.communityView) {
      if (!Array.isArray(profile.communityEvidenceIds) || !profile.communityEvidenceIds.length)
        mark(errors, area, 'communityView 有内容但 communityEvidenceIds 为空');
      for (const id of profile.communityEvidenceIds || []) {
        const message = messageById.get(id);
        if (!message) continue;
        if (message.memberId === null || message.memberId === member.id)
          mark(errors, area, `communityEvidence ${id} 必须引用其他成员消息`);
      }
    } else if (Array.isArray(profile.communityEvidenceIds) && profile.communityEvidenceIds.length) {
      mark(warnings, area, 'communityView 为空但仍有 communityEvidenceIds');
    }
  }

  const award = summary.showoffAward;
  if (award) {
    checkMax('summary.showoffAward', award.reason, 80, 'reason');
    if (!memberIds.has(award.memberId)) mark(errors, 'summary.showoffAward', 'memberId 不存在');
    if (!Array.isArray(award.evidenceIds) || award.evidenceIds.length < 2 || award.evidenceIds.length > 4)
      mark(errors, 'summary.showoffAward', 'evidenceIds 必须是 2–4 条');
    if (new Set(award.evidenceIds || []).size !== (award.evidenceIds || []).length)
      mark(errors, 'summary.showoffAward', 'evidenceIds 有重复');
    for (const id of award.evidenceIds || []) {
      const message = messageById.get(id);
      if (!message) continue;
      if (message.memberId !== award.memberId) mark(errors, 'summary.showoffAward', `证据 ${id} 不是被评选者本人消息`);
      if (message.type !== 'text' && message.type !== 'reply') mark(errors, 'summary.showoffAward', `证据 ${id} 不是 text/reply`);
    }
  }

  for (const message of messageList) {
    if (message.memberId && !memberIds.has(message.memberId)) mark(errors, 'messages', `memberId 不在 members 中：${message.memberId}`);
  }

  return { errors, warnings };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) { process.stdout.write(HELP + '\n'); return; }
  const data = JSON.parse(fs.readFileSync(path.resolve(args.options.input), 'utf8'));
  const result = lintReport(data);
  process.stdout.write(JSON.stringify({ ok: result.errors.length === 0, ...result }, null, 2) + '\n');
  if (result.errors.length) process.exitCode = 1;
}

if (require.main === module) {
  try { main(); } catch (error) { process.stderr.write(`预检失败：${error.message}\n`); process.exitCode = 1; }
}

module.exports = { lintReport };
