import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { CaseModal } from './components/CaseModal';
import { Header } from './components/Header';
import { HeroIllustration } from './components/HeroIllustration';
import { PanoramaView } from './components/views/PanoramaView';
import {
  DEFAULT_COMPLETED_MODULES,
  DEFAULT_COMPLETED_SOPS,
  DELIVERY_STAGES,
  KNOWLEDGE_DOMAINS,
  LIFECYCLE_STEPS,
  STORAGE_KEYS,
} from './data/panoramaData';
import { PANORAMA_ASSET_COUNTS } from './data/panoramaSummary';
import type {
  DeliveryNavTarget,
  KnowledgeNavTarget,
  NavId,
  ProjectsNavTarget,
  SearchResultItem,
  SelectedNode,
} from './types/panorama';
import {
  APP_BIZ_WORKBENCH_KEY,
  APP_TOOL_REVIEWS_KEY,
  APP_WATCHLIST_KEY,
  applyBackupPayload,
  parseAndValidateBackup,
  serializeBackup,
} from './utils/backupStorage';
import { runLazySearch } from './utils/lazySearchLoader';
import {
  EMPTY_BUSINESS_WORKBENCH,
  EXTRA_STORAGE_KEYS,
  STORAGE_SYNC_EVENT,
  type BusinessWorkbenchData,
} from './utils/learningSystem';
import {
  findNextPendingSop,
  getSopCompletionPercent,
  getTotalModuleCount,
  getTotalSopCount,
} from './utils/metrics';
import { LAB_HOME_PROJECT, type LabId } from './utils/principleLabs';

const DetailDrawer = lazy(() =>
  import('./components/DetailDrawer').then((m) => ({ default: m.DetailDrawer }))
);
const KnowledgeView = lazy(() =>
  import('./components/views/KnowledgeView').then((m) => ({ default: m.KnowledgeView }))
);
const ProjectsView = lazy(() =>
  import('./components/views/ProjectsView').then((m) => ({ default: m.ProjectsView }))
);
const DeliveryView = lazy(() =>
  import('./components/views/DeliveryView').then((m) => ({ default: m.DeliveryView }))
);
const BusinessView = lazy(() =>
  import('./components/views/BusinessView').then((m) => ({ default: m.BusinessView }))
);
const RoadmapView = lazy(() =>
  import('./components/views/RoadmapView').then((m) => ({ default: m.RoadmapView }))
);

function ViewLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl p-10 bg-white dark:bg-[#0f2554]/85 border border-slate-200/80 dark:border-blue-400/20 flex items-center justify-center gap-3 text-sm text-slate-500 dark:text-blue-200/80"
    >
      <span className="w-4 h-4 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
      <span>正在加载视图模块…</span>
    </div>
  );
}

const WATCHLIST_STORAGE_KEY = APP_WATCHLIST_KEY;
const TOOL_REVIEWS_KEY = APP_TOOL_REVIEWS_KEY;
const WORKBENCH_KEY = APP_BIZ_WORKBENCH_KEY;

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadStringArray(key: string, fallback: string[]): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every((i) => typeof i === 'string')
      ? parsed
      : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeNav, setActiveNav] = useState<NavId>('panorama');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  const [completedSops, setCompletedSops] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.sops, DEFAULT_COMPLETED_SOPS)
  );
  const [completedModules, setCompletedModules] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.modules, DEFAULT_COMPLETED_MODULES)
  );
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    loadStringArray(WATCHLIST_STORAGE_KEY, [])
  );
  const [toolReviewDates, setToolReviewDates] = useState<Record<string, string>>(() =>
    loadJson<Record<string, string>>(TOOL_REVIEWS_KEY, {})
  );
  const [businessWorkbench, setBusinessWorkbench] = useState<BusinessWorkbenchData>(() =>
    loadJson<BusinessWorkbenchData>(WORKBENCH_KEY, EMPTY_BUSINESS_WORKBENCH)
  );
  const [tutorialDoneCount, setTutorialDoneCount] = useState<number>(() => {
    const raw = loadJson<{ completedSteps?: Record<string, boolean> }>(
      EXTRA_STORAGE_KEYS.projectTutorials,
      {}
    );
    return Object.values(raw.completedSteps ?? {}).filter(Boolean).length;
  });
  const [quizMasteredCount, setQuizMasteredCount] = useState<number>(() => {
    const raw = loadJson<{ answeredCorrect?: Record<string, boolean> }>(
      EXTRA_STORAGE_KEYS.dailyReview,
      {}
    );
    return Object.values(raw.answeredCorrect ?? {}).filter(Boolean).length;
  });

  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null);
  const [drawerHistory, setDrawerHistory] = useState<SelectedNode[]>([]);
  const [activeSopKey, setActiveSopKey] = useState<string | null>(null);
  const [targetFlowId, setTargetFlowId] = useState<
    'login' | 'import' | 'create' | 'payment' | 'ai-report' | undefined
  >(undefined);
  const [targetProject, setTargetProject] = useState<'order' | 'zhida' | undefined>(undefined);
  const [targetLabId, setTargetLabId] = useState<LabId | undefined>(undefined);
  const [focusLabTick, setFocusLabTick] = useState<number>(0);
  const [knowledgeTarget, setKnowledgeTarget] = useState<KnowledgeNavTarget | undefined>(undefined);
  const [deliveryTarget, setDeliveryTarget] = useState<DeliveryNavTarget | undefined>(undefined);
  const [businessTarget, setBusinessTarget] = useState<
    { tab: 'sim' | 'systems' | 'workbench'; nonce: number } | undefined
  >(undefined);
  const [projectsTarget, setProjectsTarget] = useState<ProjectsNavTarget | undefined>(undefined);

  const handleOpenKnowledgeTarget = (target: Omit<KnowledgeNavTarget, 'nonce'>) => {
    setKnowledgeTarget({ ...target, nonce: Date.now() });
    setActiveNav('knowledge');
  };

  const handleOpenDeliveryTarget = (target: Omit<DeliveryNavTarget, 'nonce'>) => {
    setDeliveryTarget({ ...target, nonce: Date.now() });
    setActiveNav('delivery');
  };

  const handleOpenBusinessTarget = (tab: 'sim' | 'systems' | 'workbench') => {
    setBusinessTarget({ tab, nonce: Date.now() });
    setActiveNav('business');
  };

  const handleOpenProjectsTarget = (target: Omit<ProjectsNavTarget, 'nonce'>) => {
    setProjectsTarget({ ...target, nonce: Date.now() });
    setActiveNav('projects');
  };

  const handleOpenProjectLab = (labId: LabId) => {
    const project = LAB_HOME_PROJECT[labId] ?? 'order';
    setTargetProject(project);
    setTargetLabId(labId);
    setFocusLabTick((t) => t + 1);
    setActiveNav('projects');
  };

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSearchDropdown, setShowSearchDropdown] = useState<boolean>(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [hasUnreadNotice, setHasUnreadNotice] = useState<boolean>(false);
  const [caseModalOpen, setCaseModalOpen] = useState<boolean>(false);

  const [runningPipelineIndex, setRunningPipelineIndex] = useState<number>(-1);
  const pipelineTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = (message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.sops, JSON.stringify(completedSops));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedSops]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.modules, JSON.stringify(completedModules));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedModules]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlistIds));
      window.localStorage.setItem(TOOL_REVIEWS_KEY, JSON.stringify(toolReviewDates));
      window.localStorage.setItem(WORKBENCH_KEY, JSON.stringify(businessWorkbench));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchlistIds, toolReviewDates, businessWorkbench]);

  const openNodeWithHistory = (next: SelectedNode | null) => {
    if (!next) {
      setSelectedNode(null);
      setDrawerHistory([]);
      return;
    }
    setSelectedNode((curr) => {
      if (curr) {
        setDrawerHistory((prev) => [...prev.slice(-12), curr]);
      }
      return next;
    });
  };

  const handleDrawerBack = () => {
    setDrawerHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setSelectedNode(previous);
      return prev.slice(0, -1);
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.innerWidth < 640) {
          setMobileSearchOpen(true);
        } else {
          searchInputRef.current?.focus();
        }
      } else if (e.key === 'Escape') {
        setSelectedNode(null);
        setDrawerHistory([]);
        setCaseModalOpen(false);
        setShowSearchDropdown(false);
        setShowNotifications(false);
        setMobileSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (pipelineTimerRef.current) window.clearInterval(pipelineTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const totalSopCount = useMemo(() => getTotalSopCount(LIFECYCLE_STEPS), []);
  const sopPercent = useMemo(
    () => getSopCompletionPercent(completedSops, totalSopCount),
    [completedSops, totalSopCount]
  );
  const nextPendingSop = useMemo(
    () => findNextPendingSop(LIFECYCLE_STEPS, completedSops),
    [completedSops]
  );
  const totalModuleCount = useMemo(() => getTotalModuleCount(KNOWLEDGE_DOMAINS), []);

  useEffect(() => {
    if (!showNotifications) return;
    const raw = loadJson<{ completedSteps?: Record<string, boolean> }>(
      EXTRA_STORAGE_KEYS.projectTutorials,
      {}
    );
    setTutorialDoneCount(Object.values(raw.completedSteps ?? {}).filter(Boolean).length);
    const quizRaw = loadJson<{ answeredCorrect?: Record<string, boolean> }>(
      EXTRA_STORAGE_KEYS.dailyReview,
      {}
    );
    setQuizMasteredCount(Object.values(quizRaw.answeredCorrect ?? {}).filter(Boolean).length);
  }, [showNotifications]);

  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    let cancelled = false;
    runLazySearch(trimmed).then((items) => {
      if (!cancelled) setSearchResults(items);
    });
    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  const handleToggleSop = (key: string, label: string) => {
    const exists = completedSops.includes(key);
    setCompletedSops((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
    notify(exists ? `已取消完成：${label}` : `已完成 SOP：${label}`);
  };

  const handleToggleModule = (domainId: number, moduleIdx: number, name: string) => {
    const key = `${domainId}-${moduleIdx}`;
    const exists = completedModules.includes(key);
    setCompletedModules((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
    notify(exists ? `已取消掌握：${name}` : `已掌握模块：${name}`);
  };

  const handleToggleWatchlist = (id: string, title: string) => {
    const exists = watchlistIds.includes(id);
    setWatchlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    notify(exists ? `已移出学习清单：${title}` : `已加入学习清单：${title}`);
  };

  const handleMarkToolReviewed = (toolId: string, title: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setToolReviewDates((prev) => ({ ...prev, [toolId]: today }));
    notify(`已标记工具复核：${title}（${today}）`);
  };

  const handleResetProgress = () => {
    setCompletedSops(DEFAULT_COMPLETED_SOPS);
    setCompletedModules(DEFAULT_COMPLETED_MODULES);
    notify('已恢复初始演示学习进度');
  };

  const handleExportBackup = () => {
    try {
      const json = serializeBackup(window.localStorage);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `alvibecoding-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify(`已导出完整学习进度备份（含 ${PANORAMA_ASSET_COUNTS.projectTutorials} 套教程打卡、笔记与自测）`);
    } catch {
      notify('导出备份失败，请检查浏览器权限');
    }
  };

  const handleImportBackup = async (file: File) => {
    try {
      const raw = await file.text();
      const result = parseAndValidateBackup(raw);
      if (!result.ok) {
        notify(`恢复失败：${result.error}`);
        return;
      }
      const count = applyBackupPayload(result.payload, window.localStorage);
      const nextTheme = result.payload.data[STORAGE_KEYS.theme];
      if (nextTheme === 'dark' || nextTheme === 'light') {
        setIsDark(nextTheme === 'dark');
      }
      setCompletedSops(loadStringArray(STORAGE_KEYS.sops, DEFAULT_COMPLETED_SOPS));
      setCompletedModules(loadStringArray(STORAGE_KEYS.modules, DEFAULT_COMPLETED_MODULES));
      setWatchlistIds(loadStringArray(WATCHLIST_STORAGE_KEY, []));
      setToolReviewDates(loadJson<Record<string, string>>(TOOL_REVIEWS_KEY, {}));
      setBusinessWorkbench(loadJson<BusinessWorkbenchData>(WORKBENCH_KEY, EMPTY_BUSINESS_WORKBENCH));
      const tutRaw = loadJson<{ completedSteps?: Record<string, boolean> }>(
        EXTRA_STORAGE_KEYS.projectTutorials,
        {}
      );
      setTutorialDoneCount(Object.values(tutRaw.completedSteps ?? {}).filter(Boolean).length);
      const quizRaw = loadJson<{ answeredCorrect?: Record<string, boolean> }>(
        EXTRA_STORAGE_KEYS.dailyReview,
        {}
      );
      setQuizMasteredCount(Object.values(quizRaw.answeredCorrect ?? {}).filter(Boolean).length);
      window.dispatchEvent(new Event(STORAGE_SYNC_EVENT));
      notify(`已成功恢复 ${count} 项本地学习数据与笔记`);
    } catch {
      notify('读取备份文件失败，请重试');
    }
  };

  const handleRunPipeline = () => {
    if (pipelineTimerRef.current) window.clearInterval(pipelineTimerRef.current);
    setRunningPipelineIndex(0);
    let idx = 0;
    pipelineTimerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= DELIVERY_STAGES.length) {
        if (pipelineTimerRef.current) window.clearInterval(pipelineTimerRef.current);
        setRunningPipelineIndex(DELIVERY_STAGES.length);
        notify('CI/CD 模拟流水线 6 个阶段全部通过验证');
        window.setTimeout(() => setRunningPipelineIndex(-1), 2200);
      } else {
        setRunningPipelineIndex(idx);
      }
    }, 650);
  };

  const handleSelectSearchResult = (item: SearchResultItem) => {
    if (item.navAction?.nav === 'knowledge' && item.navAction.knowledgeTarget) {
      setSelectedNode(null);
      handleOpenKnowledgeTarget(item.navAction.knowledgeTarget);
    } else if (item.navAction?.nav === 'delivery' && item.navAction.deliveryTarget) {
      setSelectedNode(null);
      handleOpenDeliveryTarget(item.navAction.deliveryTarget);
    } else if (item.navAction?.nav === 'projects' && item.navAction.projectsTarget) {
      setSelectedNode(null);
      handleOpenProjectsTarget(item.navAction.projectsTarget);
    } else {
      setSelectedNode(item.data);
      if (item.data.kind === 'lifecycle' && item.data.sopKey) {
        setActiveSopKey(item.data.sopKey);
      } else if (item.data.kind === 'lifecycle') {
        setActiveSopKey(item.data.payload.sopSteps[0]?.key ?? null);
      }
    }
    setSearchQuery('');
    setShowSearchDropdown(false);
    setMobileSearchOpen(false);
  };

  const handleOpenFlowInProjects = (
    flowId: 'login' | 'import' | 'create' | 'payment' | 'ai-report'
  ) => {
    setTargetFlowId(flowId);
    setActiveNav('projects');
  };

  const handleContinueNextSop = () => {
    if (nextPendingSop) {
      setSelectedNode({ kind: 'lifecycle', payload: nextPendingSop.step });
      setActiveSopKey(nextPendingSop.sop.key);
    } else {
      setSelectedNode({ kind: 'lifecycle', payload: LIFECYCLE_STEPS[0] });
      setActiveSopKey(LIFECYCLE_STEPS[0].sopSteps[0]?.key ?? null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f0f5fc] dark:bg-[#05112c] text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showSearchDropdown={showSearchDropdown}
        onSearchFocusChange={setShowSearchDropdown}
        searchResults={searchResults}
        onSelectSearchResult={handleSelectSearchResult}
        searchInputRef={searchInputRef}
        mobileSearchOpen={mobileSearchOpen}
        onToggleMobileSearch={() => setMobileSearchOpen((prev) => !prev)}
        showNotifications={showNotifications}
        onToggleNotifications={() => {
          setShowNotifications((prev) => !prev);
          setHasUnreadNotice(false);
        }}
        onCloseNotifications={() => setShowNotifications(false)}
        hasUnreadNotice={hasUnreadNotice}
        sopDoneCount={completedSops.length}
        sopTotalCount={totalSopCount}
        moduleDoneCount={completedModules.length}
        moduleTotalCount={totalModuleCount}
        tutorialDoneCount={tutorialDoneCount}
        tutorialTotalCount={PANORAMA_ASSET_COUNTS.projectTutorialSteps}
        quizMasteredCount={quizMasteredCount}
        quizTotalCount={PANORAMA_ASSET_COUNTS.dailyQuiz}
        onResetProgress={handleResetProgress}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onOpenTutorials={() => handleOpenProjectsTarget({ subTab: 'tutorial' })}
        onOpenQuiz={() => {
          setActiveNav('panorama');
          window.setTimeout(() => {
            document
              .getElementById('daily-review-section')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4">
        {/* Panorama Hero Banner (shown on overview tab so sub-views keep full viewport presence) */}
        {activeNav === 'panorama' && (
        <section className="rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-[#0a2359] via-[#0e3278] to-[#081b47] text-white border border-blue-400/20 shadow-lg shadow-blue-950/15 overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center relative z-10">
            <div className="lg:col-span-7 space-y-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white">
                  全栈产品开发与交付全景图
                </h1>
                <p className="text-xs sm:text-sm text-blue-100/85 mt-2 max-w-2xl leading-relaxed">
                  打通产品构思、全栈实现、AI 辅助交付与商业运营的完整闭环，融合{' '}
                  <strong className="text-white">{PANORAMA_ASSET_COUNTS.realKnowledge} 条真实知识</strong>、
                  {PANORAMA_ASSET_COUNTS.originalSections} 节图解、{PANORAMA_ASSET_COUNTS.workedExamples} 实战示例、
                  {PANORAMA_ASSET_COUNTS.errorClinic} 报错诊所、
                  {PANORAMA_ASSET_COUNTS.templatesTotal} 套模板、
                  {PANORAMA_ASSET_COUNTS.terminalCommands} 组终端命令、{totalSopCount} 步生产 SOP 与{' '}
                  <strong className="text-white">{PANORAMA_ASSET_COUNTS.projectTutorials} 套保姆级实战教程</strong>（含双演练台）。
                </p>
                <p className="text-xs font-semibold text-amber-200/95 mt-1.5 tracking-wide">
                  核心判断：AI 生成代码的能力，不等于软件交付的能力。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleContinueNextSop}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-sm transition-colors"
                >
                  <span>
                    {nextPendingSop
                      ? `继续：${nextPendingSop.sop.label}`
                      : '查看已完成全部 SOP'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNav('knowledge')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors"
                >
                  <span>进入知识图解手册</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleOpenKnowledgeTarget({
                      tab: 'explore',
                      exploreSubTab: 'errors',
                      errorQuery: '',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/15 border border-white/15 text-blue-100 hover:text-white transition-colors"
                >
                  <span>报错反查诊所</span>
                </button>
              </div>

              {/* SOP Progress Bar */}
              <div className="pt-2 max-w-xl">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs mb-1.5">
                  <span className="font-semibold text-blue-100 tabular-nums whitespace-nowrap">
                    生产 SOP 进度：{completedSops.length} / {totalSopCount} 步（{sopPercent}%）
                  </span>
                  <span className="font-mono text-[11px] text-sky-200/95 tabular-nums whitespace-nowrap">
                    模块掌握 {completedModules.length}/{totalModuleCount}（8领域×4）· 收藏 {watchlistIds.length}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 transition-all duration-300"
                    style={{ width: `${sopPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="hidden lg:flex lg:col-span-5 justify-end">
              <HeroIllustration />
            </div>
          </div>
        </section>
        )}

        {/* Active view */}
        {activeNav === 'panorama' && (
          <PanoramaView
            isDark={isDark}
            selectedNode={selectedNode}
            activeSopKey={activeSopKey}
            completedSops={completedSops}
            runningPipelineIndex={runningPipelineIndex}
            onRunPipeline={handleRunPipeline}
            onSelectNode={openNodeWithHistory}
            onSelectSopKey={setActiveSopKey}
            onOpenCaseModal={() => setCaseModalOpen(true)}
            onNavigateTab={setActiveNav}
            onOpenKnowledgeStages={() => handleOpenKnowledgeTarget({ tab: 'stages' })}
            onOpenBusinessSystems={() => handleOpenBusinessTarget('systems')}
            onOpenTutorials={() => handleOpenProjectsTarget({ subTab: 'tutorial' })}
          />
        )}

        {activeNav !== 'panorama' && (
          <Suspense fallback={<ViewLoadingFallback />}>
            {activeNav === 'knowledge' && (
              <KnowledgeView
                isDark={isDark}
                completedModules={completedModules}
                onToggleModule={handleToggleModule}
                onNavigateTab={setActiveNav}
                onOpenProjectLab={handleOpenProjectLab}
                watchlistIds={watchlistIds}
                onToggleWatchlist={handleToggleWatchlist}
                onSelectNode={openNodeWithHistory}
                navTarget={knowledgeTarget}
                onNotify={notify}
              />
            )}

            {activeNav === 'projects' && (
              <ProjectsView
                isDark={isDark}
                onNotify={notify}
                onSelectNode={openNodeWithHistory}
                initialFlowId={targetFlowId}
                initialProject={targetProject}
                initialLabId={targetLabId}
                focusLabTick={focusLabTick}
                navTarget={projectsTarget}
              />
            )}

            {activeNav === 'delivery' && (
              <DeliveryView
                isDark={isDark}
                runningPipelineIndex={runningPipelineIndex}
                onRunPipeline={handleRunPipeline}
                onSelectNode={openNodeWithHistory}
                toolReviewDates={toolReviewDates}
                onMarkToolReviewed={handleMarkToolReviewed}
                navTarget={deliveryTarget}
                onNotify={notify}
              />
            )}

            {activeNav === 'business' && (
              <BusinessView
                isDark={isDark}
                onSelectNode={openNodeWithHistory}
                businessWorkbench={businessWorkbench}
                onBusinessWorkbenchChange={setBusinessWorkbench}
                onNotify={notify}
                navTarget={businessTarget}
              />
            )}

            {activeNav === 'roadmap' && (
              <RoadmapView
                isDark={isDark}
                onSelectNode={openNodeWithHistory}
                onNavigateTab={setActiveNav}
              />
            )}
          </Suspense>
        )}
      </main>

      {/* Global footer with concise honest disclaimer */}
      <footer className="bg-[#081d4c] text-blue-100/80 border-t border-blue-400/20 mt-6">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center font-extrabold text-[10px] text-white">
              A
            </span>
            <span className="font-semibold text-white">Alvibecoding</span>
            <span className="opacity-65">· 全栈产品开发与交付全景图</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-blue-200/75">
            <Info className="w-3.5 h-3.5 shrink-0 text-sky-300" />
            <span>
              知识库共 {PANORAMA_ASSET_COUNTS.realKnowledge} 条真实条目（零死链校验，统计口径见知识体系）· 团长订单助手与智答云均为虚构设计演练案例（模拟器为前端确定性模拟）
            </span>
          </div>
        </div>
      </footer>

      {selectedNode && (
        <Suspense fallback={null}>
          <DetailDrawer
            isDark={isDark}
            selectedNode={selectedNode}
            onClose={() => openNodeWithHistory(null)}
            onSelectNode={openNodeWithHistory}
            activeSopKey={activeSopKey}
            onSelectSopKey={setActiveSopKey}
            completedSops={completedSops}
            onToggleSop={handleToggleSop}
            completedModules={completedModules}
            onToggleModule={handleToggleModule}
            watchlistIds={watchlistIds}
            onToggleWatchlist={handleToggleWatchlist}
            onNavigateTab={setActiveNav}
            onOpenKnowledgeTarget={handleOpenKnowledgeTarget}
            onOpenDeliveryTarget={handleOpenDeliveryTarget}
            onOpenCaseModal={() => setCaseModalOpen(true)}
            onOpenFlowInProjects={handleOpenFlowInProjects}
            onOpenTutorialStep={(tutorialId, stepNo) =>
              handleOpenProjectsTarget({ subTab: 'tutorial', tutorialId, stepNo })
            }
            canGoBack={drawerHistory.length > 0}
            onGoBack={handleDrawerBack}
            onNotify={notify}
          />
        </Suspense>
      )}

      <CaseModal
        open={caseModalOpen}
        onClose={() => setCaseModalOpen(false)}
        onNotify={notify}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl border border-blue-400/30"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
