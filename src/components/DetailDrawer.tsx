import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Layers,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import {
  DIRECTED_RELATION_LABELS,
  VOLATILE_LAYER_NOTICE,
} from '../data/masterSpecData';
import { KNOWLEDGE_DOMAINS, LIFECYCLE_STEPS } from '../data/panoramaData';
import {
  ARCH_BRIDGE,
  BUSINESS_BRIDGE,
  CASE_STEP_BRIDGE,
  DELIVERY_BRIDGE,
  DOMAIN_BRIDGE,
  LIFECYCLE_BRIDGE,
  type NodeKnowledgeEnrichment,
} from '../data/prototypeKnowledgeBridge';
import {
  REAL_KNOWLEDGE_BY_ID,
  REPO_BIZ_SYSTEMS,
  REPO_GUIDE_STAGES,
} from '../data/realKnowledgeIndex';
import { getMatchingExamplesForItem } from '../data/knowledgeExamplesData';
import { getTutorialsUsingKnowledgeId } from '../data/projectTutorials';
import { TERMINAL_RELATED_KNOWLEDGE_IDS } from '../data/terminalCommandsData';
import type { DeliveryNavTarget, KnowledgeNavTarget, NavId, SelectedNode } from '../types/panorama';
import { copyTextToClipboard } from '../utils/clipboard';
import { buildAiCollaborationPack } from '../utils/learningSystem';
import { getItemIndexMeta } from '../utils/repoAssets';
import { CodeBlock } from './CodeBlock';
import { CopySnippetButton } from './KnowledgeExamplesGallery';
import { ImplStatusBadge, KNOWLEDGE_KIND_LABELS } from './StatusChip';

interface DetailDrawerProps {
  isDark: boolean;
  selectedNode: SelectedNode | null;
  onClose: () => void;
  onSelectNode: (node: SelectedNode) => void;
  activeSopKey: string | null;
  onSelectSopKey: (key: string | null) => void;
  completedSops: string[];
  onToggleSop: (key: string, label: string) => void;
  completedModules: string[];
  onToggleModule: (domainId: number, moduleIdx: number, name: string) => void;
  watchlistIds: string[];
  onToggleWatchlist: (id: string, title: string) => void;
  onNavigateTab: (nav: NavId) => void;
  onOpenKnowledgeTarget?: (target: Omit<KnowledgeNavTarget, 'nonce'>) => void;
  onOpenDeliveryTarget?: (target: Omit<DeliveryNavTarget, 'nonce'>) => void;
  onOpenCaseModal: () => void;
  onOpenFlowInProjects?: (flowId: 'login' | 'import' | 'create' | 'payment' | 'ai-report') => void;
  onOpenTutorialStep?: (tutorialId: string, stepNo: number) => void;
  canGoBack?: boolean;
  onGoBack?: () => void;
  onNotify?: (msg: string) => void;
}

function getEnrichment(node: SelectedNode): NodeKnowledgeEnrichment | null {
  switch (node.kind) {
    case 'lifecycle':
      return LIFECYCLE_BRIDGE[node.payload.id] ?? null;
    case 'domain':
      return DOMAIN_BRIDGE[node.payload.id] ?? null;
    case 'arch':
      return ARCH_BRIDGE[node.payload.id] ?? null;
    case 'guard':
      return ARCH_BRIDGE.guard ?? null;
    case 'caseStep':
      return CASE_STEP_BRIDGE[node.payload.id] ?? null;
    case 'delivery':
      return DELIVERY_BRIDGE[node.payload.id] ?? null;
    case 'business':
      return BUSINESS_BRIDGE[node.payload.id] ?? null;
    case 'knowledgeItem':
      return null;
  }
}

export function DetailDrawer({
  isDark,
  selectedNode,
  onClose,
  onSelectNode,
  activeSopKey,
  onSelectSopKey,
  completedSops,
  onToggleSop,
  completedModules,
  onToggleModule,
  watchlistIds,
  onToggleWatchlist,
  onNavigateTab,
  onOpenKnowledgeTarget,
  onOpenDeliveryTarget,
  onOpenCaseModal,
  onOpenFlowInProjects,
  onOpenTutorialStep,
  canGoBack = false,
  onGoBack,
  onNotify,
}: DetailDrawerProps) {
  const [showPrinciplePanel, setShowPrinciplePanel] = useState<boolean>(true);
  const [showAllIds, setShowAllIds] = useState<boolean>(false);
  const [showPromptPack, setShowPromptPack] = useState<boolean>(false);
  const asideRef = useRef<HTMLElement | null>(null);

  const selectedNodeKey = selectedNode
    ? `${selectedNode.kind}:${
        selectedNode.kind === 'guard' ? selectedNode.payload.title : selectedNode.payload.id
      }`
    : '';

  useEffect(() => {
    setShowAllIds(false);
    setShowPromptPack(false);
    if (asideRef.current) {
      asideRef.current.scrollTop = 0;
    }
  }, [selectedNodeKey]);

  if (!selectedNode) return null;

  const enrichment = getEnrichment(selectedNode);

  const navigateLifecycle = (delta: number) => {
    if (selectedNode.kind !== 'lifecycle') return;
    const currentIdx = LIFECYCLE_STEPS.findIndex((s) => s.id === selectedNode.payload.id);
    const nextIdx = currentIdx + delta;
    if (nextIdx >= 0 && nextIdx < LIFECYCLE_STEPS.length) {
      const nextStep = LIFECYCLE_STEPS[nextIdx];
      onSelectNode({ kind: 'lifecycle', payload: nextStep });
      onSelectSopKey(nextStep.sopSteps[0]?.key ?? null);
    }
  };

  const repoItem =
    selectedNode.kind === 'knowledgeItem'
      ? REAL_KNOWLEDGE_BY_ID[selectedNode.payload.id] ?? null
      : null;

  const getKicker = () => {
    switch (selectedNode.kind) {
      case 'lifecycle':
        return `产品生命周期 · 阶段 ${selectedNode.payload.num}`;
      case 'domain':
        return `八大知识领域 · 0${selectedNode.payload.id}`;
      case 'arch':
        return '全栈系统架构层';
      case 'guard':
        return '工程保障体系';
      case 'caseStep':
        return `团长订单助手（虚构演练）· 步骤 0${selectedNode.payload.id}`;
      case 'delivery':
        return '开发交付与持续运营';
      case 'business':
        return '商业价值与成长';
      case 'knowledgeItem':
        return repoItem
          ? `真实知识条目 · ${KNOWLEDGE_KIND_LABELS[repoItem.kind] ?? repoItem.kind} · ${repoItem.category}`
          : '真实知识条目';
    }
  };

  const getTitle = () => {
    if (selectedNode.kind === 'arch') return selectedNode.payload.name;
    if (selectedNode.kind === 'knowledgeItem') return repoItem?.title ?? selectedNode.payload.id;
    return selectedNode.payload.title;
  };

  const getSubtitle = () => {
    if (selectedNode.kind === 'arch') return selectedNode.payload.stack;
    if (selectedNode.kind === 'knowledgeItem') {
      return repoItem ? `层级：${repoItem.level}` : '';
    }
    if (
      selectedNode.kind === 'lifecycle' ||
      selectedNode.kind === 'domain' ||
      selectedNode.kind === 'caseStep' ||
      selectedNode.kind === 'delivery' ||
      selectedNode.kind === 'business'
    ) {
      return selectedNode.payload.subtitle;
    }
    return '';
  };

  const realItems = enrichment
    ? enrichment.knowledgeIds
        .map((id) => REAL_KNOWLEDGE_BY_ID[id])
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
    : [];
  const visibleRealItems = showAllIds ? realItems : realItems.slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={asideRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${getTitle()} 详情`}
        className="relative z-10 w-full max-w-md h-full overflow-y-auto p-5 sm:p-6 shadow-2xl border-l border-slate-200 dark:border-blue-400/25 bg-white dark:bg-[#0b1f48] text-slate-900 dark:text-slate-100 flex flex-col"
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-blue-400/20">
          <div className="min-w-0">
            {canGoBack && onGoBack && (
              <button
                type="button"
                onClick={onGoBack}
                className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-sky-300 hover:underline"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                返回上一节点
              </button>
            )}
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <p className="text-xs font-semibold text-blue-600 dark:text-sky-300">
                {getKicker()}
              </p>
              {enrichment && <ImplStatusBadge status={enrichment.implStatus} isDark={isDark} compact />}
            </div>
            <h3 className="text-xl font-bold leading-tight text-slate-900 dark:text-white">
              {getTitle()}
            </h3>
            {getSubtitle() && (
              <p className="text-xs mt-1 text-slate-500 dark:text-blue-200/80 font-mono">
                {getSubtitle()}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-blue-200 transition-colors shrink-0"
            aria-label="关闭详情抽屉"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 py-5 space-y-5">
          {/* Direct real knowledge item view */}
          {selectedNode.kind === 'knowledgeItem' && repoItem && (() => {
            const indexMeta = getItemIndexMeta(repoItem.id);
            const matchedExample = getMatchingExamplesForItem(repoItem.id, indexMeta?.domainNo)[0];
            const tutorialUsages = getTutorialsUsingKnowledgeId(repoItem.id);
            return (
            <>
              <div className="p-3.5 rounded-xl bg-blue-50/75 dark:bg-blue-500/15 border border-blue-200/80 dark:border-blue-400/25 text-sm leading-relaxed text-slate-700 dark:text-blue-100">
                {repoItem.summary}
              </div>

              {indexMeta && (
                <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-blue-400/15 text-[11px] flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600 dark:text-blue-200/80">
                  <span>
                    <strong className="text-slate-900 dark:text-white">主归属：</strong>
                    领域 0{indexMeta.domainNo} · {indexMeta.moduleName}
                  </span>
                  <span className="font-mono text-[10px] opacity-80">
                    来源：{indexMeta.sourceFile}（{indexMeta.basis}）
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(repoItem.id, repoItem.title)}
                  aria-pressed={watchlistIds.includes(repoItem.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                    watchlistIds.includes(repoItem.id)
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-blue-400/25 text-slate-800 dark:text-sky-200 hover:border-blue-400'
                  }`}
                >
                  {watchlistIds.includes(repoItem.id) ? (
                    <>
                      <BookmarkCheck className="w-4 h-4" />
                      <span>已收藏</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>收藏知识点</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenKnowledgeTarget && indexMeta?.domainNo) {
                      onOpenKnowledgeTarget({
                        domainId: indexMeta.domainNo,
                        tab: 'handbook',
                        exampleId: matchedExample?.id,
                      });
                    } else {
                      onNavigateTab('knowledge');
                    }
                  }}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white whitespace-nowrap transition-colors"
                >
                  {indexMeta?.domainNo ? `打开第 0${indexMeta.domainNo} 章` : '浏览知识库'}
                </button>
              </div>

              {onOpenDeliveryTarget && TERMINAL_RELATED_KNOWLEDGE_IDS.has(repoItem.id) && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDeliveryTarget({ tab: 'terminal', terminalQuery: '' });
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-sky-500/20 dark:hover:bg-sky-500/30 dark:border dark:border-sky-400/35 text-white dark:text-sky-100 transition-colors"
                >
                  <Terminal className="w-4 h-4 shrink-0 text-emerald-400 dark:text-sky-300" />
                  <span>打开跨系统终端命令速查（macOS / Linux / PowerShell / CMD）</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}

              {onOpenTutorialStep && tutorialUsages.length > 0 && (
                <div className="space-y-2 p-3 rounded-xl bg-indigo-50/75 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-400/25">
                  <div className="text-[11px] font-bold text-indigo-800 dark:text-indigo-200 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>在 {tutorialUsages.length} 套保姆级实战教程中用到</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tutorialUsages.map(({ tutorial, stepNos }) => (
                      <button
                        key={tutorial.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenTutorialStep(tutorial.id, stepNos[0]);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-900/75 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500 text-indigo-700 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-400/30 transition-colors"
                      >
                        <span className="font-mono">#{tutorial.no}</span>
                        <span>{tutorial.shortTitle}</span>
                        <span className="opacity-75 font-mono">
                          · Step {stepNos.join(',')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {repoItem.practice && (
                <div>
                  <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75 mb-1.5">
                    实操参考
                  </h4>
                  <p className="text-xs leading-relaxed p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-blue-400/15 text-slate-700 dark:text-slate-200">
                    {repoItem.practice}
                  </p>
                </div>
              )}

              {repoItem.acceptance.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75 mb-2">
                    核心掌握要点
                  </h4>
                  <ul className="space-y-1.5">
                    {repoItem.acceptance.map((acc) => (
                      <li
                        key={acc}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{acc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {matchedExample && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75">
                      精选示例：{matchedExample.title}
                    </h4>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-blue-200/85">
                    <strong className="text-slate-900 dark:text-white">为什么这样做：</strong>
                    {matchedExample.why}
                  </p>
                  <div className="rounded-xl overflow-hidden bg-slate-900 border border-slate-800 dark:border-blue-400/20">
                    <div className="px-3 py-1.5 bg-slate-800/90 border-b border-slate-700/80 flex items-center justify-between gap-2 text-[11px] text-slate-300">
                      <span className="font-mono uppercase">{matchedExample.language}</span>
                      <CopySnippetButton text={matchedExample.code} onNotify={onNotify} />
                    </div>
                    <CodeBlock
                      code={matchedExample.code}
                      language={matchedExample.language}
                      className="p-3 text-[11.5px] max-h-60"
                    />
                  </div>
                </div>
              )}

              {repoItem.related.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75 mb-2">
                    关联真实条目（点击跳转）
                  </h4>
                  <div className="space-y-1.5">
                    {repoItem.related
                      .map((relId) => REAL_KNOWLEDGE_BY_ID[relId])
                      .filter((it): it is NonNullable<typeof it> => Boolean(it))
                      .slice(0, 8)
                      .map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          title={rel.id}
                          onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id: rel.id } })}
                          className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 hover:border-blue-400 text-left transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-[10px] font-semibold text-blue-600 dark:text-sky-300">
                              {KNOWLEDGE_KIND_LABELS[rel.kind] ?? rel.kind} · {rel.level}
                            </div>
                            <div className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                              {rel.title}
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </>
            );
          })()}

          {selectedNode.kind === 'lifecycle' && (
            <>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-blue-100/90">
                {selectedNode.payload.summary}
              </p>

              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75">
                    生产 SOP 检查清单
                  </h4>
                  <span className="text-xs font-mono text-blue-600 dark:text-sky-300 tabular-nums">
                    {selectedNode.payload.sopSteps.filter((s) => completedSops.includes(s.key)).length}/
                    {selectedNode.payload.sopSteps.length} 已完成
                  </span>
                </div>
                <div className="space-y-2">
                  {selectedNode.payload.sopSteps.map((sop) => {
                    const isFocused = activeSopKey === sop.key;
                    const isDone = completedSops.includes(sop.key);
                    return (
                      <div
                        key={sop.key}
                        className={`p-3 rounded-xl border transition-colors ${
                          isFocused
                            ? 'bg-blue-50/90 dark:bg-blue-600/20 border-blue-400 dark:border-sky-400'
                            : 'bg-slate-50/80 dark:bg-slate-900/60 border-slate-200/80 dark:border-blue-400/15'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => onToggleSop(sop.key, sop.label)}
                            aria-pressed={isDone}
                            aria-label={`${isDone ? '取消完成' : '标记完成'}：${sop.label}`}
                            className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                              isDone
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-300 dark:border-blue-400/40 bg-white dark:bg-slate-900 hover:border-blue-500'
                            }`}
                          >
                            {isDone && <Check className="w-3.5 h-3.5" />}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => onSelectSopKey(sop.key)}
                                className={`text-left text-xs font-bold hover:text-blue-600 dark:hover:text-sky-300 transition-colors ${
                                  isDone
                                    ? 'line-through text-slate-500 dark:text-slate-400'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {sop.label}
                              </button>
                              <span className="font-mono text-[11px] font-medium text-blue-700 dark:text-sky-300 shrink-0">
                                {sop.key}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed mt-1 text-slate-500 dark:text-blue-200/75">
                              {sop.desc}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75 mb-2">
                  核心交付产物
                </h4>
                <ul className="space-y-1.5">
                  {selectedNode.payload.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75 mb-2">
                  推荐 AI 提效工具链
                </h4>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-blue-100">
                  {selectedNode.payload.aiTools.join(' · ')}
                </p>
              </div>

              {selectedNode.payload.relatedDomains.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75 mb-2">
                    支撑知识领域
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedNode.payload.relatedDomains.map((domId) => {
                      const dom = KNOWLEDGE_DOMAINS.find((d) => d.id === domId);
                      if (!dom) return null;
                      return (
                        <button
                          key={dom.id}
                          type="button"
                          onClick={() => onSelectNode({ kind: 'domain', payload: dom })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-sky-200 hover:border-blue-400 hover:text-blue-700 dark:hover:text-white transition-colors"
                        >
                          <span>
                            0{dom.id}. {dom.title}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {selectedNode.kind === 'domain' && (
            <>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-blue-100/90">
                {selectedNode.payload.description}
              </p>
              <div>
                <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75 mb-2">
                  核心课程模块（点击记录掌握进度）
                </h4>
                <div className="space-y-2">
                  {selectedNode.payload.modules.map((mod, mIdx) => {
                    const isDone = completedModules.includes(`${selectedNode.payload.id}-${mIdx}`);
                    return (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => onToggleModule(selectedNode.payload.id, mIdx, mod)}
                        aria-pressed={isDone}
                        className={`w-full flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
                          isDone
                            ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-400/40 text-emerald-800 dark:text-emerald-200'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-blue-400/15 text-slate-700 dark:text-slate-200 hover:border-blue-300'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            isDone ? 'text-emerald-600 dark:text-emerald-400' : 'opacity-35'
                          }`}
                        />
                        <span>{mod}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const targetDomainId = selectedNode.payload.id;
                  onClose();
                  if (onOpenKnowledgeTarget) {
                    onOpenKnowledgeTarget({ domainId: targetDomainId, tab: 'handbook' });
                  } else {
                    onNavigateTab('knowledge');
                  }
                }}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
              >
                打开第 0{selectedNode.payload.id} 章图解手册与实战示例
              </button>
            </>
          )}

          {selectedNode.kind === 'arch' && (
            <>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-blue-100/90">
                {selectedNode.payload.detail}
              </p>
              <div>
                <h4 className="text-xs font-bold text-slate-500 dark:text-blue-200/75 mb-2">
                  关键技术落地要点
                </h4>
                <div className="space-y-2">
                  {selectedNode.payload.techPoints.map((pt) => (
                    <div
                      key={pt}
                      className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-blue-400/20 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {selectedNode.kind === 'guard' && (
            <div className="space-y-2.5">
              {selectedNode.payload.items.map((item) => (
                <div
                  key={item.name}
                  className="p-3.5 rounded-xl border border-teal-200 dark:border-teal-400/25 bg-teal-50/60 dark:bg-slate-900/60"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.name}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-blue-200/80">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          )}

          {selectedNode.kind === 'caseStep' && (
            <>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-blue-100/90">
                {selectedNode.payload.detail}
              </p>
              <div className="p-3.5 rounded-xl font-mono text-xs bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-sky-300 border border-slate-200 dark:border-blue-400/20">
                技术方案：{selectedNode.payload.tech}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCaseModal();
                  }}
                  className="py-2.5 px-3 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                >
                  打开接龙解析演示
                </button>
                {enrichment?.relatedFlowId && onOpenFlowInProjects && (
                  <button
                    type="button"
                    onClick={() => {
                      const flowId = enrichment.relatedFlowId!;
                      onClose();
                      onOpenFlowInProjects(flowId);
                    }}
                    className="py-2.5 px-3 rounded-xl text-xs font-semibold border border-blue-300 dark:border-sky-400/40 text-blue-700 dark:text-sky-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                  >
                    查看完整数据流时序图 →
                  </button>
                )}
              </div>
            </>
          )}

          {selectedNode.kind === 'delivery' && (
            <>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-blue-100/90">
                {selectedNode.payload.detail}
              </p>
              <div className="rounded-xl bg-slate-950 text-sky-300 font-mono text-xs p-3.5 flex items-center gap-2 overflow-x-auto">
                <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="whitespace-nowrap">{selectedNode.payload.cmd}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab('delivery');
                }}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
              >
                进入交付运维、QA 矩阵与部署对比
              </button>
            </>
          )}

          {selectedNode.kind === 'business' && (
            <>
              <div
                className={`p-4 rounded-xl border text-sm font-semibold leading-relaxed ${
                  isDark ? selectedNode.payload.darkStyle : selectedNode.payload.lightStyle
                }`}
              >
                {selectedNode.payload.metric}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab('business');
                }}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
              >
                打开收益推演与出海经营十系统
              </button>
            </>
          )}

          {/* Organic AIvibecoding real knowledge enrichment */}
          {enrichment && (
            <div className="pt-4 border-t border-slate-200 dark:border-blue-400/20 space-y-4">
              {enrichment.caseNote && (
                <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-400/30 bg-amber-50/75 dark:bg-amber-500/10 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                  <strong>边界说明：</strong>
                  {enrichment.caseNote}
                </div>
              )}

              {/* Collapsible Principle / Why / Implementation / Acceptance */}
              <div className="rounded-xl border border-slate-200/85 dark:border-blue-400/20 bg-slate-50/60 dark:bg-slate-900/45 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowPrinciplePanel((prev) => !prev)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-left text-xs font-bold text-slate-800 dark:text-white hover:bg-slate-100/70 dark:hover:bg-white/5 transition-colors"
                  aria-expanded={showPrinciplePanel}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                    十字段节点模型（概念/原理/场景/实践/验证/关联）
                  </span>
                  {showPrinciplePanel ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>
                {showPrinciplePanel && (
                  <div className="px-3.5 pb-3.5 pt-2 space-y-2.5 text-xs leading-relaxed border-t border-slate-200/70 dark:border-blue-400/15">
                    <p className="text-slate-700 dark:text-blue-100/90">
                      <strong className="text-slate-900 dark:text-white">概念 / 原理：</strong>
                      {enrichment.principle}
                    </p>
                    <p className="text-slate-700 dark:text-blue-100/90">
                      <strong className="text-slate-900 dark:text-white">场景 / 为什么：</strong>
                      {enrichment.whyNeeded}
                    </p>
                    <p className="text-slate-700 dark:text-blue-100/90">
                      <strong className="text-slate-900 dark:text-white">方法 / 技术落地：</strong>
                      {enrichment.implementation}
                    </p>
                    <p className="text-slate-700 dark:text-blue-100/90">
                      <strong className="text-slate-900 dark:text-white">实践任务：</strong>
                      {enrichment.practiceTask}
                    </p>
                    <div>
                      <strong className="text-slate-900 dark:text-white block mb-1">
                        验证 / 完成标准：
                      </strong>
                      <ul className="space-y-1">
                        {enrichment.acceptanceCriteria.map((ac) => (
                          <li key={ac} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-200">
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span>{ac}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px] text-slate-500 dark:text-blue-200/75">
                      <div>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">前置依赖：</span>
                        {enrichment.prerequisites.join(' / ')}
                      </div>
                      <div className="flex items-start gap-1">
                        <ArrowRight className="w-3 h-3 mt-0.5 shrink-0 text-blue-500" />
                        <span>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">后续应用：</span>
                          {enrichment.nextTopics.join(' / ')}
                        </span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1 text-[10px]">
                        <span className="text-slate-500 dark:text-blue-200/70 font-semibold">七类有向关系：</span>
                        {DIRECTED_RELATION_LABELS.map((rel) => (
                          <span
                            key={rel.type}
                            className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-blue-100"
                          >
                            {rel.type}
                          </span>
                        ))}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-blue-200/65">
                        时效复核：{VOLATILE_LAYER_NOTICE.lastReviewed}（下次 {VOLATILE_LAYER_NOTICE.nextReview}）· 价格/工具规则以官网为准
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Linked Guide Stages & Overseas Systems */}
              {(enrichment.guideStageNos?.length || enrichment.bizSystemIds?.length) && (
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {enrichment.guideStageNos?.map((no) => {
                    const st = REPO_GUIDE_STAGES.find((s) => s.no === no);
                    if (!st) return null;
                    return (
                      <span
                        key={no}
                        className="px-2 py-1 rounded-md bg-blue-50 dark:bg-blue-500/15 border border-blue-200/70 dark:border-blue-400/25 text-blue-800 dark:text-sky-200 font-medium"
                      >
                        Stage {st.no}: {st.title.split(' ')[0]}
                      </span>
                    );
                  })}
                  {enrichment.bizSystemIds?.map((sid) => {
                    const sys = REPO_BIZ_SYSTEMS.find((s) => s.id === sid);
                    if (!sys) return null;
                    return (
                      <span
                        key={sid}
                        className="px-2 py-1 rounded-md bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/70 dark:border-emerald-400/25 text-emerald-800 dark:text-emerald-200 font-medium"
                      >
                        出海系统 {sys.no}: {sys.name}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Real Verified Knowledge Entries */}
              {realItems.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-sky-200">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                      关联真实知识条目（{realItems.length} 条）
                    </h4>
                    {realItems.length > 6 && (
                      <button
                        type="button"
                        onClick={() => setShowAllIds((prev) => !prev)}
                        className="text-[11px] font-semibold text-blue-600 dark:text-sky-300 hover:underline"
                      >
                        {showAllIds ? '收起' : `展开全部 ${realItems.length} 条`}
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {visibleRealItems.map((item) => {
                      const saved = watchlistIds.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-white dark:bg-slate-900/60"
                        >
                          <button
                            type="button"
                            title={item.id}
                            onClick={() =>
                              onSelectNode({ kind: 'knowledgeItem', payload: { id: item.id } })
                            }
                            className="flex-1 min-w-0 text-left group"
                          >
                            <div className="flex items-center gap-1.5 text-[10px] text-blue-600 dark:text-sky-300 font-medium">
                              <span>
                                {KNOWLEDGE_KIND_LABELS[item.kind] ?? item.kind} · {item.level}
                              </span>
                            </div>
                            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-sky-300 truncate">
                              {item.title}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWatchlist(item.id, item.title)}
                            aria-label={saved ? `从学习清单移除 ${item.title}` : `加入学习清单 ${item.title}`}
                            aria-pressed={saved}
                            className={`p-1.5 rounded-lg shrink-0 transition-colors ${
                              saved
                                ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-white/10'
                            }`}
                          >
                            {saved ? (
                              <BookmarkCheck className="w-3.5 h-3.5" />
                            ) : (
                              <Bookmark className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* AI Collaboration Prompt Pack (Ch. 20.4) */}
              <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-400/25 bg-indigo-50/50 dark:bg-indigo-500/10 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowPromptPack((prev) => !prev)}
                  aria-expanded={showPromptPack}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-left text-xs font-bold text-indigo-900 dark:text-indigo-100 hover:bg-indigo-100/60 dark:hover:bg-indigo-500/15 transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300" />
                    AI 协作任务包（非真实 AI / LLM 调用）
                  </span>
                  {showPromptPack ? (
                    <ChevronUp className="w-4 h-4 text-indigo-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-indigo-400" />
                  )}
                </button>
                {showPromptPack && (
                  <div className="px-3.5 pb-3.5 pt-2 space-y-2 border-t border-indigo-200/70 dark:border-indigo-400/20">
                    <CodeBlock
                      language="md"
                      wrap
                      className="!p-3 rounded-lg bg-slate-950 !text-[11px] max-h-48 overflow-y-auto"
                      code={buildAiCollaborationPack({
                        title: getTitle(),
                        subtitle: getSubtitle(),
                        principle: enrichment.principle,
                        implementation: enrichment.implementation,
                        acceptanceCriteria: enrichment.acceptanceCriteria,
                        knowledgeIds: enrichment.knowledgeIds.slice(0, 8),
                      })}
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const txt = buildAiCollaborationPack({
                          title: getTitle(),
                          subtitle: getSubtitle(),
                          principle: enrichment.principle,
                          implementation: enrichment.implementation,
                          acceptanceCriteria: enrichment.acceptanceCriteria,
                          knowledgeIds: enrichment.knowledgeIds.slice(0, 8),
                        });
                        const ok = await copyTextToClipboard(txt);
                        if (ok) {
                          onNotify?.('AI 协作任务包已复制（提示词材料，非真实 AI 调用）');
                        } else {
                          onNotify?.('当前环境限制剪贴板，请直接选中上方文本复制');
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      一键复制协作提示词包
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer prev/next for lifecycle */}
        {selectedNode.kind === 'lifecycle' && (
          <div className="pt-4 border-t border-slate-200 dark:border-blue-400/20 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigateLifecycle(-1)}
              disabled={selectedNode.payload.id === 1}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-blue-100 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              上一阶段
            </button>
            <span className="text-xs font-mono text-slate-500 dark:text-blue-200/80 tabular-nums">
              {selectedNode.payload.num} / 10
            </span>
            <button
              type="button"
              onClick={() => navigateLifecycle(1)}
              disabled={selectedNode.payload.id === LIFECYCLE_STEPS.length}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-40"
            >
              下一阶段
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
