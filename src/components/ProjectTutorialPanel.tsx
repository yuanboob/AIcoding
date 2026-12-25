import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Code2,
  Download,
  FolderTree,
  Layers,
  List,
  NotebookPen,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { PROJECT_TUTORIALS, TUTORIAL_DIFFICULTIES } from '../data/projectTutorials';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import type { SelectedNode } from '../types/panorama';
import type { ProjectTutorial, TutorialDifficulty } from '../types/projectTutorial';
import { copyTextToClipboard } from '../utils/clipboard';
import { EXTRA_STORAGE_KEYS, STORAGE_SYNC_EVENT } from '../utils/learningSystem';
import {
  EMPTY_TUTORIAL_PROGRESS,
  buildAllTutorialNotesMarkdown,
  buildStepTaskMarkdown,
  buildTutorialMarkdown,
  getAllTutorialsSummary,
  getTutorialProgress,
  tutorialCheckKey,
  tutorialNoteKey,
  tutorialStepKey,
  type TutorialProgressState,
} from '../utils/projectTutorialExport';
import { CodeBlock } from './CodeBlock';

const STORAGE_KEY = EXTRA_STORAGE_KEYS.projectTutorials;

function loadProgress(): TutorialProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_TUTORIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<TutorialProgressState>;
    return {
      completedSteps:
        parsed.completedSteps && typeof parsed.completedSteps === 'object'
          ? parsed.completedSteps
          : {},
      completedChecks:
        parsed.completedChecks && typeof parsed.completedChecks === 'object'
          ? parsed.completedChecks
          : {},
      stepNotes:
        parsed.stepNotes && typeof parsed.stepNotes === 'object'
          ? parsed.stepNotes
          : {},
    };
  } catch {
    return EMPTY_TUTORIAL_PROGRESS;
  }
}

const ACCENT_STYLES: Record<
  ProjectTutorial['accent'],
  { activeCard: string; badge: string; bar: string }
> = {
  blue: {
    activeCard: 'border-blue-500 bg-blue-50/85 dark:bg-blue-500/15 dark:border-sky-400',
    badge: 'bg-blue-600 text-white',
    bar: 'bg-blue-600 dark:bg-sky-400',
  },
  sky: {
    activeCard: 'border-sky-500 bg-sky-50/85 dark:bg-sky-500/15 dark:border-sky-400',
    badge: 'bg-sky-600 text-white',
    bar: 'bg-sky-600 dark:bg-sky-400',
  },
  emerald: {
    activeCard: 'border-emerald-500 bg-emerald-50/85 dark:bg-emerald-500/15 dark:border-emerald-400',
    badge: 'bg-emerald-600 text-white',
    bar: 'bg-emerald-600 dark:bg-emerald-400',
  },
  amber: {
    activeCard: 'border-amber-500 bg-amber-50/85 dark:bg-amber-500/15 dark:border-amber-400',
    badge: 'bg-amber-600 text-white',
    bar: 'bg-amber-500 dark:bg-amber-400',
  },
  indigo: {
    activeCard: 'border-indigo-500 bg-indigo-50/85 dark:bg-indigo-500/15 dark:border-indigo-400',
    badge: 'bg-indigo-600 text-white',
    bar: 'bg-indigo-600 dark:bg-indigo-400',
  },
  violet: {
    activeCard: 'border-violet-500 bg-violet-50/85 dark:bg-violet-500/15 dark:border-violet-400',
    badge: 'bg-violet-600 text-white',
    bar: 'bg-violet-600 dark:bg-violet-400',
  },
  cyan: {
    activeCard: 'border-cyan-500 bg-cyan-50/85 dark:bg-cyan-500/15 dark:border-cyan-400',
    badge: 'bg-cyan-600 text-white',
    bar: 'bg-cyan-600 dark:bg-cyan-400',
  },
  rose: {
    activeCard: 'border-rose-500 bg-rose-50/85 dark:bg-rose-500/15 dark:border-rose-400',
    badge: 'bg-rose-600 text-white',
    bar: 'bg-rose-600 dark:bg-rose-400',
  },
};

type ScaffoldTab = 'tree' | 'env' | 'schema';

interface ProjectTutorialPanelProps {
  activeTutorialId: string;
  onSelectTutorialId: (id: string) => void;
  initialStepNo?: number;
  focusStepTick?: number;
  onSelectNode: (node: SelectedNode) => void;
  onNotify: (message: string) => void;
  onOpenFlagshipSim?: (project: 'order' | 'zhida') => void;
}

const knowledgeTitle = (id: string) => REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;

export function ProjectTutorialPanel({
  activeTutorialId,
  onSelectTutorialId,
  initialStepNo,
  focusStepTick,
  onSelectNode,
  onNotify,
  onOpenFlagshipSim,
}: ProjectTutorialPanelProps) {
  const [progress, setProgress] = useState<TutorialProgressState>(loadProgress);
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | TutorialDifficulty>('all');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'step' | 'overview'>('step');
  const [overviewQuery, setOverviewQuery] = useState<string>('');
  const [scaffoldTab, setScaffoldTab] = useState<ScaffoldTab | null>('tree');
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    const onRestore = () => setProgress(loadProgress());
    window.addEventListener(STORAGE_SYNC_EVENT, onRestore);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, onRestore);
  }, []);

  const filteredTutorials = useMemo(() => {
    if (difficultyFilter === 'all') return PROJECT_TUTORIALS;
    return PROJECT_TUTORIALS.filter((t) => t.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const tutorial = useMemo(
    () => PROJECT_TUTORIALS.find((t) => t.id === activeTutorialId) ?? PROJECT_TUTORIALS[0],
    [activeTutorialId]
  );

  useEffect(() => {
    if (initialStepNo && initialStepNo >= 1) {
      const idx = tutorial.steps.findIndex((s) => s.stepNo === initialStepNo);
      setActiveStepIdx(idx >= 0 ? idx : 0);
      setViewMode('step');
    } else {
      setActiveStepIdx(0);
    }
    setConfirmReset(false);
    setOverviewQuery('');
  }, [activeTutorialId, initialStepNo, focusStepTick, tutorial.steps]);

  useEffect(() => {
    if (viewMode !== 'step') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') {
        setActiveStepIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        setActiveStepIdx((i) => Math.min(tutorial.steps.length - 1, i + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, tutorial.steps.length]);

  const safeStepIdx = Math.min(activeStepIdx, Math.max(0, tutorial.steps.length - 1));
  const currentStep = tutorial.steps[safeStepIdx];
  const stepKey = tutorialStepKey(tutorial.id, currentStep.stepNo);
  const noteKey = tutorialNoteKey(tutorial.id, currentStep.stepNo);
  const currentNote = progress.stepNotes?.[noteKey] ?? '';
  const isStepDone = Boolean(progress.completedSteps[stepKey]);
  const summary = getTutorialProgress(tutorial, progress);
  const globalSummary = useMemo(
    () => getAllTutorialsSummary(PROJECT_TUTORIALS, progress),
    [progress]
  );
  const accent = ACCENT_STYLES[tutorial.accent];

  const getNotesMapForTutorial = (): Record<number, string> => {
    const map: Record<number, string> = {};
    for (const s of tutorial.steps) {
      const val = progress.stepNotes?.[tutorialNoteKey(tutorial.id, s.stepNo)];
      if (val?.trim()) map[s.stepNo] = val;
    }
    return map;
  };

  const handleToggleStep = (tId: string, stepNo: number) => {
    const key = tutorialStepKey(tId, stepNo);
    setProgress((prev) => ({
      ...prev,
      completedSteps: {
        ...prev.completedSteps,
        [key]: !prev.completedSteps[key],
      },
    }));
  };

  const handleUpdateNote = (tId: string, stepNo: number, value: string) => {
    const key = tutorialNoteKey(tId, stepNo);
    setProgress((prev) => ({
      ...prev,
      stepNotes: {
        ...(prev.stepNotes ?? {}),
        [key]: value,
      },
    }));
  };

  const handleToggleCheck = (tId: string, idx: number) => {
    const key = tutorialCheckKey(tId, idx);
    setProgress((prev) => ({
      ...prev,
      completedChecks: {
        ...prev.completedChecks,
        [key]: !prev.completedChecks[key],
      },
    }));
  };

  const handleCopy = async (text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    onNotify(ok ? `已复制${label}` : '复制失败，请手动选中复制');
  };

  const handleDownloadMarkdown = () => {
    const md = buildTutorialMarkdown(tutorial, knowledgeTitle, getNotesMapForTutorial());
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tutorial.no}-${tutorial.id}-tutorial.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify(`已下载「${tutorial.shortTitle}」Markdown 教程`);
  };

  const handleDownloadAllNotes = () => {
    const md = buildAllTutorialNotesMarkdown(PROJECT_TUTORIALS, progress);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alvibecoding-tutorial-notes-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify(`已导出全部 ${globalSummary.notesCount} 条教程实操笔记`);
  };

  const filteredOverviewSteps = useMemo(() => {
    const q = overviewQuery.trim().toLowerCase();
    if (!q) return tutorial.steps.map((step, idx) => ({ step, idx }));
    return tutorial.steps
      .map((step, idx) => ({ step, idx }))
      .filter(({ step }) => {
        const hay = [
          step.title,
          step.goal,
          step.codeSnippet.filename,
          step.verifyCommandOrCheck,
          step.expectedOutput,
          ...step.exactActions,
          ...step.pitfalls.map((p) => `${p.symptom} ${p.cause} ${p.fix}`),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
  }, [overviewQuery, tutorial.steps]);

  const handleResetTutorial = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setProgress((prev) => {
      const nextSteps = { ...prev.completedSteps };
      const nextChecks = { ...prev.completedChecks };
      const nextNotes = { ...(prev.stepNotes ?? {}) };
      for (const s of tutorial.steps) {
        delete nextSteps[tutorialStepKey(tutorial.id, s.stepNo)];
        delete nextNotes[tutorialNoteKey(tutorial.id, s.stepNo)];
      }
      tutorial.finalChecklist.forEach((_, idx) => {
        delete nextChecks[tutorialCheckKey(tutorial.id, idx)];
      });
      return { completedSteps: nextSteps, completedChecks: nextChecks, stepNotes: nextNotes };
    });
    setConfirmReset(false);
    onNotify(`已清空「${tutorial.shortTitle}」的本地学习打卡与笔记`);
  };

  return (
    <div className="space-y-4">
      {/* 1. Multi-type tutorial catalog switcher */}
      <section className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600 dark:text-sky-400" />
              <span>保姆级实战教程库 · {PROJECT_TUTORIALS.length} 种项目类型</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-blue-200/80">
              从零后端静态站、浏览器插件到全栈 SaaS、RAG、Agent、离线 PWA 与预约核销；每步均含代码、AI 提示词、验证命令与踩坑修复
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/75" role="group" aria-label="按难度筛选教程">
            {(['all', ...TUTORIAL_DIFFICULTIES] as const).map((diff) => {
              const active = difficultyFilter === diff;
              const label = diff === 'all' ? `全部 ${PROJECT_TUTORIALS.length}` : diff;
              return (
                <button
                  key={diff}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDifficultyFilter(diff)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Overall progress bar across all 8 tutorials */}
        <div className="flex flex-wrap items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/55 border border-slate-200/75 dark:border-blue-400/15">
          <div className="flex-1 min-w-[200px] space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
              <span className="font-semibold text-slate-700 dark:text-blue-100">
                全部 {PROJECT_TUTORIALS.length} 套总进度：{globalSummary.doneSteps}/{globalSummary.totalSteps} 步 ·{' '}
                {globalSummary.doneChecks}/{globalSummary.totalChecks} 验收项
                {globalSummary.notesCount > 0 ? ` · ${globalSummary.notesCount} 条笔记` : ''}
              </span>
              <span className="font-mono font-bold text-blue-700 dark:text-sky-300">
                {globalSummary.percent}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${globalSummary.percent}%` }}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] text-slate-500 dark:text-blue-200/75 whitespace-nowrap">
              已完成 {globalSummary.completedTutorials}/{PROJECT_TUTORIALS.length} 套教程 · 支持 Ctrl+K 搜索任意步骤
            </span>
            {globalSummary.notesCount > 0 && (
              <button
                type="button"
                onClick={handleDownloadAllNotes}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 text-[11px] font-semibold transition-colors whitespace-nowrap"
              >
                <Download className="w-3 h-3" />
                <span>导出全部笔记 ({globalSummary.notesCount})</span>
              </button>
            )}
          </div>
        </div>

        {difficultyFilter === 'all' && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-dashed border-blue-200 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-500/5 text-[11px] text-slate-600 dark:text-blue-100/85">
            <span>
              <strong className="text-blue-700 dark:text-sky-300">零基础推荐顺序：</strong>
              先练 <strong>#03 博客</strong> / <strong>#04 扩展</strong>，再攻{' '}
              <strong>#05 权限看板</strong>、<strong>#07 离线 PWA</strong>、<strong>#08 预约核销</strong>、<strong>#06 Agent</strong>，最后挑战{' '}
              <strong>#01/#02 综合项目</strong>。
            </span>
            <button
              type="button"
              onClick={() => onSelectTutorialId('markdown-portfolio-blog')}
              className="inline-flex items-center gap-1 font-bold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
            >
              <span>从入门首站 #03 开始</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {filteredTutorials.map((item) => {
            const selected = item.id === tutorial.id;
            const itemProg = getTutorialProgress(item, progress);
            const itemAccent = ACCENT_STYLES[item.accent];
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectTutorialId(item.id)}
                className={`text-left rounded-xl p-3 border transition-all flex flex-col justify-between gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  selected
                    ? `${itemAccent.activeCard} shadow-xs`
                    : 'border-slate-200/80 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-900/50 hover:border-blue-300 dark:hover:border-sky-400/50'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${itemAccent.badge}`}>
                      #{item.no}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-blue-200/80">
                      {item.difficulty} · {item.steps.length} 步
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {item.shortTitle}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-blue-200/80">
                    {item.category}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-blue-200/75 tabular-nums">
                    <span>{item.estimatedTime}</span>
                    <span className="font-semibold text-slate-700 dark:text-sky-200">
                      {itemProg.doneSteps}/{itemProg.totalSteps} 步
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${itemAccent.bar}`}
                      style={{ width: `${itemProg.percent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Active Tutorial Overview & Project Scaffold */}
      <section className="rounded-2xl p-4 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${accent.badge}`}>
                项目 #{tutorial.no}
              </span>
              <span className="text-xs font-semibold text-blue-700 dark:text-sky-300">
                {tutorial.category}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-medium text-slate-600 dark:text-blue-200/85">
                {tutorial.difficulty}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-blue-200/85">
                <Clock className="w-3.5 h-3.5" />
                {tutorial.estimatedTime}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {tutorial.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed">
              {tutorial.whatYouBuild}
            </p>
            <p className="text-[11px] text-amber-800 dark:text-amber-200/90 bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-400/25 rounded-lg px-3 py-1.5 leading-relaxed">
              {tutorial.honestScopeNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tutorial.linkedFlagship && onOpenFlagshipSim && (
              <button
                type="button"
                onClick={() => onOpenFlagshipSim(tutorial.linkedFlagship!)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-50 hover:bg-blue-100 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 text-blue-700 dark:text-sky-200 border border-blue-200 dark:border-sky-400/30 transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>打开交互演练台</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  buildTutorialMarkdown(tutorial, knowledgeTitle, getNotesMapForTutorial()),
                  '整份 Markdown 教程（含笔记）'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors"
            >
              <ClipboardCopy className="w-3.5 h-3.5" />
              <span>复制全文</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出 .md</span>
            </button>
          </div>
        </div>

        {/* Tech stack + Prerequisites */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 border-t border-slate-100 dark:border-blue-400/15">
          <div className="lg:col-span-5 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/70">
              技术栈
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tutorial.techStack.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-sky-200 border border-slate-200/70 dark:border-blue-400/15"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/70">
              开始前准备
            </div>
            <ul className="space-y-1 text-xs text-slate-700 dark:text-blue-100/90">
              {tutorial.prerequisites.map((pre) => (
                <li key={pre} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pre}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Progress strip + collapsible project scaffold */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-blue-400/15">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="项目脚手架参考">
            {[
              { id: 'tree' as const, label: '目录结构', icon: FolderTree },
              { id: 'env' as const, label: '.env.example', icon: ShieldCheck },
              { id: 'schema' as const, label: `核心文件 (${tutorial.coreSchemaOrConfig.filename})`, icon: Code2 },
            ].map(({ id, label, icon: Icon }) => {
              const active = scaffoldTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScaffoldTab(active ? null : id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-blue-200 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[200px] sm:max-w-none">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs tabular-nums">
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/75 border border-slate-200/70 dark:border-blue-400/15"
              role="group"
              aria-label="切换阅读模式"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'step'}
                onClick={() => setViewMode('step')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  viewMode === 'step'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-blue-200/75 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3 h-3" />
                <span>分步精读</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'overview'}
                onClick={() => setViewMode('overview')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  viewMode === 'overview'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-blue-200/75 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <List className="w-3 h-3" />
                <span>一页总览</span>
              </button>
            </div>
            {summary.doneSteps < summary.totalSteps && summary.doneSteps > 0 && viewMode === 'step' && (
              <button
                type="button"
                onClick={() => setActiveStepIdx(summary.firstPendingStepIdx)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 text-blue-700 dark:text-sky-300 text-[11px] font-bold transition-colors"
              >
                <span>继续 Step {tutorial.steps[summary.firstPendingStepIdx].stepNo}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
            <span className="text-slate-600 dark:text-blue-200/85 font-medium">
              已完成 <strong className="text-slate-900 dark:text-white">{summary.doneSteps}/{summary.totalSteps}</strong> 步 · 验收{' '}
              <strong className="text-slate-900 dark:text-white">{summary.doneChecks}/{summary.totalChecks}</strong> 项（{summary.percent}%）
            </span>
            <button
              type="button"
              onClick={handleResetTutorial}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                confirmReset
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-500 hover:text-rose-600 dark:text-blue-200/70 dark:hover:text-rose-300'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>{confirmReset ? '再点确认清空' : '重置打卡'}</span>
            </button>
          </div>
        </div>

        {scaffoldTab && (
          <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs">
              <span className="font-mono text-sky-300 font-semibold">
                {scaffoldTab === 'tree'
                  ? '项目目录结构'
                  : scaffoldTab === 'env'
                  ? '.env.example（占位模板，禁止提交真实密钥）'
                  : tutorial.coreSchemaOrConfig.filename}
              </span>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    scaffoldTab === 'tree'
                      ? tutorial.directoryTree
                      : scaffoldTab === 'env'
                      ? tutorial.envExample
                      : tutorial.coreSchemaOrConfig.code,
                    scaffoldTab === 'tree'
                      ? '目录结构'
                      : scaffoldTab === 'env'
                      ? '.env.example'
                      : tutorial.coreSchemaOrConfig.filename
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium transition-colors"
              >
                <ClipboardCopy className="w-3 h-3" />
                <span>复制</span>
              </button>
            </div>
            {scaffoldTab === 'schema' && (
              <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800/80 text-[11px] text-amber-200/95">
                {tutorial.coreSchemaOrConfig.note}
              </div>
            )}
            <CodeBlock
              code={
                scaffoldTab === 'tree'
                  ? tutorial.directoryTree
                  : scaffoldTab === 'env'
                  ? tutorial.envExample
                  : tutorial.coreSchemaOrConfig.code
              }
              language={
                scaffoldTab === 'tree'
                  ? 'plain'
                  : scaffoldTab === 'env'
                  ? 'yaml'
                  : tutorial.coreSchemaOrConfig.language
              }
              className="max-h-72"
            />
          </div>
        )}
      </section>

      {/* 3. Step-by-Step Interactive Walkthrough OR All-in-one Overview */}
      {viewMode === 'overview' ? (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <label htmlFor="tutorial-overview-filter" className="sr-only">
                筛选当前教程步骤
              </label>
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="tutorial-overview-filter"
                type="text"
                value={overviewQuery}
                onChange={(e) => setOverviewQuery(e.target.value)}
                placeholder="筛选本教程步骤（例如：Docker、RLS、验证、manifest）"
                className="w-full pl-8 pr-8 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-blue-400/25 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-blue-200/45 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {overviewQuery && (
                <button
                  type="button"
                  onClick={() => setOverviewQuery('')}
                  aria-label="清空步骤筛选"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-blue-200/75 tabular-nums">
              显示 {filteredOverviewSteps.length} / {tutorial.steps.length} 步
            </span>
          </div>
          {filteredOverviewSteps.length === 0 ? (
            <div className="rounded-2xl p-8 text-center bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 text-xs text-slate-500 dark:text-blue-200/80 space-y-2">
              <p>未找到包含 “{overviewQuery}” 的步骤。</p>
              <button
                type="button"
                onClick={() => setOverviewQuery('')}
                className="font-semibold text-blue-600 dark:text-sky-300 hover:underline"
              >
                清空筛选并显示全部步骤
              </button>
            </div>
          ) : (
            filteredOverviewSteps.map(({ step, idx }) => {
            const done = Boolean(progress.completedSteps[tutorialStepKey(tutorial.id, step.stepNo)]);
            const noteText = progress.stepNotes?.[tutorialNoteKey(tutorial.id, step.stepNo)] ?? '';
            return (
              <article
                key={step.stepNo}
                className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-blue-400/15">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${done ? 'bg-emerald-600 text-white' : accent.badge}`}>
                      STEP {String(step.stepNo).padStart(2, '0')}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {step.title}
                    </h4>
                    <span className="text-xs text-slate-500 dark:text-blue-200/75">
                      · {step.duration}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleStep(tutorial.id, step.stepNo)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-blue-100 hover:bg-blue-50'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{done ? '已完成' : '打卡'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStepIdx(idx);
                        setViewMode('step');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-blue-700 dark:text-sky-300 bg-blue-50 dark:bg-sky-500/15 hover:bg-blue-100 transition-colors"
                    >
                      <span>精读本步</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-700 dark:text-blue-100/90 leading-relaxed">
                  <strong>目标：</strong>{step.goal}
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                  <ol className="space-y-1.5 list-decimal list-inside text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50/75 dark:bg-slate-900/45 rounded-xl p-3 border border-slate-200/70 dark:border-blue-400/15">
                    {step.exactActions.map((act, i) => (
                      <li key={i}>{act}</li>
                    ))}
                  </ol>
                  <div className="space-y-2">
                    <div className="rounded-xl p-3 bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-100 break-all">
                      <div className="text-emerald-300 font-bold mb-1">验证命令</div>
                      {step.verifyCommandOrCheck}
                    </div>
                    <div className="rounded-xl p-2.5 bg-emerald-50/75 dark:bg-emerald-500/10 border border-emerald-200/75 dark:border-emerald-400/20 text-emerald-950 dark:text-emerald-100 text-[11px] leading-relaxed">
                      <strong>预期：</strong>{step.expectedOutput}
                    </div>
                    {noteText.trim() && (
                      <div className="rounded-xl p-2.5 bg-amber-50/75 dark:bg-amber-500/10 border border-amber-200/75 dark:border-amber-400/20 text-amber-950 dark:text-amber-100 text-[11px] whitespace-pre-wrap leading-relaxed">
                        <strong>我的笔记：</strong>{noteText}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })
          )}
        </section>
      ) : (
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Stepper sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl p-3.5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-2">
          <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-100 dark:border-blue-400/15">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              分步实操导航（共 {tutorial.steps.length} 步）
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-blue-200/75 tabular-nums">
              {summary.doneSteps}/{summary.totalSteps}
            </span>
          </div>
          <nav className="space-y-1.5" aria-label="教程步骤列表">
            {tutorial.steps.map((step, idx) => {
              const active = idx === safeStepIdx;
              const done = Boolean(progress.completedSteps[tutorialStepKey(tutorial.id, step.stepNo)]);
              return (
                <button
                  key={step.stepNo}
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  onClick={() => setActiveStepIdx(idx)}
                  className={`w-full text-left rounded-xl p-2.5 border transition-all flex items-start gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : done
                      ? 'bg-emerald-50/75 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-400/30 text-slate-800 dark:text-emerald-100 hover:border-emerald-400'
                      : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/70 dark:border-blue-400/15 text-slate-700 dark:text-blue-100 hover:border-blue-300'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center font-mono text-[11px] font-bold mt-0.5 ${
                      active
                        ? 'bg-white/20 text-white'
                        : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-blue-200'
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : step.stepNo}
                  </span>
                  <span className="min-w-0 flex-1 space-y-0.5">
                    <span className="block text-xs font-bold leading-snug">{step.title}</span>
                    <span
                      className={`block text-[11px] ${
                        active ? 'text-blue-100' : 'text-slate-500 dark:text-blue-200/75'
                      }`}
                    >
                      {step.duration}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Step Content */}
        <div className="lg:col-span-8 xl:col-span-9 rounded-2xl p-4 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-5 min-w-0">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-blue-400/15">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${accent.badge}`}>
                  STEP {String(currentStep.stepNo).padStart(2, '0')} / {String(tutorial.steps.length).padStart(2, '0')}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-blue-200/80">
                  <Clock className="w-3.5 h-3.5" />
                  预计 {currentStep.duration}
                </span>
                {isStepDone && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    已完成
                  </span>
                )}
              </div>
              <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                {currentStep.title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed">
                <strong className="text-slate-900 dark:text-white">本步目标：</strong>
                {currentStep.goal}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    buildStepTaskMarkdown(tutorial, currentStep, knowledgeTitle, currentNote),
                    `Step ${currentStep.stepNo} 任务单`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors"
              >
                <ClipboardCopy className="w-3.5 h-3.5" />
                <span>复制本步任务单</span>
              </button>
              <button
                type="button"
                aria-pressed={isStepDone}
                onClick={() => handleToggleStep(tutorial.id, currentStep.stepNo)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isStepDone
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-blue-600 hover:bg-blue-500 text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isStepDone ? '已完成本步' : '标记本步完成'}</span>
              </button>
            </div>
          </div>

          {/* Exact Actions */}
          <div className="space-y-2">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
              <span>照着做 · 具体操作清单</span>
            </h5>
            <ol className="space-y-2">
              {currentStep.exactActions.map((action, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/55 border border-slate-200/70 dark:border-blue-400/15 text-xs sm:text-[13px] text-slate-800 dark:text-slate-100 leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-md bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-sky-300 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{action}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Code Snippet */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-blue-200/75 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                <span>关键代码 · {currentStep.codeSnippet.filename}</span>
              </h5>
              <button
                type="button"
                onClick={() =>
                  handleCopy(currentStep.codeSnippet.code, currentStep.codeSnippet.filename)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
              >
                <ClipboardCopy className="w-3.5 h-3.5" />
                <span>复制代码</span>
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-blue-200/85 leading-relaxed">
              {currentStep.codeSnippet.explain}
            </p>
            <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
              <div className="px-4 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-sky-300">
                <span>{currentStep.codeSnippet.filename}</span>
                <span className="text-slate-400 uppercase">{currentStep.codeSnippet.language}</span>
              </div>
              <CodeBlock
                code={currentStep.codeSnippet.code}
                language={currentStep.codeSnippet.language}
              />
            </div>
          </div>

          {/* Copyable AI Prompt */}
          <div className="rounded-xl p-4 bg-gradient-to-br from-indigo-50/90 to-sky-50/75 dark:from-indigo-500/10 dark:to-sky-500/10 border border-indigo-200/80 dark:border-indigo-400/25 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h5 className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>本步 AI 协作提示词（带约束与边界，直接复制给你的编程助手）</span>
              </h5>
              <button
                type="button"
                onClick={() => handleCopy(currentStep.aiPrompt, 'AI 协作提示词')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
              >
                <ClipboardCopy className="w-3 h-3" />
                <span>复制提示词</span>
              </button>
            </div>
            <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-slate-800 dark:text-indigo-50/95 bg-white/80 dark:bg-slate-950/50 rounded-lg p-3 border border-indigo-100 dark:border-indigo-400/20">
              {currentStep.aiPrompt}
            </pre>
          </div>

          {/* Verification Command & Expected Output */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl p-3.5 bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5" />
                  验证命令 / 自检动作
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(currentStep.verifyCommandOrCheck, '验证命令')}
                  className="text-[11px] font-semibold text-slate-300 hover:text-white inline-flex items-center gap-1"
                >
                  <ClipboardCopy className="w-3 h-3" />
                  复制
                </button>
              </div>
              <code className="block font-mono text-[12px] leading-relaxed text-slate-100 break-all">
                {currentStep.verifyCommandOrCheck}
              </code>
            </div>
            <div className="rounded-xl p-3.5 bg-emerald-50/85 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-400/25 space-y-1.5">
              <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                预期通过标准
              </div>
              <p className="text-xs leading-relaxed text-emerald-950 dark:text-emerald-100/95">
                {currentStep.expectedOutput}
              </p>
            </div>
          </div>

          {/* Beginner Pitfalls */}
          <div className="space-y-2">
            <h5 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>新手高频踩坑与排错</span>
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {currentStep.pitfalls.map((pitfall, idx) => (
                <div
                  key={idx}
                  className="rounded-xl p-3 bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-400/25 space-y-1.5 text-xs leading-relaxed"
                >
                  <div className="font-bold text-amber-900 dark:text-amber-200">
                    现象：{pitfall.symptom}
                  </div>
                  <div className="text-slate-700 dark:text-slate-200">
                    <span className="font-semibold">原因：</span>
                    {pitfall.cause}
                  </div>
                  <div className="text-emerald-800 dark:text-emerald-200">
                    <span className="font-semibold">修复：</span>
                    {pitfall.fix}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Knowledge Links */}
          {currentStep.knowledgeIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-blue-400/15 text-xs">
              <span className="text-slate-500 dark:text-blue-200/75 font-medium">
                关联知识条目（点击打开详解）：
              </span>
              {currentStep.knowledgeIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  title={id}
                  onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 text-blue-700 dark:text-sky-300 font-medium border border-blue-200/70 dark:border-sky-400/25 transition-colors"
                >
                  {knowledgeTitle(id)}
                </button>
              ))}
            </div>
          )}

          {/* Personal learning notes */}
          <div className="rounded-xl p-3.5 bg-slate-50/90 dark:bg-slate-900/55 border border-slate-200/80 dark:border-blue-400/20 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="tutorial-step-note"
                className="text-xs font-bold text-slate-800 dark:text-blue-100 flex items-center gap-1.5"
              >
                <NotebookPen className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                <span>我的实操笔记 / 踩坑记录（自动保存，导出 .md 时自动附上）</span>
              </label>
              <span className="text-[11px] text-slate-400 dark:text-blue-200/60 tabular-nums">
                {currentNote.trim() ? `已记录 ${currentNote.trim().length} 字` : '本地保存'}
              </span>
            </div>
            <textarea
              id="tutorial-step-note"
              rows={3}
              value={currentNote}
              onChange={(e) => handleUpdateNote(tutorial.id, currentStep.stepNo, e.target.value)}
              placeholder="例如：本机 5432 端口被占用已改为 5433；部署测试地址、遇到的报错与解决方法……"
              className="w-full rounded-lg px-3 py-2 text-xs leading-relaxed bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-blue-400/25 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-blue-200/45 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
            />
          </div>

          {/* Step Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-blue-400/15">
            <button
              type="button"
              disabled={safeStepIdx === 0}
              onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 disabled:opacity-40 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>上一步</span>
            </button>

            <span className="hidden sm:inline text-[11px] text-slate-400 dark:text-blue-200/60">
              键盘 ← / → 可快速切换步骤
            </span>

            <button
              type="button"
              onClick={() => {
                if (!isStepDone) handleToggleStep(tutorial.id, currentStep.stepNo);
                if (safeStepIdx < tutorial.steps.length - 1) {
                  setActiveStepIdx(safeStepIdx + 1);
                } else {
                  onNotify(`恭喜完成「${tutorial.shortTitle}」全部步骤！别忘了核对下方验收清单`);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
            >
              <span>
                {safeStepIdx < tutorial.steps.length - 1
                  ? isStepDone
                    ? '下一步'
                    : '完成本步并继续'
                  : isStepDone
                  ? '已完成全部步骤'
                  : '标记最后一步完成'}
              </span>
              {safeStepIdx < tutorial.steps.length - 1 && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </section>
      )}

      {/* 4. Final Launch Acceptance Checklist & V2 Extensions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>上线前最终验收清单</span>
            </h4>
            <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
              {summary.doneChecks} / {summary.totalChecks}
            </span>
          </div>
          <div className="space-y-2">
            {tutorial.finalChecklist.map((item, idx) => {
              const checked = Boolean(progress.completedChecks[tutorialCheckKey(tutorial.id, idx)]);
              return (
                <button
                  key={idx}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => handleToggleCheck(tutorial.id, idx)}
                  className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border text-xs sm:text-[13px] transition-colors ${
                    checked
                      ? 'bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-400/30 text-emerald-950 dark:text-emerald-100'
                      : 'bg-slate-50/70 dark:bg-slate-900/45 border-slate-200/75 dark:border-blue-400/15 text-slate-700 dark:text-slate-200 hover:border-blue-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded shrink-0 flex items-center justify-center border mt-0.5 ${
                      checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 dark:border-blue-300/40 bg-white dark:bg-slate-900'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <span className={checked ? 'line-through opacity-80' : ''}>{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-3">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-300" />
            <span>做好 MVP 后 · 可选 V2 升级方向</span>
          </h4>
          <ul className="space-y-2 text-xs sm:text-[13px] text-slate-700 dark:text-blue-100/90">
            {tutorial.nextExtensions.map((ext, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/70 dark:border-blue-400/15 leading-relaxed"
              >
                <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-300 shrink-0 mt-0.5">
                  V2.{idx + 1}
                </span>
                <span>{ext}</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-slate-500 dark:text-blue-200/70 leading-relaxed pt-1">
            先跑通最小闭环并完成上方全部验收项，再挑 1 个最有真实需求的 V2 方向迭代，避免过度设计烂尾。
          </p>
        </div>
      </section>
    </div>
  );
}
