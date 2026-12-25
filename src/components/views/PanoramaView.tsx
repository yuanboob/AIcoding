import { Fragment, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Layers,
  ListChecks,
  Monitor,
  Play,
  RefreshCw,
  Rocket,
  Settings,
  ShieldCheck,
  Smartphone,
  Star,
  Tablet,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  ARCHITECTURE_LAYERS,
  BUSINESS_PILLARS,
  CASE_STUDY_STEPS,
  DELIVERY_STAGES,
  ENGINEERING_GUARDS,
  KNOWLEDGE_DOMAINS,
  LIFECYCLE_STEPS,
} from '../../data/panoramaData';
import {
  CREATION_FLOW_10_STEPS,
  THREE_MAINLINES,
} from '../../data/masterSpecData';
import { ARCH_BRIDGE, DOMAIN_BRIDGE } from '../../data/prototypeKnowledgeBridge';
import {
  CREATION_STEP_KNOWLEDGE_TITLES,
  DOMAIN_ITEM_COUNTS,
  PANORAMA_ASSET_COUNTS,
} from '../../data/panoramaSummary';
import type { ArchOrGuardId, NavId, SelectedNode } from '../../types/panorama';
import { DailyReviewCard } from '../DailyReviewCard';
import { ImplStatusBadge } from '../StatusChip';

interface PanoramaViewProps {
  isDark: boolean;
  selectedNode: SelectedNode | null;
  activeSopKey: string | null;
  completedSops: string[];
  runningPipelineIndex: number;
  onRunPipeline: () => void;
  onSelectNode: (node: SelectedNode) => void;
  onSelectSopKey: (key: string | null) => void;
  onOpenCaseModal: () => void;
  onNavigateTab: (nav: NavId) => void;
  onOpenKnowledgeStages?: () => void;
  onOpenBusinessSystems?: () => void;
  onOpenTutorials?: () => void;
}

export function PanoramaView({
  isDark,
  selectedNode,
  activeSopKey,
  completedSops,
  runningPipelineIndex,
  onRunPipeline,
  onSelectNode,
  onSelectSopKey,
  onOpenCaseModal,
  onNavigateTab,
  onOpenKnowledgeStages,
  onOpenBusinessSystems,
  onOpenTutorials,
}: PanoramaViewProps) {
  const [showSopBar, setShowSopBar] = useState<boolean>(true);
  const [lifecycleMode, setLifecycleMode] = useState<'product' | 'methodology'>('product');
  const [selectedCreationStepNo, setSelectedCreationStepNo] = useState<number>(7);
  const [hoveredDomainId, setHoveredDomainId] = useState<number | null>(null);
  const [hoveredArchLayerId, setHoveredArchLayerId] = useState<ArchOrGuardId | null>(null);
  const [hoveredCaseStepId, setHoveredCaseStepId] = useState<number | null>(null);

  const selectedCreationStep = useMemo(
    () =>
      CREATION_FLOW_10_STEPS.find((s) => s.no === selectedCreationStepNo) ??
      CREATION_FLOW_10_STEPS[0],
    [selectedCreationStepNo]
  );

  const highlightedLayers = useMemo<ArchOrGuardId[]>(() => {
    if (hoveredCaseStepId) {
      return CASE_STUDY_STEPS.find((c) => c.id === hoveredCaseStepId)?.layers ?? [];
    }
    if (hoveredDomainId) {
      return KNOWLEDGE_DOMAINS.find((d) => d.id === hoveredDomainId)?.layers ?? [];
    }
    return [];
  }, [hoveredDomainId, hoveredCaseStepId]);

  const cardSurface =
    'bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm dark:shadow-blue-950/40';

  return (
    <div className="space-y-4">
      {/* Section 1: 10-Stage Product Lifecycle + 19 Production SOP Mapping */}
      <section className={`rounded-2xl p-4 sm:p-5 ${cardSurface}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Rocket className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                产品生命周期
              </h2>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                {lifecycleMode === 'product'
                  ? '10 个核心阶段 · 精准映射 19 步生产 SOP'
                  : 'AI 时代软件创造十步（宏观方法论）· 含第 7 步回退决策门'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="十步视角切换"
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/70"
            >
              <button
                type="button"
                role="tab"
                aria-selected={lifecycleMode === 'product'}
                onClick={() => setLifecycleMode('product')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  lifecycleMode === 'product'
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-blue-200/80 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                产品视角
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={lifecycleMode === 'methodology'}
                onClick={() => setLifecycleMode('methodology')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  lifecycleMode === 'methodology'
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-blue-200/80 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                AI 工程视角
              </button>
            </div>

            {lifecycleMode === 'product' ? (
              <button
                type="button"
                onClick={() => setShowSopBar((prev) => !prev)}
                aria-expanded={showSopBar}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-200 dark:border-blue-400/25 bg-blue-50/80 dark:bg-slate-900/60 text-blue-700 dark:text-sky-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 whitespace-nowrap shrink-0 transition-colors"
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span>{showSopBar ? '收起 19 步映射' : '展开 19 步映射'}</span>
                {showSopBar ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateTab('delivery')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-200 dark:border-blue-400/25 bg-blue-50/80 dark:bg-slate-900/60 text-blue-700 dark:text-sky-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>微观闭环：治理六环节</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {lifecycleMode === 'product' ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
              {LIFECYCLE_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isSelected =
                  selectedNode?.kind === 'lifecycle' && selectedNode.payload.id === step.id;
                const doneCount = step.sopSteps.filter((sop) =>
                  completedSops.includes(sop.key)
                ).length;
                const allDone = doneCount === step.sopSteps.length;

                return (
                  <div key={step.id} className="relative flex items-stretch">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectNode({ kind: 'lifecycle', payload: step });
                        onSelectSopKey(step.sopSteps[0]?.key ?? null);
                      }}
                      className={`group w-full flex flex-col items-center text-center p-2.5 rounded-xl border transition-all duration-150 hover:-translate-y-0.5 ${
                        isSelected
                          ? 'ring-2 ring-blue-500 border-blue-400 bg-blue-50/90 dark:bg-blue-600/20'
                          : 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200/80 dark:border-blue-400/15 hover:border-blue-300 dark:hover:border-sky-400/50 hover:bg-white dark:hover:bg-blue-900/35'
                      }`}
                    >
                      <div className="relative mb-2">
                        <span
                          className={`absolute -top-1.5 -left-2.5 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs bg-gradient-to-br ${step.color} text-white tabular-nums`}
                        >
                          {step.num}
                        </span>
                        {allDone && (
                          <span
                            title="本阶段 SOP 已全部完成"
                            className="absolute -bottom-1 -right-1.5 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs"
                          >
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border transition-transform group-hover:scale-105 ${
                            isDark ? step.bgDark : step.bgLight
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <span className="text-xs font-bold leading-snug text-slate-900 dark:text-white">
                        {step.title}
                      </span>
                      <span className="text-[11px] leading-snug text-slate-500 dark:text-blue-200/75 mt-0.5">
                        {step.subtitle}
                      </span>
                      <span
                        className={`mt-auto pt-1.5 text-[11px] font-mono font-semibold tabular-nums ${
                          allDone
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-blue-700 dark:text-sky-300'
                        }`}
                      >
                        {doneCount}/{step.sopSteps.length} SOP
                      </span>
                    </button>
                    {idx < LIFECYCLE_STEPS.length - 1 && (
                      <ArrowRight
                        aria-hidden="true"
                        className="hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-blue-300 dark:text-blue-400/50 pointer-events-none z-10"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {showSopBar && (
              <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-blue-400/15 flex flex-wrap items-center gap-x-1.5 gap-y-1.5 text-[10.5px] text-slate-600 dark:text-blue-200/80">
                <span className="font-bold text-slate-800 dark:text-sky-300 shrink-0 mr-0.5">
                  19 步映射：
                </span>
                {LIFECYCLE_STEPS.map((step) => (
                  <div
                    key={step.id}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-slate-100/85 dark:bg-slate-900/65"
                  >
                    <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                      {step.num}→
                    </span>
                    {step.sopSteps.map((sop, sIdx) => {
                      const isDone = completedSops.includes(sop.key);
                      const isActive =
                        activeSopKey === sop.key &&
                        selectedNode?.kind === 'lifecycle' &&
                        selectedNode.payload.id === step.id;
                      return (
                        <Fragment key={sop.key}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectNode({ kind: 'lifecycle', payload: step });
                              onSelectSopKey(sop.key);
                            }}
                            className={`font-mono hover:underline inline-flex items-center gap-0.5 transition-colors ${
                              isActive
                                ? 'font-bold text-amber-600 dark:text-amber-300'
                                : isDone
                                ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-sky-300'
                            }`}
                            title={`${isDone ? '已完成 · ' : ''}${sop.key} · ${sop.label}`}
                          >
                            {isDone && <Check className="w-2.5 h-2.5" />}
                            {sop.label}
                          </button>
                          {sIdx < step.sopSteps.length - 1 && (
                            <span className="opacity-40" aria-hidden="true">
                              /
                            </span>
                          )}
                        </Fragment>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
              {CREATION_FLOW_10_STEPS.map((step, idx) => {
                const isSelected = selectedCreationStep.no === step.no;
                const isGate = Boolean(step.isGate);
                return (
                  <div key={step.no} className="relative flex items-stretch">
                    <button
                      type="button"
                      onClick={() => setSelectedCreationStepNo(step.no)}
                      aria-pressed={isSelected}
                      className={`w-full flex flex-col justify-between text-left p-2.5 rounded-xl border transition-all duration-150 ${
                        isSelected
                          ? isGate
                            ? 'ring-2 ring-amber-500 border-amber-400 bg-amber-50/90 dark:bg-amber-500/20'
                            : 'ring-2 ring-blue-500 border-blue-400 bg-blue-50/90 dark:bg-blue-600/20'
                          : isGate
                          ? 'bg-amber-50/55 dark:bg-amber-500/10 border-amber-300/80 dark:border-amber-400/35 hover:border-amber-400'
                          : 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200/80 dark:border-blue-400/15 hover:border-blue-300 dark:hover:border-sky-400/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span
                            className={`font-mono text-[11px] font-bold tabular-nums ${
                              isGate
                                ? 'text-amber-700 dark:text-amber-300'
                                : 'text-blue-700 dark:text-sky-300'
                            }`}
                          >
                            {String(step.no).padStart(2, '0')}
                          </span>
                          {isGate && (
                            <span className="text-[10px] font-semibold text-amber-800 dark:text-amber-200">
                              决策门
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-bold leading-snug text-slate-900 dark:text-white">
                          {step.title}
                        </div>
                      </div>
                      <div className="mt-2 text-[10.5px] leading-snug text-slate-500 dark:text-blue-200/70 line-clamp-2">
                        产出：{step.output}
                      </div>
                    </button>
                    {idx < CREATION_FLOW_10_STEPS.length - 1 && (
                      <ArrowRight
                        aria-hidden="true"
                        className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-blue-300 dark:text-blue-400/50 pointer-events-none z-10"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span className="font-mono font-bold tabular-nums text-blue-700 dark:text-sky-300">
                      {String(selectedCreationStep.no).padStart(2, '0')}. {selectedCreationStep.title}
                    </span>
                    <span className="text-slate-300 dark:text-blue-400/30" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500 dark:text-blue-200/75">
                      必须产出：{selectedCreationStep.output}
                    </span>
                    {selectedCreationStep.isGate && (
                      <>
                        <span className="text-slate-300 dark:text-blue-400/30" aria-hidden="true">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          核心质量门禁
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-blue-100">
                    {selectedCreationStep.goal}
                  </p>
                  {selectedCreationStep.gateNote && (
                    <p className="text-xs font-medium text-amber-800 dark:text-amber-200 pt-0.5">
                      {selectedCreationStep.gateNote}
                    </p>
                  )}
                </div>

                {selectedCreationStep.lifecycleStepIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <span className="text-[11px] text-slate-500 dark:text-blue-200/70">
                      对应产品阶段：
                    </span>
                    {selectedCreationStep.lifecycleStepIds.map((lcId) => {
                      const lcStep = LIFECYCLE_STEPS.find((s) => s.id === lcId);
                      if (!lcStep) return null;
                      return (
                        <button
                          key={lcId}
                          type="button"
                          onClick={() => {
                            setLifecycleMode('product');
                            onSelectNode({ kind: 'lifecycle', payload: lcStep });
                            onSelectSopKey(lcStep.sopSteps[0]?.key ?? null);
                          }}
                          className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0 tabular-nums"
                        >
                          {lcStep.num} {lcStep.title}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 text-xs leading-relaxed">
                <div>
                  <div className="font-semibold text-slate-500 dark:text-blue-200/70 mb-1">
                    进入条件
                  </div>
                  <p className="text-slate-700 dark:text-blue-100/90">
                    {selectedCreationStep.entryCondition}
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-slate-500 dark:text-blue-200/70 mb-1">
                    放行门禁
                  </div>
                  <p className="text-slate-700 dark:text-blue-100/90">
                    {selectedCreationStep.exitGate}
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-slate-500 dark:text-blue-200/70 mb-1">
                    失败信号
                  </div>
                  <p className="text-slate-700 dark:text-blue-100/90">
                    {selectedCreationStep.failureSignal}
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-slate-500 dark:text-blue-200/70 mb-1">
                    常见反模式
                  </div>
                  <p className="text-slate-700 dark:text-blue-100/90">
                    {selectedCreationStep.antiPattern}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-blue-400/10 text-xs">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="text-slate-500 dark:text-blue-200/70">关联知识：</span>
                  {selectedCreationStep.knowledgeIds.map((id) => {
                    const label = CREATION_STEP_KNOWLEDGE_TITLES[id] ?? id;
                    return (
                      <button
                        key={id}
                        type="button"
                        title={id}
                        onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                        className="text-xs font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {selectedCreationStep.rollbackTo && selectedCreationStep.rollbackTo.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-slate-500 dark:text-blue-200/70">未通过回退：</span>
                    {selectedCreationStep.rollbackTo.map((rb) => (
                      <button
                        key={rb.stepNo}
                        type="button"
                        onClick={() => setSelectedCreationStepNo(rb.stepNo)}
                        className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:underline whitespace-nowrap shrink-0 tabular-nums"
                        title={rb.reason}
                      >
                        ← 第 {String(rb.stepNo).padStart(2, '0')} 步（{rb.reason}）
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-blue-400/15 grid grid-cols-1 md:grid-cols-3 gap-2">
          {THREE_MAINLINES.map((line) => {
            const handleClick = () => {
              if (line.id === 'tech') {
                if (onOpenKnowledgeStages) onOpenKnowledgeStages();
                else onNavigateTab('knowledge');
              } else if (line.id === 'product') {
                setShowSopBar(true);
                const firstStep = LIFECYCLE_STEPS[0];
                if (firstStep) {
                  onSelectNode({ kind: 'lifecycle', payload: firstStep });
                  onSelectSopKey(firstStep.sopSteps[0]?.key ?? null);
                }
              } else {
                if (onOpenBusinessSystems) onOpenBusinessSystems();
                else onNavigateTab('business');
              }
            };
            return (
              <button
                key={line.id}
                type="button"
                onClick={handleClick}
                className="group text-left px-3 py-2 rounded-xl bg-slate-50/85 dark:bg-slate-900/45 border border-slate-200/75 dark:border-blue-400/15 hover:border-blue-400 dark:hover:border-sky-400/50 hover:bg-blue-50/50 dark:hover:bg-blue-900/25 transition-colors text-[11px] leading-snug"
              >
                <div className="flex items-center justify-between gap-1.5 mb-0.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`font-bold shrink-0 ${
                        line.accent === 'blue'
                          ? 'text-blue-700 dark:text-sky-300'
                          : line.accent === 'sky'
                          ? 'text-sky-700 dark:text-cyan-300'
                          : 'text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {line.title}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">·</span>
                    <span className="font-mono text-[10px] text-slate-600 dark:text-blue-200/80 truncate">
                      {line.carrier}
                    </span>
                  </div>
                  <ArrowRight className="w-3 h-3 shrink-0 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-sky-300 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-slate-600 dark:text-blue-200/75">{line.coreQuestion}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: 3-Column Core Matrix */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: 8 Knowledge Domains */}
        <div className={`lg:col-span-3 rounded-2xl p-4 sm:p-5 flex flex-col ${cardSurface}`}>
          <div className="flex items-center gap-2.5 mb-3.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight text-slate-900 dark:text-white">
                八大知识领域
              </h2>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                关联 431 条真实知识索引
              </p>
            </div>
          </div>

          <div className="space-y-2 flex-1 flex flex-col justify-between">
            {KNOWLEDGE_DOMAINS.map((domain) => {
              const Icon = domain.icon;
              const isHovered = hoveredDomainId === domain.id;
              const isLinkedToArch =
                hoveredArchLayerId !== null && domain.layers.includes(hoveredArchLayerId);

              return (
                <button
                  key={domain.id}
                  type="button"
                  onMouseEnter={() => setHoveredDomainId(domain.id)}
                  onMouseLeave={() => setHoveredDomainId(null)}
                  onFocus={() => setHoveredDomainId(domain.id)}
                  onBlur={() => setHoveredDomainId(null)}
                  onClick={() => onSelectNode({ kind: 'domain', payload: domain })}
                  className={`group w-full flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all duration-150 ${
                    isHovered || isLinkedToArch
                      ? 'bg-blue-50 dark:bg-blue-600/30 border-blue-400 dark:border-sky-400 translate-x-0.5'
                      : 'bg-slate-50/75 dark:bg-slate-900/45 border-slate-200/75 dark:border-blue-400/15 hover:bg-white dark:hover:bg-blue-900/30 hover:border-blue-300'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
                      isDark ? domain.darkBadgeClass : domain.badgeClass
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate flex items-center gap-1.5 text-slate-900 dark:text-white">
                      <span className="text-blue-600 dark:text-sky-400 font-extrabold tabular-nums">
                        {domain.id}
                      </span>
                      <span className="truncate">{domain.title}</span>
                    </div>
                    <div
                      className="text-[11px] truncate text-slate-500 dark:text-blue-200/70"
                      title={`领域共 ${DOMAIN_ITEM_COUNTS[domain.id] ?? 0} 条真实知识（含 ${DOMAIN_BRIDGE[domain.id]?.knowledgeIds.length ?? 0} 条导览核心）`}
                    >
                      {domain.subtitle}
                      <span className="ml-1 font-mono opacity-75 tabular-nums">
                        · {DOMAIN_ITEM_COUNTS[domain.id] ?? 0} 条
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-45 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform text-blue-600 dark:text-sky-300" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: 6-Layer Full-Stack Architecture + Engineering Guards */}
        <div className={`lg:col-span-6 rounded-2xl p-4 sm:p-5 flex flex-col ${cardSurface}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold leading-tight text-slate-900 dark:text-white">
                  全栈系统架构
                </h2>
                <p className="text-xs text-slate-500 dark:text-blue-200/75">
                  打造可靠、可扩展的产品系统
                </p>
              </div>
            </div>

            {hoveredCaseStepId ? (
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                已联动案例步骤 {hoveredCaseStepId} 对应层
              </span>
            ) : hoveredDomainId ? (
              <span className="text-xs font-semibold text-blue-700 dark:text-sky-300">
                已联动知识域 {hoveredDomainId} 对应层
              </span>
            ) : (
              <span className="text-xs hidden sm:inline text-slate-500 dark:text-blue-200/70">
                悬停左右模块查看架构联动
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            {/* Left vertical Engineering Guards pillar */}
            <button
              type="button"
              onMouseEnter={() => setHoveredArchLayerId('guard')}
              onMouseLeave={() => setHoveredArchLayerId(null)}
              onFocus={() => setHoveredArchLayerId('guard')}
              onBlur={() => setHoveredArchLayerId(null)}
              onClick={() =>
                onSelectNode({
                  kind: 'guard',
                  payload: { title: '工程保障体系（全层贯穿）', items: ENGINEERING_GUARDS },
                })
              }
              className={`sm:w-28 shrink-0 rounded-xl border p-3 flex sm:flex-col items-center justify-between sm:justify-center gap-2.5 transition-all text-left sm:text-center ${
                highlightedLayers.includes('guard')
                  ? 'ring-2 ring-emerald-500 border-emerald-400 bg-emerald-50 dark:bg-emerald-500/20'
                  : 'bg-emerald-50/60 dark:bg-teal-950/40 border-emerald-200/80 dark:border-teal-400/25 hover:border-emerald-400'
              }`}
            >
              <div className="flex sm:flex-col items-center gap-1.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  工程保障
                </span>
              </div>
              <div className="flex sm:flex-col flex-wrap gap-1.5 sm:w-full">
                {ENGINEERING_GUARDS.map((g) => (
                  <div
                    key={g.name}
                    className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white/85 dark:bg-emerald-500/15 text-slate-700 dark:text-emerald-200"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{g.name}</span>
                  </div>
                ))}
              </div>
            </button>

            {/* Right 6 stacked architecture layers */}
            <div className="flex-1 flex flex-col justify-between gap-1.5">
              {ARCHITECTURE_LAYERS.map((layer, idx) => {
                const Icon = layer.icon;
                const isHighlighted = highlightedLayers.includes(layer.id);
                const isDimmed = highlightedLayers.length > 0 && !isHighlighted;
                return (
                  <div key={layer.id} className="flex flex-col items-center">
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredArchLayerId(layer.id)}
                      onMouseLeave={() => setHoveredArchLayerId(null)}
                      onFocus={() => setHoveredArchLayerId(layer.id)}
                      onBlur={() => setHoveredArchLayerId(null)}
                      onClick={() => onSelectNode({ kind: 'arch', payload: layer })}
                      className={`w-full rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 text-left transition-all duration-150 ${
                        isDark ? layer.darkBg : layer.lightBg
                      } ${
                        isHighlighted
                          ? 'ring-2 ring-blue-500 scale-[1.01] shadow-sm'
                          : isDimmed
                          ? 'opacity-40'
                          : 'hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold shrink-0 ${
                            isDark ? layer.pillDark : layer.pillLight
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{layer.name}</span>
                        </span>
                        <span className="text-xs sm:text-[13px] font-semibold truncate">
                          {layer.stack}
                        </span>
                      </div>

                      <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                        {ARCH_BRIDGE[layer.id] && (
                          <ImplStatusBadge
                            status={ARCH_BRIDGE[layer.id].implStatus}
                            isDark={isDark}
                            compact
                          />
                        )}
                        {layer.id === 'user' ? (
                          <span className="flex items-center gap-1 opacity-70">
                            <Monitor className="w-3.5 h-3.5" />
                            <Tablet className="w-3.5 h-3.5" />
                            <Smartphone className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <ChevronRight className="w-4 h-4 opacity-70" />
                        )}
                      </div>
                    </button>
                    {idx < ARCHITECTURE_LAYERS.length - 1 && (
                      <ArrowDown
                        aria-hidden="true"
                        className="w-3.5 h-3.5 my-0.5 text-blue-300 dark:text-blue-400/50"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Real Case Study */}
        <div className={`lg:col-span-3 rounded-2xl p-4 sm:p-5 flex flex-col ${cardSurface}`}>
          <div className="flex items-center gap-2.5 mb-3.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Star className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-tight truncate text-slate-900 dark:text-white">
                演练案例：团长订单助手
              </h2>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                虚构设计演练案例 · 点击查看联动架构层
              </p>
            </div>
          </div>

          <div className="flex items-stretch gap-2.5 flex-1">
            <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
              {CASE_STUDY_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isHovered = hoveredCaseStepId === step.id;
                return (
                  <div key={step.id} className="relative flex flex-col items-center">
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredCaseStepId(step.id)}
                      onMouseLeave={() => setHoveredCaseStepId(null)}
                      onFocus={() => setHoveredCaseStepId(step.id)}
                      onBlur={() => setHoveredCaseStepId(null)}
                      onClick={() => onSelectNode({ kind: 'caseStep', payload: step })}
                      className={`w-full flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all duration-150 ${
                        isHovered
                          ? 'bg-amber-50 dark:bg-amber-500/20 border-amber-400'
                          : 'bg-slate-50/85 dark:bg-slate-900/50 border-slate-200/80 dark:border-blue-400/15 hover:bg-white dark:hover:bg-blue-900/30 hover:border-blue-300'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
                          isDark ? step.darkColor : step.color
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold flex items-center gap-1 text-slate-900 dark:text-white">
                          <span className="text-blue-600 dark:text-sky-400 tabular-nums">
                            {step.id}
                          </span>
                          <span className="truncate">{step.title}</span>
                        </div>
                        <div className="text-[11px] truncate text-slate-500 dark:text-blue-200/70">
                          {step.subtitle}
                        </div>
                      </div>
                    </button>
                    {idx < CASE_STUDY_STEPS.length - 1 && (
                      <div className="w-px h-2 bg-blue-200 dark:bg-blue-400/35" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="w-20 shrink-0 rounded-xl border border-amber-200 dark:border-amber-400/30 bg-amber-50/90 dark:bg-amber-500/15 text-amber-950 dark:text-amber-100 p-2 flex flex-col items-center justify-center text-center">
              <div className="w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center mb-2.5">
                <Trophy className="w-4 h-4" />
              </div>
              <div className="text-[11px] font-bold leading-relaxed">
                <div>从想法</div>
                <div>到产品</div>
                <div className="my-1.5 h-px w-8 mx-auto bg-amber-400/50" />
                <div>从产品到</div>
                <div className="text-amber-700 dark:text-amber-300">商业成功</div>
              </div>
            </div>
          </div>

          <div className="mt-3.5 space-y-1.5">
            <button
              type="button"
              onClick={onOpenCaseModal}
              className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              <span>打开在线演示</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('projects')}
              className="w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-sky-50/80 dark:bg-sky-500/10 hover:bg-sky-100 dark:hover:bg-sky-500/20 border border-sky-200/70 dark:border-sky-400/25 transition-colors whitespace-nowrap"
            >
              含第二演练案例：智答云 AI 知识库 →
            </button>
            <button
              type="button"
              onClick={() => (onOpenTutorials ? onOpenTutorials() : onNavigateTab('projects'))}
              className="w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border border-emerald-200/70 dark:border-emerald-400/25 transition-colors whitespace-nowrap"
            >
              打开 {PANORAMA_ASSET_COUNTS.projectTutorials} 套保姆级实战教程 →
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: Bottom Row (Delivery & Operations | Business Value) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className={`lg:col-span-8 rounded-2xl p-4 sm:p-5 ${cardSurface}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Settings className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold leading-tight text-slate-900 dark:text-white">
                  开发交付与持续运营
                </h2>
                <p className="text-xs text-slate-500 dark:text-blue-200/75">
                  打造可持续的产品工程流水线
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRunPipeline}
              disabled={runningPipelineIndex >= 0}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                runningPipelineIndex >= 0
                  ? 'bg-emerald-600 text-white'
                  : 'bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-blue-400/30 hover:bg-blue-100 dark:hover:bg-blue-500/30'
              }`}
            >
              {runningPipelineIndex >= 0 ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span className="tabular-nums">
                    执行中 ({Math.min(runningPipelineIndex + 1, DELIVERY_STAGES.length)}/
                    {DELIVERY_STAGES.length})
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>模拟运行 CI/CD</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {DELIVERY_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isRunning = runningPipelineIndex === idx;
              const isDone = runningPipelineIndex > idx;
              return (
                <div key={stage.id} className="relative flex items-stretch">
                  <button
                    type="button"
                    onClick={() => onSelectNode({ kind: 'delivery', payload: stage })}
                    className={`w-full rounded-xl border p-3 flex flex-col items-center text-center transition-all hover:-translate-y-0.5 ${
                      isRunning
                        ? 'ring-2 ring-blue-500 border-blue-400 bg-blue-50 dark:bg-blue-500/20'
                        : isDone
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-400/45'
                        : 'bg-slate-50/80 dark:bg-slate-900/45 border-slate-200/80 dark:border-blue-400/15 hover:bg-white dark:hover:bg-blue-900/30 hover:border-blue-300'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center mb-2 ${
                        isDone
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : isDark
                          ? stage.darkColor
                          : stage.lightColor
                      }`}
                    >
                      {isDone ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                    </div>
                    <div className="text-xs font-bold leading-snug text-slate-900 dark:text-white">
                      {stage.title}
                    </div>
                    <div className="text-[11px] leading-snug text-slate-500 dark:text-blue-200/75">
                      {stage.subtitle}
                    </div>
                  </button>
                  {idx < DELIVERY_STAGES.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className={`hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none z-10 ${
                        isDone
                          ? 'text-emerald-500'
                          : 'text-blue-300 dark:text-blue-400/50'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className={`lg:col-span-4 rounded-2xl p-4 sm:p-5 flex flex-col justify-between ${cardSurface}`}>
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                商业价值与成长
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('business')}
              className="text-xs font-semibold text-blue-600 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
            >
              收益测算 →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {BUSINESS_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => onSelectNode({ kind: 'business', payload: pillar })}
                  className={`rounded-xl border p-2.5 flex flex-col items-center text-center transition-all hover:-translate-y-0.5 ${
                    isDark ? pillar.darkStyle : pillar.lightStyle
                  }`}
                >
                  <div className="w-9 h-9 rounded-full flex items-center justify-center mb-2 bg-white/90 dark:bg-white/10">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold leading-tight">{pillar.title}</div>
                  <div className="text-[11px] opacity-80 mt-0.5">{pillar.subtitle}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Daily micro-quiz & spaced review loop */}
      <DailyReviewCard onSelectNode={onSelectNode} />
    </div>
  );
}
