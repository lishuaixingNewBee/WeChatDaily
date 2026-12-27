import codexLogo from '@/assets/group/codex-logo.webp';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useEntryDialogs } from '@/hooks/useEntryDialogs';
import { useMemberAvatars } from '@/hooks/useMemberAvatars';
import { useReportCollection } from '@/hooks/useReportCollection';
import { useServiceWorker } from '@/hooks/useServiceWorker';
import type { Skin } from '@/hooks/useSkin';
import { useWheelNavigation } from '@/hooks/useWheelNavigation';
import { reportAsText, saveFile } from '@/lib/group/ai';
import { reportToAnalysisFile } from '@/lib/group/analysisFile';
import { reportForDate } from '@/lib/group/reportDates';
import {
  type GroupMember,
  type GroupReport,
  validateReport,
} from '@/lib/group/reportSchema';
import {
  clearLegacyReportStorage,
  rememberReportView,
  saveReportSession,
} from '@/lib/group/reportSession';
import {
  ArrowDownToLine,
  CheckCircle2,
  Compass,
  MessageCircle,
  BarChart3,
  X,
} from 'lucide-react';
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AvatarManager } from './AvatarManager';
import { YearFilmEntry } from './year-film/YearFilmEntry';
import { EntryGuide } from './EntryGuide';
import { EvaluationScene, type EvaluationSceneChange } from './EvaluationScene';
import { EvidenceDialog, MemberDialog } from './GroupDialogs';
import { GroupFooter } from './GroupFooter';
import { GroupHeader } from './GroupHeader';
import { GroupReportView } from './GroupReportView';
import { ImportDataDialog } from './ImportDataDialog';
import type { EvaluationMode } from './MemberEvaluation';
import { MembersView } from './MembersView';
import { OverviewDashboard } from './OverviewDashboard';
import { RankingsView } from './RankingsMembers';
import { type DanmakuBurst, ReportDanmaku } from './ReportDanmaku';
import { ReportSwitcher } from './ReportSwitcher';
import { SkinSwitch } from './SkinSwitch';
import './ImportControls.css';
import { ServiceWorkerNotice } from './ServiceWorkerNotice';

const NetworkView = lazy(() =>
  import('./GroupCharts').then(module => ({ default: module.NetworkView })),
);
const StatisticsView = lazy(() =>
  import('./GroupCharts').then(module => ({ default: module.StatisticsView })),
);
const WorkbenchSettings = lazy(() =>
  import('./WorkbenchSettings').then(module => ({
    default: module.WorkbenchSettings,
  })),
);
export default function GroupAssistant({
  initialReport,
  skin,
  onSkin,
  embedded = false,
  onExitShared,
  backgroundPreview = false,
}: { initialReport: GroupReport; skin: Skin; onSkin: (skin: Skin) => void; embedded?: boolean; onExitShared?: () => void; backgroundPreview?: boolean }) {
  const serviceWorker = useServiceWorker(!embedded && !backgroundPreview);
  const {
    report,
    setReport,
    reports,
    latestImportedId,
    importReport,
    initialDate,
    skipGuide,
  } = useReportCollection(initialReport, embedded || !!onExitShared || backgroundPreview);
  const [selectedDate, setSelectedDate] = useState<string | null>(initialDate);
  const sessionWarning = useRef(false);
  const { view, navigationView, changeView, turn } = useWheelNavigation();
  const { guide, importOpen, busy: entryBusy, request, afterExit } = useEntryDialogs(!embedded && !onExitShared && !backgroundPreview && !skipGuide);
  const [settingsSection, setSettingsSection] = useState('about');
  const [evaluationMode, setEvaluationMode] =
    useState<EvaluationMode>('objective');
  const [dialogEvaluationMode, setDialogEvaluationMode] =
    useState<EvaluationMode>('objective');
  const [evaluationScene, setEvaluationScene] =
    useState<EvaluationSceneChange | null>(null);
  const evaluationSequence = useRef(0);
  const finishEvaluationScene = useCallback(() => setEvaluationScene(null), []);
  function changeEvaluationMode(next: EvaluationMode, scope: 'list' | 'dialog' = 'list') {
    const current = scope === 'dialog' ? dialogEvaluationMode : evaluationMode;
    if (next === current) return;
    setEvaluationScene(
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? null
        : {
            from: current,
            to: next,
            sequence: ++evaluationSequence.current,
          },
    );
    if (scope === 'dialog') setDialogEvaluationMode(next);
    else setEvaluationMode(next);
  }
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [evidence, setEvidence] = useState<{ ids: string[]; commentary?: string } | null>(null);
  const [member, setMember] = useState<GroupMember | null>(null);
  function openMember(next: GroupMember) {
    setDialogEvaluationMode('objective');
    setEvaluationScene(null);
    setMember(next);
  }
  const [avatarsOpen, setAvatarsOpen] = useState(false);
  const [rankingBoard, setRankingBoard] = useState('all');
  const [danmaku, setDanmaku] = useState<Pick<
    DanmakuBurst,
    'sequence' | 'view'
  > | null>(null);
  const danmakuSequence = useRef(0);

  useEffect(() => {
    if (backgroundPreview) return;
    document.title = 'Lee大本事群聊助手';
    const transitionLogo = new Image();
    transitionLogo.src = codexLogo;
    try {
      clearLegacyReportStorage(window.sessionStorage);
    } catch {
      /* 浏览器禁用存储时仍可使用页面。 */
    }
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [backgroundPreview]);
  function notify(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 4500);
  }
  const {
    visibleReport: fullReport,
    overrides,
    updateAvatar,
    updateGroupAvatar,
    updateNickname,
  } = useMemberAvatars(report, notify, !backgroundPreview);
  const visibleReport = useMemo(
    () => reportForDate(fullReport, selectedDate),
    [fullReport, selectedDate],
  );
  useEffect(() => {
    if (guide || report === initialReport || fullReport.reportId !== latestImportedId) return;
    let saved = false;
    try {
      saved = saveReportSession(
        window.sessionStorage,
        fullReport,
        selectedDate,
      );
    } catch {
      /* 浏览器禁用存储时仍支持当前会话。 */
    }
    if (!saved && !sessionWarning.current) {
      sessionWarning.current = true;
      setToast(
        '报告已展示，浏览器缓存不可用或空间不足；刷新前请下载 JSON 保存。',
      );
    }
  }, [guide, report, initialReport, latestImportedId, fullReport, selectedDate]);
  const danmakuItems = useMemo(
    () =>
      danmaku?.view === 'daily'
        ? visibleReport.topics.map(topic => topic.title)
        : visibleReport.hotWords.map(word => word.text),
    [danmaku?.view, visibleReport.topics, visibleReport.hotWords],
  );
  function navigate(target: string) {
    const id = target.startsWith('rankings:') ? 'rankings' : target;
    const destination = id === 'topics' ? 'report' : id;
    if (destination === 'daily' || destination === 'report') {
      setDanmaku({
        sequence: ++danmakuSequence.current,
        view: destination,
      });
    } else setDanmaku(null);
    if (target.startsWith('rankings:')) setRankingBoard(target.slice(9));
    if (id === 'import') {
      request('import');
      return;
    }
    if (id === 'avatars') {
      setAvatarsOpen(true);
      return;
    }
    if (['protocol', 'product', 'about'].includes(id)) {
      setSettingsSection(id);
      changeView('settings');
    } else {
      changeView(id === 'topics' ? 'report' : id);
      if (id === 'settings') setSettingsSection('about');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (id === 'topics')
      setTimeout(
        () =>
          document
            .getElementById('report-topics')
            ?.scrollIntoView({ behavior: 'smooth' }),
        550,
      );
  }
  function acceptReport(value: GroupReport) {
    const checked = validateReport(value);
    importReport(checked);
    setSelectedDate(null);
    setMember(null);
    setEvidence(null);
    navigate('daily');
    notify('分析报告已展示，群报、画像和排行榜已更新。');
  }
  async function copyReport() {
    try {
      await navigator.clipboard.writeText(reportAsText(visibleReport));
      notify('群聊总结已复制，可以粘贴分享。');
    } catch {
      saveFile(
        `${report.group.name}-群报.txt`,
        reportAsText(visibleReport),
        'text/plain;charset=utf-8',
      );
      notify('已下载文本群报。');
    }
  }
  function openEvidence(ids: string[], commentary?: string) {
    setEvidence({ ids, commentary });
  }
  const common = {
    report: visibleReport,
    onMember: openMember,
    onEvidence: openEvidence,
    onNavigate: navigate,
    onGroupAvatar: updateGroupAvatar,
    onToast: notify,
  };
  function refreshForUpdate() {
    // 内置示例由新版本提供，不用旧快照覆盖用户导入的文件。
    if (report === initialReport) {
      serviceWorker.refresh();
      return;
    }
    let saved = false;
    try { saved = saveReportSession(window.sessionStorage, fullReport, selectedDate); }
    catch { /* 存储不可用时保留当前页面。 */ }
    if (!saved) {
      notify('当前报告暂时无法保存，请先下载完整报告 JSON 再刷新。');
      return;
    }
    serviceWorker.refresh();
  }
  return (
    <div className="group-app" inert={backgroundPreview || undefined}>
      {serviceWorker.available && <ServiceWorkerNotice
        refreshing={serviceWorker.refreshing} error={serviceWorker.error}
        onRefresh={refreshForUpdate} onLater={serviceWorker.dismiss}
      />}
      <div className="g-workspace">
        <GroupHeader view={navigationView} onNavigate={navigate}>
          <button
            type="button"
            className="header-import-button"
            title="一键分析"
            onClick={() => request('import')}
          >
            <BarChart3 size={15} aria-hidden="true" />
            <span>一键分析</span>
            <svg className="header-import-orbit" aria-hidden="true" focusable="false">
              <rect x="1" y="1" pathLength="100" />
            </svg>
            <i className="header-import-star" aria-hidden="true"><span>✦</span></i>
          </button>
          <SkinSwitch skin={skin} onSkin={onSkin} />
        </GroupHeader>
        <main className="g-main">
          <div className="workspace-controls">
            <div className="report-context">
              <span className="context-breadcrumb">
                <MessageCircle size={13} />
                <span className="context-group-name" title={report.group.name}>
                  {report.group.name}
                </span>
                <span className="context-divider">·</span>
                <time
                  className="context-period"
                  title={visibleReport.period.label}
                >
                  {visibleReport.period.label}
                </time>
              </span>
              <button
                type="button"
                className="context-icon-button"
                aria-label="下载完整报告 JSON"
                title="下载完整报告 JSON（含群头像与成员头像）"
                onClick={() =>
                  saveFile(
                    `${report.group.name}-完整报告.json`,
                    reportToAnalysisFile(fullReport),
                  )
                }
              >
                <ArrowDownToLine size={14} />
              </button>
              <button
                type="button"
                className="context-icon-button"
                aria-label="使用引导"
                title="使用引导"
                onClick={() => request('guide')}
              >
                <Compass size={14} />
              </button>
              {report.extensions?.demo === true && (
                <span className="mock-context-badge">内置 Mock · 虚构演示</span>
              )}
              <ReportSwitcher
                history={reports}
                initialReport={initialReport}
                report={report}
                date={selectedDate}
                onSelect={(next, date) => {
                  setReport(next);
                  setSelectedDate(date);
                  setMember(null);
                  setEvidence(null);
                  if (view === 'daily' || view === 'report')
                    setDanmaku({ sequence: ++danmakuSequence.current, view });
                  else setDanmaku(null);
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
              />
            </div>
            {['daily', 'statistics', 'network'].includes(view) && (
              <div
                className="overview-view-tabs g-tabs"
                aria-label="总览分析视图"
              >
                {[
                  ['daily', '群聊总览'],
                  ['statistics', '数据统计'],
                  ['network', '互动关系'],
                ].map(([id, title]) => (
                  <button
                    type="button"
                    data-overview={id}
                    key={id}
                    className={view === id ? 'active' : ''}
                    onClick={() => navigate(id)}
                  >
                    {title}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div
            className={`page-wheel-viewport turn-${turn.direction}`}
            data-turning={turn.stage !== 'idle'}
          >
            {turn.stage !== 'idle' && (
              <span
                key={turn.sequence}
                className="page-wheel-spinner"
                aria-hidden="true"
              >
                <img src={codexLogo} alt="" width={52} height={52} />
              </span>
            )}
            <div
              key={visibleReport.reportId}
              className="page-wheel-content"
              data-stage={turn.stage}
              data-page={view}
            >
              <Suspense
                fallback={
                  <div className="g-panel g-empty-small">正在打开页面…</div>
                }
              >
                {view === 'daily' && <OverviewDashboard {...common} animateName={!guide} />}
                {view === 'report' && (
                  <GroupReportView {...common} onCopy={copyReport} />
                )}
                {view === 'rankings' && (
                  <RankingsView
                    key={`${report.reportId}-${rankingBoard}`}
                    initialBoard={rankingBoard}
                    {...common}
                  />
                )}
                {view === 'members' && (
                  <MembersView
                    key={`${visibleReport.reportId}-${visibleReport.period.label}`}
                    {...common}
                    mode={evaluationMode}
                    onMode={changeEvaluationMode}
                    onManageAvatars={() => setAvatarsOpen(true)}
                  />
                )}
                {view === 'network' && (
                  <NetworkView key={report.reportId} {...common} />
                )}
                {view === 'statistics' && (
                  <StatisticsView report={visibleReport} />
                )}
                {view === 'settings' && (
                  <WorkbenchSettings
                    section={settingsSection}
                    onSection={id => {
                      setSettingsSection(id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    report={fullReport}
                    onReport={acceptReport}
                    onNavigate={navigate}
                  />
                )}
              </Suspense>
            </div>
          </div>
          <GroupFooter />
        </main>
      </div>
      {danmaku &&
        danmaku.view === view &&
        !entryBusy &&
        !member &&
        !evidence &&
        !avatarsOpen && (
          <ReportDanmaku
            key={`${visibleReport.reportId}-${danmaku.sequence}`}
            burst={{ ...danmaku, items: danmakuItems }}
          />
        )}
      {toast && (
        <output className="g-toast">
          <CheckCircle2 size={17} />
          {toast}
          <button
            type="button"
            aria-label="关闭通知"
            onClick={() => setToast('')}
          >
            <X size={14} />
          </button>
        </output>
      )}
      {member && (
        <MemberDialog
          member={member}
          celebrate={view === 'rankings'}
          mode={dialogEvaluationMode}
          onMode={next => changeEvaluationMode(next, 'dialog')}
          report={visibleReport}
          onClose={() => setMember(null)}
          onEvidence={openEvidence}
        />
      )}
      {evidence && (
        <EvidenceDialog
          ids={evidence.ids}
          commentary={evidence.commentary}
          report={visibleReport}
          onClose={() => setEvidence(null)}
        />
      )}
      <ImportDataDialog
        open={importOpen}
        onOpenChange={open => request(open ? 'import' : null)}
        onAfterClose={() => afterExit('import')}
        report={fullReport}
        onReport={acceptReport}
        onToast={notify}
      />
      {avatarsOpen && (
        <Dialog open onOpenChange={setAvatarsOpen}>
          <DialogContent className="g-dialog member-avatars-dialog">
            <DialogHeader>
              <DialogTitle>管理成员信息</DialogTitle>
              <DialogDescription>
                修改头像或昵称，所有页面同步更新，刷新和下载 JSON 都会保留。
              </DialogDescription>
            </DialogHeader>
            <div className="member-avatars-body">
              <AvatarManager
                report={fullReport}
                overrides={overrides}
                onAvatar={updateAvatar}
                onNickname={updateNickname}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
      {!backgroundPreview ? <YearFilmEntry
        key={JSON.stringify([report.group.id, report.reportId, report === initialReport])}
        identity={(embedded ? 'skill:' : '') + JSON.stringify([report.group.id, report.reportId, report === initialReport])}
        report={fullReport} autoInvite={embedded || view === 'daily'}
        blocked={entryBusy || avatarsOpen || !!member || !!evidence || !!evaluationScene}
      /> : null}
      <EntryGuide
        open={guide}
        onOpenChange={open => request(open ? 'guide' : null)}
        onAfterClose={() => afterExit('guide')}
        onPreview={() => {
          if (onExitShared) {
            try { rememberReportView(window.sessionStorage, true); }
            catch { /* 仍可退出分享链接。 */ }
            onExitShared();
            return;
          }
          setReport(initialReport);
          setSelectedDate(null);
          setMember(null);
          setEvidence(null);
          navigate('daily');
          request(null);
          notify('已加载「相亲相爱一家人」虚构家族群示例。');
        }}
        onImport={() => {
          request('import');
        }}
      />
      <EvaluationScene
        change={evaluationScene}
        onComplete={finishEvaluationScene}
      />
    </div>
  );
}
