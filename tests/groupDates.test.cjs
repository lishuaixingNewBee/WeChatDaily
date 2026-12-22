const assert = require('node:assert/strict');
const {
  analysisExample,
} = require('../.cache/group-schema/analysisExample.js');
const { parseReportText } = require('../.cache/group-schema/reportImport.js');
const {
  reportToAnalysisFile,
} = require('../.cache/group-schema/analysisFile.js');
const {
  reportDates,
  reportForDate,
  hasDailyAnalysis,
  UNDATED,
} = require('../.cache/group-schema/reportDates.js');
const {
  clearLegacyReportStorage,
  loadReportSession,
  loadReportView,
  rememberReportView,
  saveReportSession,
  REPORT_SESSION_KEY,
} = require('../.cache/group-schema/reportSession.js');
const { externalAIPrompt } = require('../.cache/group-schema/ai.js');
const read = file => parseReportText(JSON.stringify(file));
const sample = analysisExample('多日测试群', '2026-12-18', '2026-12-20');
const report = read(sample);
assert.deepEqual(reportDates(report), ['2026-12-18', '2026-12-20']);
assert.equal(reportForDate(report, null), report);
const first = reportForDate(report, '2026-12-18');
const last = reportForDate(report, '2026-12-20');
assert.equal(first.stats.totalMessages, 3);
assert.equal(last.stats.totalMessages, 3);
assert.equal(last.stats.systemMessages, 1);
assert.equal(last.stats.rawMessages, 4, '系统原文只计一次');
assert.equal(first.summary.headline, '聊起跑步计划');
assert.equal(
  last.summary.headline,
  sample.extensions.dailyReports[1].summary.headline,
);
assert.equal(first.topics[0].title, '跑步计划');
assert.equal(last.tasks[0].status, 'confirmed');
assert.equal(first.hotWords[0].count, 2);
assert.equal(last.hotWords[0].count, 1);
assert.equal(first.network.edges.length, 0);
assert.equal(last.network.edges[0].count, 1);
assert.equal(first.rankings[0].entries[0].value, 3);
assert.equal(last.rankings[0].entries[0].value, 2);
assert.ok(first.evidence.every(m => m.time.startsWith('2026-12-18')));
assert.ok(last.evidence.every(m => m.time.startsWith('2026-12-20')));
assert.ok(
  first.members.every(m => m.profile === null),
  '区间画像不冒充单日画像',
);
assert.equal(hasDailyAnalysis(first), true);
assert.equal(
  read(reportToAnalysisFile(report)).extensions.dailyReports.length,
  2,
);
assert.equal(read(reportToAnalysisFile(first)).stats.totalMessages, 3);

const plain = structuredClone(sample);
delete plain.extensions;
const plainDay = reportForDate(read(plain), '2026-12-18');
assert.equal(hasDailyAnalysis(plainDay), false);
assert.match(plainDay.summary.headline, /尚未提供/);
assert.deepEqual(plainDay.topics, [], '跨日话题不被当作单日结论');
assert.equal(plainDay.stats.totalMessages, 3);

const unknown = structuredClone(sample);
unknown.messages.push({
  id: 'untimed',
  memberId: 'm2',
  time: null,
  type: 'image',
  text: '[图片]',
  replyToMemberId: null,
});
const unknownReport = read(unknown);
assert.equal(reportForDate(unknownReport, UNDATED).stats.totalMessages, 1);
assert.equal(reportForDate(unknownReport, '2026-12-18').stats.totalMessages, 3);
assert.equal(unknownReport.stats.totalMessages, 7);

const bad = fn => {
  const file = structuredClone(sample);
  fn(file);
  return file;
};
assert.throws(
  () =>
    read(
      bad(f => f.extensions.dailyReports.push(f.extensions.dailyReports[0])),
    ),
  /日期重复/,
);
assert.throws(
  () => read(bad(f => (f.extensions.dailyReports[0].date = '2026-12-19'))),
  /当天没有消息/,
);
assert.throws(
  () =>
    read(
      bad(f => (f.extensions.dailyReports[0].topics[0].evidenceIds = ['e5'])),
    ),
  /dailyReports.*不存在的原文/,
);
assert.throws(
  () =>
    read(
      bad(
        f =>
          (f.extensions.dailyReports[0].memberProfiles = [
            f.members[0].profile,
          ]),
      ),
    ),
  /dailyReports.*只能引用/,
);
assert.throws(
  () =>
    read(
      bad(f => (f.extensions.dailyReports[0].hotWords[0].evidenceIds = ['e4'])),
    ),
  /dailyReports/,
);
assert.throws(
  () =>
    read(
      bad(
        f =>
          (f.extensions.dailyReports[0].memberProfiles = [
            { ...f.members[0].profile, memberId: 'missing' },
          ]),
      ),
    ),
  /成员 missing 不存在/,
);

const ready = bad(f => {
  for (let n = 8; n <= 10; n++)
    f.messages.push({
      id: `e${n}`,
      memberId: 'm1',
      time: '2026-12-18 12:00:00',
      type: 'text',
      text: '跑步安排',
      replyToMemberId: null,
    });
  const profile = structuredClone(f.members[0].profile);
  profile.label = '当天跑步组织者';
  profile.evidenceIds = ['e1', 'e3', 'e8'];
  profile.roast.evidenceIds = ['e1', 'e3'];
  profile.traits.forEach(t => {
    t.evidenceIds = ['e1', 'e3'];
  });
  f.extensions.dailyReports[0].memberProfiles = [profile];
});
assert.equal(
  reportForDate(read(ready), '2026-12-18').members[0].profile.label,
  '当天跑步组织者',
);
assert.equal(reportForDate(read(ready), '2026-12-20').members[0].profile, null);

function storage() {
  const map = new Map();
  return {
    getItem: k => map.get(k) || null,
    setItem: (k, v) => map.set(k, v),
    removeItem: k => map.delete(k),
  };
}
const session = storage();
const local = storage();
const initial = read(require('../examples/相亲相爱一家人.json'));
const separate = read({ ...analysisExample('另一天'), reportId: 'separate' });
const legacyHistoryKey = 'lidabenshi-reports-v1';
const legacySessionKey = 'lidabenshi-report-session-v1';
const legacyReports = [
  reportToAnalysisFile(separate),
  reportToAnalysisFile(report),
];
local.setItem(legacyHistoryKey, JSON.stringify(legacyReports));
session.setItem(
  legacySessionKey,
  JSON.stringify({
    currentReportId: report.reportId,
    date: '2026-12-20',
    reports: legacyReports,
  }),
);
const fresh = loadReportSession(initial, session, local);
assert.equal(fresh.report, initial, '未导入时只有默认家族群示例，旧缓存不混入');
assert.equal(fresh.restored, false);
assert.equal(fresh.date, null);
assert.equal(
  local.getItem(legacyHistoryKey),
  JSON.stringify(legacyReports),
  '读取默认报告不修改存储',
);
local.setItem('lidabenshi-skin', 'glass');
session.setItem(REPORT_SESSION_KEY, 'current-marker');
clearLegacyReportStorage(session);
assert.equal(local.getItem(legacyHistoryKey), JSON.stringify(legacyReports), '旧 localStorage 不再读写');
assert.equal(session.getItem(legacySessionKey), null, '清理旧多报告会话');
assert.equal(local.getItem('lidabenshi-skin'), 'glass', '保留皮肤偏好');
assert.equal(
  session.getItem(REPORT_SESSION_KEY),
  'current-marker',
  '保留当前单份报告',
);
assert.doesNotThrow(() =>
  clearLegacyReportStorage(
    {
      removeItem() {
        throw new Error('disabled');
      },
    },
    local,
  ),
);
session.removeItem(REPORT_SESSION_KEY);
assert.equal(loadReportSession(initial).report, initial);
assert.equal(saveReportSession(session, report, '2026-12-20'), true);
const restored = loadReportSession(initial, session);
assert.equal(restored.restored, true);
assert.equal(restored.report.reportId, report.reportId);
assert.equal(restored.date, '2026-12-20');
assert.equal(
  restored.report.stats.totalMessages,
  6,
  '缓存完整区间，不存筛选后的子集',
);
assert.equal(
  reportForDate(restored.report, restored.date).stats.totalMessages,
  3,
);
assert.deepEqual(
  Object.keys(JSON.parse(session.getItem(REPORT_SESSION_KEY))).sort(),
  ['date', 'report'],
  '缓存只存一份文件及日期',
);
assert.equal(saveReportSession(session, separate, null), true);
const replaced = loadReportSession(initial, session);
assert.equal(
  replaced.report.reportId,
  separate.reportId,
  '第二次导入覆盖第一次',
);
assert.equal(replaced.date, null, '新文件重置日期选择');
assert.ok(
  !session.getItem(REPORT_SESSION_KEY).includes('多日测试群'),
  '旧导入内容不再保存',
);
assert.equal(saveReportSession(session, report, '2026-12-18'), true);
assert.equal(loadReportSession(initial, session).date, '2026-12-18');
assert.equal(saveReportSession(session, report, null), true);
assert.equal(loadReportSession(initial, session).date, null);
assert.equal(saveReportSession(session, report, '2099-01-01'), true);
assert.equal(
  loadReportSession(initial, session).date,
  null,
  '无效日期回退全部日期',
);
assert.equal(saveReportSession(session, unknownReport, UNDATED), true);
assert.equal(loadReportSession(initial, session).date, UNDATED);
session.setItem(REPORT_SESSION_KEY, '{broken');
assert.equal(loadReportSession(initial, session, local).restored, false);
assert.equal(
  loadReportSession(initial, session, local).report,
  initial,
  '损坏会话不回退到旧历史',
);
assert.equal(
  loadReportSession(initial, storage(), local).report,
  initial,
  '空会话显示默认示例',
);
session.setItem(
  REPORT_SESSION_KEY,
  JSON.stringify({ report: { schemaVersion: 'invalid' } }),
);
assert.equal(
  loadReportSession(initial, session).report,
  initial,
  '无效报告不恢复',
);
assert.equal(
  saveReportSession(
    {
      setItem() {
        throw new Error('quota');
      },
    },
    report,
    null,
  ),
  false,
);
assert.equal(saveReportSession(session, separate, null), true);
assert.equal(
  saveReportSession(
    {
      setItem() {
        throw new Error('quota');
      },
      removeItem: session.removeItem,
    },
    report,
    '2026-12-18',
  ),
  false,
);
assert.equal(
  session.getItem(REPORT_SESSION_KEY),
  null,
  '最新文件保存失败时清除过时文件，避免刷新倒退',
);

// 同 ID 的手工导入也按文件保留；预览升级应读取本版本的头像。
const tab = storage();
assert.equal(loadReportView(initial, tab).skipGuide, false);
const edited = read({ ...analysisExample('我的导入报告'), reportId: initial.reportId });
saveReportSession(tab, edited, null);
const storedImport = tab.getItem(REPORT_SESSION_KEY);
rememberReportView(tab, true);
const nextDemo = { ...initial, group: { ...initial.group, name: '新版内置示例' } };
const afterUpdate = loadReportView(nextDemo, tab);
assert.equal(afterUpdate.report, nextDemo);
assert.equal(afterUpdate.skipGuide, true);
assert.equal(afterUpdate.imported.report.group.name, edited.group.name);
assert.equal(tab.getItem(REPORT_SESSION_KEY), storedImport);
rememberReportView(tab, false);
assert.equal(loadReportView(nextDemo, tab).report.group.name, edited.group.name);
const previewOnly = storage();
rememberReportView(previewOnly, true);
assert.equal(loadReportView(nextDemo, previewOnly).report, nextDemo);
assert.equal(previewOnly.getItem(REPORT_SESSION_KEY), null);

const prompt = externalAIPrompt({
  groupName: '吉安老表在深圳',
  date: '2026-12-18',
  endDate: '2026-12-20',
  source: 'wechat-cli',
});
assert.ok(
  prompt.includes('最后生成可直接下载JSON文件，如 吉安老表在深圳.json。'),
);
assert.ok(
  prompt.includes('最终生成并返回可直接下载的 吉安老表在深圳.json 文件'),
);
assert.ok(prompt.includes('extensions.dailyReports'));
assert.ok(prompt.includes('证据只引用当天的 messages.id'));
console.log(
  '多日切换与会话缓存验证通过：单日统计、独立 AI 分析、证据边界、旧数据兼容、刷新恢复与缓存异常。',
);
