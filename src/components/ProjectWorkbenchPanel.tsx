import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileCode2,
  Rocket,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import {
  PROJECT_WORKBENCH_DEFS,
  buildProjectAiPackMarkdown,
} from '../data/repoSynthesisData';
import type { SelectedNode } from '../types/panorama';
import { copyTextToClipboard } from '../utils/clipboard';
import { EXTRA_STORAGE_KEYS, STORAGE_SYNC_EVENT } from '../utils/learningSystem';

const STORAGE_KEY = EXTRA_STORAGE_KEYS.projectWorkbench;

interface ProjectWorkbenchState {
  checks: Record<string, boolean>;
  specs: Record<number, string>;
  retros: Record<number, string>;
}

const EMPTY_STATE: ProjectWorkbenchState = { checks: {}, specs: {}, retros: {} };

function loadState(): ProjectWorkbenchState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<ProjectWorkbenchState>;
    return {
      checks: parsed.checks && typeof parsed.checks === 'object' ? parsed.checks : {},
      specs: parsed.specs && typeof parsed.specs === 'object' ? parsed.specs : {},
      retros: parsed.retros && typeof parsed.retros === 'object' ? parsed.retros : {},
    };
  } catch {
    return EMPTY_STATE;
  }
}

const WORKBENCH_TO_TUTORIAL: Record<number, { id: string; label: string }> = {
  1: { id: 'markdown-portfolio-blog', label: '打开 #03 博客保姆级教程' },
  2: { id: 'multitenant-kanban-saas', label: '打开 #05 权限看板保姆级教程' },
  3: { id: 'order-assistant', label: '打开 #01 订单助手保姆级教程' },
  4: { id: 'zhida-rag', label: '打开 #02 智答云保姆级教程' },
  5: { id: 'ai-agent-research-workflow', label: '打开 #06 Agent 保姆级教程' },
  6: { id: 'order-assistant', label: '参考 #01/#05 完整 SaaS 教程' },
};

interface ProjectWorkbenchPanelProps {
  onSelectNode: (node: SelectedNode) => void;
  onNotify: (msg: string) => void;
  onOpenFlagship?: (project: 'order' | 'zhida') => void;
  onOpenTutorial?: (tutorialId: string) => void;
}

export function ProjectWorkbenchPanel({
  onSelectNode,
  onNotify,
  onOpenFlagship,
  onOpenTutorial,
}: ProjectWorkbenchPanelProps) {
  const [state, setState] = useState<ProjectWorkbenchState>(loadState);
  const [activeNo, setActiveNo] = useState<number>(3);
  const [packText, setPackText] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    const onRestore = () => setState(loadState());
    window.addEventListener(STORAGE_SYNC_EVENT, onRestore);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, onRestore);
  }, []);

  useEffect(() => {
    if (!packText) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setPackText(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [packText]);

  const activeDef = useMemo(
    () => PROJECT_WORKBENCH_DEFS.find((d) => d.no === activeNo) ?? PROJECT_WORKBENCH_DEFS[0],
    [activeNo]
  );

  const toggleCheck = (kind: 'decision' | 'task' | 'evidence', idx: number) => {
    const key = `${activeDef.no}:${kind}:${idx}`;
    setState((prev) => ({
      ...prev,
      checks: { ...prev.checks, [key]: !prev.checks[key] },
    }));
  };

  const progressOf = (no: number) => {
    const def = PROJECT_WORKBENCH_DEFS.find((d) => d.no === no);
    if (!def) return { done: 0, total: 0 };
    const total = def.decisions.length + def.tasks.length + def.evidence.length;
    let done = 0;
    def.decisions.forEach((_, i) => {
      if (state.checks[`${no}:decision:${i}`]) done += 1;
    });
    def.tasks.forEach((_, i) => {
      if (state.checks[`${no}:task:${i}`]) done += 1;
    });
    def.evidence.forEach((_, i) => {
      if (state.checks[`${no}:evidence:${i}`]) done += 1;
    });
    return { done, total };
  };

  const specValue = state.specs[activeDef.no] ?? '';
  const retroValue = state.retros[activeDef.no] ?? '';
  const activeProgress = progressOf(activeDef.no);

  const handleOpenAiPack = () => {
    setPackText(buildProjectAiPackMarkdown(activeDef, specValue));
  };

  const handleCopyPack = async () => {
    if (!packText) return;
    const ok = await copyTextToClipboard(packText);
    if (ok) {
      onNotify(`已复制项目 ${activeDef.no} AI 任务包`);
    } else {
      textareaRef.current?.select();
      onNotify('剪贴板不可用，已自动选中文本请按 Ctrl/Cmd+C 复制');
    }
  };

  const handleResetActiveProject = () => {
    const prefix = `${activeDef.no}:`;
    setState((prev) => {
      const nextChecks: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(prev.checks)) {
        if (!k.startsWith(prefix)) nextChecks[k] = v;
      }
      const nextSpecs = { ...prev.specs };
      delete nextSpecs[activeDef.no];
      const nextRetros = { ...prev.retros };
      delete nextRetros[activeDef.no];
      return { checks: nextChecks, specs: nextSpecs, retros: nextRetros };
    });
    setConfirmReset(false);
    onNotify(`已清空项目 0${activeDef.no} 本地打卡与草稿`);
  };

  const handleDownloadPack = () => {
    if (!packText) return;
    const blob = new Blob([packText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-pack-project-${activeDef.no}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`已下载 ai-pack-project-${activeDef.no}.md`);
  };

  return (
    <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Rocket className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              六大递进实战项目工作台
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/75">
              从静态站到完整收费 SaaS：规格草稿、架构决策、分步任务与验收证据本地持久化（未勾选为演练规划）
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleOpenAiPack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>生成本项目 AI 任务包</span>
        </button>
      </div>

      {/* Project 1-6 selector */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5"
        role="group"
        aria-label="选择递进实战项目"
      >
        {PROJECT_WORKBENCH_DEFS.map((def) => {
          const prog = progressOf(def.no);
          const pct = prog.total > 0 ? Math.round((prog.done / prog.total) * 100) : 0;
          const active = def.no === activeDef.no;
          return (
            <button
              key={def.no}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setActiveNo(def.no);
                setConfirmReset(false);
              }}
              className={`text-left p-3.5 rounded-xl border transition-colors ${
                active
                  ? 'border-blue-500 bg-blue-50/90 dark:bg-blue-600/20 ring-1 ring-blue-500/40'
                  : 'border-slate-200/80 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-900/50 hover:border-blue-300 dark:hover:border-sky-400/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-mono text-[11px] font-extrabold text-blue-700 dark:text-sky-300">
                  项目 0{def.no}
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-blue-200 tabular-nums">
                  {prog.done}/{prog.total}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {def.name}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-blue-200/70 mt-1">
                {def.domains} · {def.statusLabel}
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Active project detail */}
      <div className="rounded-xl p-4 sm:p-5 bg-slate-50/75 dark:bg-slate-900/45 border border-slate-200/80 dark:border-blue-400/20 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-blue-400/15">
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              项目 0{activeDef.no}：{activeDef.name}
            </h4>
            <p className="text-xs text-slate-600 dark:text-blue-200/80 mt-0.5 leading-relaxed">
              {activeDef.goal}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {onOpenTutorial && WORKBENCH_TO_TUTORIAL[activeDef.no] && (
              <button
                type="button"
                onClick={() => onOpenTutorial(WORKBENCH_TO_TUTORIAL[activeDef.no].id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
              >
                <span>{WORKBENCH_TO_TUTORIAL[activeDef.no].label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {onOpenFlagship && (activeDef.no === 3 || activeDef.no === 4) && (
              <button
                type="button"
                onClick={() => onOpenFlagship(activeDef.no === 3 ? 'order' : 'zhida')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white transition-colors ${
                  activeDef.no === 4
                    ? 'bg-sky-600 hover:bg-sky-500'
                    : 'bg-blue-600 hover:bg-blue-500'
                }`}
              >
                <span>前往演练台实操</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                完成进度 {activeProgress.done}/{activeProgress.total}
              </span>
            </div>
            {confirmReset ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleResetActiveProject}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-600 hover:bg-rose-500 text-white transition-colors"
                >
                  确认清空
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-200 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-200 hover:border-rose-300 hover:text-rose-600 dark:hover:text-rose-300 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                清空本项目打卡
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Tasks + Decisions + Evidence */}
          <div className="lg:col-span-7 space-y-4">
            {/* Decisions */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                1. 架构决策清单（先决策后编码）
              </div>
              <ul className="space-y-2">
                {activeDef.decisions.map((d, idx) => {
                  const checked = !!state.checks[`${activeDef.no}:decision:${idx}`];
                  return (
                    <li
                      key={d.q}
                      className="rounded-lg border border-slate-200/80 dark:border-blue-400/15 bg-white dark:bg-[#0b1f48] p-3"
                    >
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCheck('decision', idx)}
                          className="mt-0.5 w-4 h-4 accent-blue-600 shrink-0"
                        />
                        <div className="text-xs space-y-1 min-w-0">
                          <div
                            className={`font-semibold ${
                              checked
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {d.q}
                          </div>
                          <div className="text-[11px] text-blue-700 dark:text-sky-300 font-medium">
                            选项：{d.options}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-blue-200/75 leading-relaxed">
                            提示：{d.hint}
                          </div>
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Tasks */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                2. 分步构建任务（映射 10 步主线与真实条目）
              </div>
              <ul className="space-y-2">
                {activeDef.tasks.map((t, idx) => {
                  const checked = !!state.checks[`${activeDef.no}:task:${idx}`];
                  return (
                    <li
                      key={t.title}
                      className="rounded-lg border border-slate-200/80 dark:border-blue-400/15 bg-white dark:bg-[#0b1f48] p-3"
                    >
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCheck('task', idx)}
                          className="mt-0.5 w-4 h-4 accent-blue-600 shrink-0"
                        />
                        <div className="text-xs space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-500/20 text-blue-800 dark:text-sky-300">
                              第 {t.step} 步
                            </span>
                            <span
                              className={`font-semibold ${
                                checked
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {t.title}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {t.knowledgeIds.map((id) => (
                              <button
                                key={id}
                                type="button"
                                title={id}
                                onClick={(e) => {
                                  e.preventDefault();
                                  onSelectNode({ kind: 'knowledgeItem', payload: { id } });
                                }}
                                className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-blue-400/25 text-blue-700 dark:text-sky-300 hover:bg-blue-50 dark:hover:bg-blue-900/40 max-w-[200px] truncate"
                              >
                                {REAL_KNOWLEDGE_BY_ID[id]?.title ?? id}
                              </button>
                            ))}
                          </div>
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Evidence */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                3. 验收证据清单（逐条自证）
              </div>
              <ul className="space-y-1.5">
                {activeDef.evidence.map((ev, idx) => {
                  const checked = !!state.checks[`${activeDef.no}:evidence:${idx}`];
                  return (
                    <li
                      key={ev}
                      className="rounded-lg border border-emerald-200/70 dark:border-emerald-400/20 bg-emerald-50/50 dark:bg-emerald-500/10 px-3 py-2"
                    >
                      <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCheck('evidence', idx)}
                          className="mt-0.5 w-4 h-4 accent-emerald-600 shrink-0"
                        />
                        <span
                          className={
                            checked
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-emerald-950 dark:text-emerald-100 font-medium'
                          }
                        >
                          {ev}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right: Spec draft & Retro notes */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-white dark:bg-[#0b1f48] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                  <FileCode2 className="w-3.5 h-3.5 text-blue-600 dark:text-sky-300" />
                  规格草稿（SPEC）
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setState((prev) => ({
                      ...prev,
                      specs: { ...prev.specs, [activeDef.no]: activeDef.specTemplate },
                    }));
                    onNotify('已填入标准规格模板');
                  }}
                  className="text-[11px] font-semibold text-blue-600 dark:text-sky-300 hover:underline"
                >
                  填入模板
                </button>
              </div>
              <textarea
                value={specValue}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    specs: { ...prev.specs, [activeDef.no]: e.target.value },
                  }))
                }
                placeholder={activeDef.specTemplate}
                rows={8}
                className="w-full rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-900/70 p-2.5 text-xs leading-relaxed text-slate-900 dark:text-slate-100 font-mono"
              />
            </div>

            <div className="rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-white dark:bg-[#0b1f48] p-3.5 space-y-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                复盘笔记
              </div>
              <ul className="space-y-1 text-[11px] text-slate-500 dark:text-blue-200/75 list-disc list-inside">
                {activeDef.retroPrompts.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <textarea
                value={retroValue}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    retros: { ...prev.retros, [activeDef.no]: e.target.value },
                  }))
                }
                placeholder="记录构建卡点、验收结果与下次改进..."
                rows={5}
                className="w-full rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-900/70 p-2.5 text-xs leading-relaxed text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* AI Pack Modal */}
      {packText && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`项目 ${activeDef.no} AI 任务包`}
        >
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setPackText(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[86vh] flex flex-col rounded-2xl bg-white dark:bg-[#0b1f48] border border-slate-200 dark:border-blue-400/25 shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-3 p-4 sm:p-5 border-b border-slate-200 dark:border-blue-400/20">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  AI 任务包 · 项目 0{activeDef.no}「{activeDef.name}」
                </h4>
                <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
                  提示材料生成（非真实 AI 调用），可复制粘贴给任意 AI 编程智能体按步骤执行
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPackText(null)}
                aria-label="关闭 AI 任务包"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-blue-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto flex-1">
              <textarea
                ref={textareaRef}
                readOnly
                value={packText}
                rows={16}
                className="w-full rounded-xl border border-slate-200 dark:border-blue-400/20 bg-slate-50 dark:bg-slate-900/75 p-3 font-mono text-[11px] leading-relaxed text-slate-800 dark:text-blue-100"
              />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 p-4 border-t border-slate-200 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={handleDownloadPack}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-blue-400/25 bg-white dark:bg-[#0f2554] text-slate-800 dark:text-blue-100 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <Download className="w-3.5 h-3.5" />
                下载 .md
              </button>
              <button
                type="button"
                onClick={() => void handleCopyPack()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white"
              >
                <ClipboardCopy className="w-3.5 h-3.5" />
                复制任务包
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
