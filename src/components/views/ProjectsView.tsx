import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Ban,
  CheckCircle2,
  ClipboardList,
  Database,
  Layers,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { GOLDEN_EVAL_SPEC, ORDER_BACKEND_BLUEPRINT } from '../../data/absorbedGuidesData';
import { BUSINESS_FLOW_CASES } from '../../data/businessFlowsData';
import {
  CASE_18_FEATURES,
  CASE_BOUNDARY_SUMMARY,
  type CaseFeatureStatus,
} from '../../data/masterSpecData';
import { CASE_STUDY_STEPS } from '../../data/panoramaData';
import { CASE_STEP_BRIDGE } from '../../data/prototypeKnowledgeBridge';
import {
  PROJECT_TUTORIALS,
  getTutorialForFlagship,
} from '../../data/projectTutorials';
import { REAL_KNOWLEDGE_BY_ID } from '../../data/realKnowledgeIndex';
import {
  ZHIDA_12_FEATURES,
  ZHIDA_9_LAYER_COVERAGE,
  ZHIDA_BOUNDARY_SUMMARY,
  ZHIDA_CORE_STEPS,
  ZHIDA_FLOWS,
  type ZhidaFlowId,
  type ZhidaStatusLabel,
} from '../../data/zhidaCloudCaseData';
import type { ProjectsNavTarget, SelectedNode } from '../../types/panorama';
import { ORDER_FLOW_TO_LAB, ZHIDA_FLOW_TO_LAB } from '../../utils/flowGeometry';
import type { LabId } from '../../utils/principleLabs';
import { getItemIndexMeta } from '../../utils/repoAssets';
import type { ZhidaLabId } from '../../utils/zhidaPrincipleLabs';
import { CodeBlock } from '../CodeBlock';
import { FlowBlueprintPanel, type UnifiedFlowSpec } from '../FlowBlueprintPanel';
import { OrderAssistantSimulator } from '../OrderAssistantSimulator';
import { PrincipleLabsPanel } from '../PrincipleLabsPanel';
import { ProjectTutorialPanel } from '../ProjectTutorialPanel';
import { ProjectWorkbenchPanel } from '../ProjectWorkbenchPanel';
import { ImplStatusBadge } from '../StatusChip';
import { ZhidaCloudSimulator } from '../ZhidaCloudSimulator';
import { ZhidaPrincipleLabsPanel } from '../ZhidaPrincipleLabsPanel';

const ORDER_LAB_IDS: LabId[] = [
  'http-flow',
  'idempotency',
  'tenant-isolation',
  'money-boundary',
  'context-gate',
];

interface ProjectsViewProps {
  isDark: boolean;
  onNotify: (message: string) => void;
  onSelectNode: (node: SelectedNode) => void;
  initialFlowId?: 'login' | 'import' | 'create' | 'payment' | 'ai-report';
  initialProject?: 'order' | 'zhida';
  initialLabId?: LabId;
  focusLabTick?: number;
  navTarget?: ProjectsNavTarget;
}

type ProjectSubTab = 'sim' | 'tutorial' | 'labs' | 'flows' | 'blueprint' | 'workbench';

const PROJECT_SUB_TABS: { id: ProjectSubTab; label: string }[] = [
  { id: 'sim', label: '演练台' },
  { id: 'tutorial', label: `保姆级教程 · ${PROJECT_TUTORIALS.length}` },
  { id: 'labs', label: '5 套交互沙盒' },
  { id: 'flows', label: '业务流蓝图' },
  { id: 'blueprint', label: '功能与边界' },
  { id: 'workbench', label: '6 阶工作台' },
];

const knowledgeLabel = (id: string) => REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;

export function ProjectsView({
  isDark,
  onNotify,
  onSelectNode,
  initialFlowId,
  initialProject,
  initialLabId,
  focusLabTick,
  navTarget,
}: ProjectsViewProps) {
  const [activeProject, setActiveProject] = useState<'order' | 'zhida'>(
    initialProject ?? 'order'
  );
  const [subTab, setSubTab] = useState<ProjectSubTab>('sim');
  const [activeTutorialId, setActiveTutorialId] = useState<string>(
    () => getTutorialForFlagship(initialProject ?? 'order').id
  );
  const [focusStepNo, setFocusStepNo] = useState<number | undefined>(undefined);
  const [focusStepTick, setFocusStepTick] = useState<number>(0);
  const [activeFlowId, setActiveFlowId] = useState<'login' | 'import' | 'create' | 'payment' | 'ai-report'>(
    initialFlowId ?? 'payment'
  );
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [featureFilter, setFeatureFilter] = useState<'all' | CaseFeatureStatus>('all');
  const [orderLabId, setOrderLabId] = useState<LabId>('http-flow');

  const [zhidaFlowId, setZhidaFlowId] = useState<ZhidaFlowId>('rag-stream');
  const [zhidaStepIdx, setZhidaStepIdx] = useState<number>(0);
  const [zhidaFeatureFilter, setZhidaFeatureFilter] = useState<'all' | ZhidaStatusLabel>('all');
  const [zhidaLabId, setZhidaLabId] = useState<ZhidaLabId>('rag-cost');

  const orderLabsRef = useRef<HTMLDivElement | null>(null);
  const zhidaLabsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialFlowId) {
      setActiveProject('order');
      setSubTab('flows');
      setActiveFlowId(initialFlowId);
      setActiveStepIdx(0);
    }
  }, [initialFlowId]);

  useEffect(() => {
    if (!navTarget) return;
    if (navTarget.project) setActiveProject(navTarget.project);
    if (navTarget.subTab) setSubTab(navTarget.subTab);
    if (navTarget.tutorialId) {
      setActiveTutorialId(navTarget.tutorialId);
      if (navTarget.tutorialId === 'order-assistant') setActiveProject('order');
      if (navTarget.tutorialId === 'zhida-rag') setActiveProject('zhida');
    }
    if (navTarget.stepNo) {
      setFocusStepNo(navTarget.stepNo);
      setFocusStepTick((t) => t + 1);
    }
  }, [navTarget]);

  useEffect(() => {
    if (!focusLabTick) return;
    setSubTab('labs');
    if (initialProject === 'zhida' || initialLabId === 'rag-cost') {
      setActiveProject('zhida');
      setZhidaLabId(initialLabId === 'tenant-isolation' ? 'tenant-isolation' : 'rag-cost');
      requestAnimationFrame(() => {
        zhidaLabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else if (initialLabId) {
      setActiveProject('order');
      if (ORDER_LAB_IDS.includes(initialLabId)) {
        setOrderLabId(initialLabId);
      }
      requestAnimationFrame(() => {
        orderLabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [focusLabTick, initialProject, initialLabId]);

  const orderFlowSpecs: UnifiedFlowSpec[] = BUSINESS_FLOW_CASES;
  const zhidaFlowSpecs: UnifiedFlowSpec[] = ZHIDA_FLOWS.map((flow) => ({
    ...flow,
    implStatus: flow.status,
    isBlueprint: true,
  }));
  const activeOrderLab = ORDER_FLOW_TO_LAB[activeFlowId];
  const activeZhidaLab = ZHIDA_FLOW_TO_LAB[zhidaFlowId];

  const zhidaStatusCounts = {
    演练: ZHIDA_12_FEATURES.filter((f) => f.status === '已设计演练').length,
    部分: ZHIDA_12_FEATURES.filter((f) => f.status === '部分设计').length,
    扩展: ZHIDA_12_FEATURES.filter((f) => f.status === '蓝图扩展').length,
  };

  return (
    <div className="space-y-4">
      {/* Compact dual-project switcher + sub-tab bar */}
      <div className="rounded-2xl p-3 sm:p-4 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              实战演练项目
            </span>
            <span className="text-xs text-slate-500 dark:text-blue-200/75">
              {subTab === 'workbench'
                ? '当前为 6 阶综合工作台（涵盖全部 6 个递进项目），点击右侧项目可切回对应演练台'
                : subTab === 'tutorial'
                ? `保姆级教程库涵盖 ${PROJECT_TUTORIALS.length} 种不同类型项目（虚构演练与本地实战蓝图）`
                : '虚构设计演练，无一为已上线产品'}
            </span>
          </div>
          <div
            className="w-full sm:w-auto grid grid-cols-1 sm:flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/75"
            role="group"
            aria-label="切换旗舰实战项目"
          >
            <button
              type="button"
              onClick={() => {
                setActiveProject('order');
                setActiveTutorialId(getTutorialForFlagship('order').id);
                if (subTab === 'workbench') setSubTab('sim');
              }}
              aria-pressed={
                activeProject === 'order' &&
                subTab !== 'workbench' &&
                (subTab !== 'tutorial' || activeTutorialId === getTutorialForFlagship('order').id)
              }
              className={`w-full sm:w-auto px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors text-center ${
                activeProject === 'order' &&
                subTab !== 'workbench' &&
                (subTab !== 'tutorial' || activeTutorialId === getTutorialForFlagship('order').id)
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              团长订单助手 · 18 项
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveProject('zhida');
                setActiveTutorialId(getTutorialForFlagship('zhida').id);
                if (subTab === 'workbench') setSubTab('sim');
              }}
              aria-pressed={
                activeProject === 'zhida' &&
                subTab !== 'workbench' &&
                (subTab !== 'tutorial' || activeTutorialId === getTutorialForFlagship('zhida').id)
              }
              className={`w-full sm:w-auto px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors text-center ${
                activeProject === 'zhida' &&
                subTab !== 'workbench' &&
                (subTab !== 'tutorial' || activeTutorialId === getTutorialForFlagship('zhida').id)
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              智答云 RAG · 12 项
            </button>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 pt-2.5 border-t border-slate-100 dark:border-blue-400/15"
          role="tablist"
          aria-label="实战项目模块导航"
        >
          {PROJECT_SUB_TABS.map((tab) => {
            const active = subTab === tab.id;
            const activeClass =
              activeProject === 'zhida'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-blue-600 text-white shadow-xs';
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? activeClass
                    : 'text-slate-600 dark:text-blue-200/85 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'tutorial' ? (
        <ProjectTutorialPanel
          activeTutorialId={activeTutorialId}
          onSelectTutorialId={(id) => {
            setActiveTutorialId(id);
            setFocusStepNo(undefined);
          }}
          initialStepNo={focusStepNo}
          focusStepTick={focusStepTick}
          onSelectNode={onSelectNode}
          onNotify={onNotify}
          onOpenFlagshipSim={(project) => {
            setActiveProject(project);
            setSubTab('sim');
          }}
        />
      ) : subTab === 'workbench' ? (
        <ProjectWorkbenchPanel
          onSelectNode={onSelectNode}
          onNotify={onNotify}
          onOpenFlagship={(project) => {
            setActiveProject(project);
            setSubTab('sim');
          }}
          onOpenTutorial={(tutorialId) => {
            setActiveTutorialId(tutorialId);
            if (tutorialId === 'order-assistant') setActiveProject('order');
            if (tutorialId === 'zhida-rag') setActiveProject('zhida');
            setFocusStepNo(1);
            setFocusStepTick((t) => t + 1);
            setSubTab('tutorial');
          }}
        />
      ) : activeProject === 'order' ? (
        <>
          {subTab === 'sim' && (
          <div className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      团长订单助手 SaaS
                    </h2>
                    <ImplStatusBadge status="已设计演练" isDark={isDark} compact />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-blue-200/80">
                    下方仅前端确定性接龙解析器可交互运行，点击五步卡片查看对应工程节点
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTutorialId(getTutorialForFlagship('order').id);
                  setSubTab('tutorial');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-xs transition-colors shrink-0"
              >
                <span>打开本项目保姆级教程</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {CASE_STUDY_STEPS.map((step) => {
            const Icon = step.icon;
            const bridge = CASE_STEP_BRIDGE[step.id];
            return (
              <div
                key={step.id}
                className="rounded-xl p-3.5 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-900/50 hover:border-blue-300 dark:hover:border-sky-400/50 flex flex-col justify-between gap-2.5 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectNode({ kind: 'caseStep', payload: step })}
                  className="text-left space-y-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
                >
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
                          isDark ? step.darkColor : step.color
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {step.id}. {step.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-blue-200/80">
                    {step.detail}
                  </p>
                </button>
                <div className="space-y-1.5 w-full">
                  <div className="text-[11px] font-mono rounded-md px-2 py-1.5 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-sky-300">
                    {step.tech}
                  </div>
                  {bridge && (
                    <div className="flex items-center justify-between gap-2">
                      <ImplStatusBadge status={bridge.implStatus} isDark={isDark} compact />
                      {bridge.relatedFlowId && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveFlowId(bridge.relatedFlowId!);
                            setActiveStepIdx(0);
                            setSubTab('flows');
                          }}
                          className="text-[10px] font-semibold text-blue-600 dark:text-sky-300 hover:underline shrink-0"
                        >
                          查看 Flow →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <OrderAssistantSimulator onNotify={onNotify} />
      </div>
          )}

      {subTab === 'labs' && (
      <div ref={orderLabsRef} className="scroll-mt-20">
        <PrincipleLabsPanel
          isDark={isDark}
          activeLabId={orderLabId}
          onSelectLab={setOrderLabId}
          onSelectNode={onSelectNode}
          allowedLabIds={ORDER_LAB_IDS}
          heading="团长订单助手 · 交互原理（5 套核心沙盒）"
          subtitle="对应本项目真实链路：HTTPS 请求、支付回调幂等、多租户隔离、整数分算账与 AI 职责边界、验证决策门"
        />
      </div>
      )}

      {subTab === 'flows' && (
        <FlowBlueprintPanel
          isDark={isDark}
          accent="blue"
          heading="业务运行与数据流蓝图（Flow A–E）"
          subtitle="泳道时序图还原请求、异步回调与节点内部处理方向，支持自动逐步演练与沙盒联动"
          dbHeading="核心数据表（蓝图）"
          flows={orderFlowSpecs}
          activeFlowId={activeFlowId}
          onSelectFlow={(id) => setActiveFlowId(id as typeof activeFlowId)}
          activeStepIdx={activeStepIdx}
          onSelectStep={setActiveStepIdx}
          linkedLab={{
            label: activeOrderLab.label,
            onOpen: () => {
              setOrderLabId(activeOrderLab.labId);
              setSubTab('labs');
            },
          }}
          onSelectNode={onSelectNode}
        />
      )}

      {subTab === 'blueprint' && (
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <ClipboardList className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                团长订单助手 SaaS · 18 项功能状态蓝图与架构边界
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                已设计演练 11 / 部分设计 5 / 蓝图扩展 2 · 业务数字均为假设
              </p>
            </div>
          </div>

          <div
            className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900/70"
            role="group"
            aria-label="筛选案例 18 项功能状态"
          >
            {(
              [
                { id: 'all', label: '全部 18' },
                { id: '已设计演练', label: '已设计演练 11' },
                { id: '部分设计', label: '部分设计 5' },
                { id: '蓝图扩展', label: '蓝图扩展 2' },
              ] as const
            ).map((tab) => {
              const active = featureFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFeatureFilter(tab.id)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 18-Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {CASE_18_FEATURES.filter((f) =>
            featureFilter === 'all' ? true : f.status === featureFilter
          ).map((feat) => (
            <div
              key={feat.id}
              className="rounded-xl p-3 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {feat.name}
                  </span>
                  <ImplStatusBadge status={feat.status} isDark={isDark} compact />
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/80">
                  {feat.note}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200/70 dark:border-blue-400/15 text-[10px]">
                <span className="text-slate-500 dark:text-blue-200/70">
                  {feat.module} · {feat.flowRef}
                  {(() => {
                    const meta = getItemIndexMeta(feat.knowledgeId);
                    return meta ? ` · 领域 0${meta.domainNo}` : '';
                  })()}
                </span>
                <button
                  type="button"
                  title={feat.knowledgeId}
                  onClick={() =>
                    onSelectNode({ kind: 'knowledgeItem', payload: { id: feat.knowledgeId } })
                  }
                  className="font-medium text-blue-600 dark:text-sky-300 hover:underline max-w-[160px] truncate"
                >
                  {knowledgeLabel(feat.knowledgeId)} →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* MVP / Architecture Decisions / Non-Goals / Golden Acceptance */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-200/80 dark:border-blue-400/15">
          <div className="rounded-xl p-4 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-900/45 space-y-3 text-xs">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                MVP 三件事（首版边界）
              </h4>
              <ul className="space-y-1 text-slate-700 dark:text-slate-200">
                {CASE_BOUNDARY_SUMMARY.mvpThreeThings.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15">
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <Ban className="w-3.5 h-3.5 text-rose-500" />
                明确非目标
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {CASE_BOUNDARY_SUMMARY.nonGoals.map((ng) => (
                  <span
                    key={ng}
                    className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-200 border border-rose-200/70 dark:border-rose-400/25 text-[11px]"
                  >
                    不做：{ng}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl p-4 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-900/45 space-y-3 text-xs">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">关键架构决策</h4>
              <ul className="space-y-1 text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/85 list-disc pl-4">
                {CASE_BOUNDARY_SUMMARY.archDecisions.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15">
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">示例 API 契约（蓝图）</h4>
              <div className="space-y-1 font-mono text-[11px]">
                {CASE_BOUNDARY_SUMMARY.sampleApis.map((api) => (
                  <div key={api.path} className="text-slate-700 dark:text-slate-200">
                    <span className="font-bold text-blue-600 dark:text-sky-300 mr-1.5">
                      {api.method}
                    </span>
                    <span>{api.path}</span>
                    <span className="font-sans text-[10px] text-slate-500 dark:text-blue-200/70 block">
                      {api.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl p-4 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-900/45 space-y-3 text-xs">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">
                黄金验收标准（7 条）
              </h4>
              <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-200">
                {CASE_BOUNDARY_SUMMARY.acceptanceCriteria.map((ac) => (
                  <li key={ac} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{ac}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15 space-y-1.5">
              <h4 className="font-bold text-slate-900 dark:text-white">
                五条业务流知识覆盖强弱
              </h4>
              {CASE_BOUNDARY_SUMMARY.flowCoverageStrength.map((item) => (
                <div key={item.flow} className="space-y-0.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-700 dark:text-slate-200">{item.flow}</span>
                    <span
                      className={`font-semibold ${
                        item.level === '最强'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : item.level === '较强'
                          ? 'text-blue-700 dark:text-sky-300'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {item.level}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${item.pct}%` }}
                      className={`h-full rounded-full ${
                        item.level === '最强'
                          ? 'bg-emerald-500'
                          : item.level === '较强'
                          ? 'bg-blue-500'
                          : 'bg-amber-500'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Absorbed GAP-01: Reference Backend Contract & Constraints */}
        <div className="pt-5 border-t border-slate-200/80 dark:border-blue-400/15 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Database className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                {ORDER_BACKEND_BLUEPRINT.title}
              </h4>
              <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
                {ORDER_BACKEND_BLUEPRINT.honestNote}
              </p>
            </div>
            <ImplStatusBadge status="部分实现" isDark={isDark} compact displayLabel="契约蓝图" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-7 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-sm">
              <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800 bg-slate-900/90 text-[11px] font-mono text-slate-300">
                <span>schema.sql · 核心约束与幂等表结构（蓝图参考）</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(ORDER_BACKEND_BLUEPRINT.schemaSql).catch(() => {});
                    onNotify('已复制核心建表 SQL 蓝图');
                  }}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors font-sans font-medium"
                >
                  复制 SQL
                </button>
              </div>
              <CodeBlock
                code={ORDER_BACKEND_BLUEPRINT.schemaSql}
                language="sql"
              />
            </div>

            <div className="xl:col-span-5 space-y-3 text-xs">
              <div className="rounded-xl p-3.5 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 space-y-2">
                <h5 className="font-bold text-slate-900 dark:text-white">统一错误码响应契约</h5>
                <div className="divide-y divide-slate-200/60 dark:divide-blue-400/10">
                  {ORDER_BACKEND_BLUEPRINT.errorCodes.map((err) => (
                    <div key={err.code} className="py-1.5 flex items-start gap-2.5">
                      <span className="font-mono font-bold text-rose-700 dark:text-rose-300 shrink-0 w-9 tabular-nums">
                        {err.code}
                      </span>
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {err.meaning}
                        </span>
                        <span className="block text-[11px] text-slate-600 dark:text-blue-200/80">
                          {err.action}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl p-3.5 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 space-y-1.5">
                <h5 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  最小集成测试用例清单（5 条红线）
                </h5>
                <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                  {ORDER_BACKEND_BLUEPRINT.integrationTests.map((t) => (
                    <li key={t} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
            <span className="text-slate-400 dark:text-blue-200/60">关联知识：</span>
            {ORDER_BACKEND_BLUEPRINT.knowledgeIds.map((id) => (
              <button
                key={id}
                type="button"
                title={id}
                onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                className="font-medium text-blue-700 dark:text-sky-300 hover:underline"
              >
                {knowledgeLabel(id)}
              </button>
            ))}
          </div>
        </div>

        {/* Absorbed GAP-06 & sp-4: Golden Multimodal Eval Spec */}
        <div className="pt-5 border-t border-slate-200/80 dark:border-blue-400/15 space-y-3.5">
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {GOLDEN_EVAL_SPEC.title}
            </h4>
            <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
              {GOLDEN_EVAL_SPEC.subtitle}
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-blue-400/20">
            <table className="w-full text-left text-xs border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-900/80 text-slate-900 dark:text-white">
                  <th className="px-3.5 py-2 font-bold border-b border-slate-200 dark:border-blue-400/20">分层类别</th>
                  <th className="px-3.5 py-2 font-bold border-b border-slate-200 dark:border-blue-400/20">建议样本量</th>
                  <th className="px-3.5 py-2 font-bold border-b border-slate-200 dark:border-blue-400/20">脱敏样例特征</th>
                  <th className="px-3.5 py-2 font-bold border-b border-slate-200 dark:border-blue-400/20">字段红线标准</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-blue-400/10">
                {GOLDEN_EVAL_SPEC.buckets.map((b) => (
                  <tr key={b.category} className="bg-white dark:bg-slate-950/35 text-slate-700 dark:text-slate-200">
                    <td className="px-3.5 py-2 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {b.category}
                    </td>
                    <td className="px-3.5 py-2 font-mono text-blue-700 dark:text-sky-300 tabular-nums whitespace-nowrap">
                      {b.quota}
                    </td>
                    <td className="px-3.5 py-2">{b.sampleHint}</td>
                    <td className="px-3.5 py-2 font-medium text-emerald-700 dark:text-emerald-300">
                      {b.redline}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px] text-slate-700 dark:text-slate-200">
            {GOLDEN_EVAL_SPEC.multimodalChecks.map((check) => (
              <li
                key={check}
                className="p-3 rounded-xl bg-slate-50/75 dark:bg-slate-900/50 border border-slate-200/75 dark:border-blue-400/15 leading-relaxed"
              >
                {check}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
            <span className="text-slate-400 dark:text-blue-200/60">关联知识：</span>
            {GOLDEN_EVAL_SPEC.knowledgeIds.map((id) => (
              <button
                key={id}
                type="button"
                title={id}
                onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                className="font-medium text-blue-700 dark:text-sky-300 hover:underline"
              >
                {knowledgeLabel(id)}
              </button>
            ))}
          </div>
        </div>
      </section>
      )}
        </>
      ) : (
        <>
          {subTab === 'sim' && (
          <div className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      智答云 · AI 知识库客服 SaaS
                    </h2>
                    <ImplStatusBadge status="已设计演练" isDark={isDark} compact />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-blue-200/80">
                    企业上传文档建知识库 → 提问得带出处流式回答 → 按订阅付费（覆盖前端/后端/向量检索/文档/AI/多租户/支付/运维/经营）
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTutorialId(getTutorialForFlagship('zhida').id);
                  setSubTab('tutorial');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-xs transition-colors shrink-0"
              >
                <span>打开本项目保姆级教程</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {ZHIDA_CORE_STEPS.map((step) => (
                <div
                  key={step.id}
                  className={`rounded-xl p-3.5 border flex flex-col justify-between gap-2.5 transition-colors ${
                    zhidaFlowId === step.flowId
                      ? 'border-sky-400 dark:border-sky-400 bg-sky-50/75 dark:bg-sky-500/15'
                      : 'border-slate-200/80 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-900/50 hover:border-sky-300'
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={zhidaFlowId === step.flowId}
                    onClick={() => {
                      setZhidaFlowId(step.flowId);
                      setZhidaStepIdx(0);
                    }}
                    className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg"
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-600 text-white">
                        0{step.id}
                      </span>
                      <ImplStatusBadge status={step.status} isDark={isDark} compact />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {step.title}
                    </h3>
                    <p className="text-[11px] font-medium text-sky-700 dark:text-sky-300 mb-1">
                      {step.subtitle}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-blue-200/80">
                      {step.detail}
                    </p>
                  </button>
                  <div className="space-y-1.5 w-full">
                    <div className="text-[11px] font-mono rounded-md px-2 py-1 bg-sky-50 dark:bg-sky-500/15 text-sky-800 dark:text-sky-200">
                      {step.tech}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() => {
                          setZhidaFlowId(step.flowId);
                          setZhidaStepIdx(0);
                          setSubTab('flows');
                        }}
                        className="text-sky-600 dark:text-sky-300 font-semibold hover:underline shrink-0"
                      >
                        查看 Flow →
                      </button>
                      <button
                        type="button"
                        title={step.knowledgeId}
                        onClick={() =>
                          onSelectNode({ kind: 'knowledgeItem', payload: { id: step.knowledgeId } })
                        }
                        className="font-medium text-blue-600 dark:text-sky-300 hover:underline text-left leading-snug"
                      >
                        {knowledgeLabel(step.knowledgeId)}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <ZhidaCloudSimulator onNotify={onNotify} />
          </div>
          )}

          {subTab === 'labs' && (
          <div ref={zhidaLabsRef} className="scroll-mt-20">
            <ZhidaPrincipleLabsPanel
              isDark={isDark}
              activeLabId={zhidaLabId}
              onSelectLab={setZhidaLabId}
              onSelectNode={onSelectNode}
            />
          </div>
          )}

          {subTab === 'blueprint' && (
          <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  九大知识块全落点矩阵（智答云如何串起全部体系）
                </h3>
                <p className="text-xs text-slate-500 dark:text-blue-200/75">
                  前端 · 后端 · 数据库+向量检索 · 文档处理 · AI · 鉴权多租户 · 支付 · 部署运维 · 经营
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {ZHIDA_9_LAYER_COVERAGE.map((blk) => (
                <div
                  key={blk.id}
                  className="rounded-xl p-3.5 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {blk.layer}
                      </span>
                      <ImplStatusBadge status={blk.status} isDark={isDark} compact />
                    </div>
                    <div className="font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-300 mb-1">
                      {blk.stageRange}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/80">
                      {blk.responsibility}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-200/70 dark:border-blue-400/15">
                    {blk.knowledgeIds.slice(0, 6).map((id) => (
                      <button
                        key={id}
                        type="button"
                        title={id}
                        onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-300 border border-blue-200/70 dark:border-blue-400/25 hover:bg-blue-50 max-w-[160px] truncate"
                      >
                        {knowledgeLabel(id)}
                      </button>
                    ))}
                    {blk.knowledgeIds.length > 6 && (
                      <span className="text-[10px] text-slate-400 self-center">
                        +{blk.knowledgeIds.length - 6}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
          )}

          {subTab === 'flows' && (
            <FlowBlueprintPanel
              isDark={isDark}
              accent="sky"
              heading="智答云端到端业务流蓝图（Flow Z1–Z5）"
              subtitle="泳道时序图呈现文档向量化、SSE 流式带出处问答、RLS 隔离、订阅幂等与评测账本链路"
              dbHeading="数据表（含 pgvector）"
              flows={zhidaFlowSpecs}
              activeFlowId={zhidaFlowId}
              onSelectFlow={(id) => setZhidaFlowId(id as ZhidaFlowId)}
              activeStepIdx={zhidaStepIdx}
              onSelectStep={setZhidaStepIdx}
              linkedLab={{
                label: activeZhidaLab.label,
                onOpen: () => {
                  setZhidaLabId(activeZhidaLab.labId);
                  setSubTab('labs');
                },
              }}
              onSelectNode={onSelectNode}
            />
          )}

          {subTab === 'blueprint' && (
          <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <ClipboardList className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    智答云 · 12 项功能蓝图与首版边界
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-blue-200/75">
                    已设计演练 {zhidaStatusCounts.演练} / 部分设计 {zhidaStatusCounts.部分} / 蓝图扩展 {zhidaStatusCounts.扩展}
                  </p>
                </div>
              </div>

              <div
                className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900/70"
                role="group"
                aria-label="筛选智答云 12 项功能状态"
              >
                {(
                  [
                    { id: 'all', label: `全部 ${ZHIDA_12_FEATURES.length}` },
                    { id: '已设计演练', label: `已设计演练 ${zhidaStatusCounts.演练}` },
                    { id: '部分设计', label: `部分设计 ${zhidaStatusCounts.部分}` },
                    { id: '蓝图扩展', label: `蓝图扩展 ${zhidaStatusCounts.扩展}` },
                  ] as const
                ).map((tab) => {
                  const active = zhidaFeatureFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setZhidaFeatureFilter(tab.id)}
                      aria-pressed={active}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {ZHIDA_12_FEATURES.filter((f) =>
                zhidaFeatureFilter === 'all' ? true : f.status === zhidaFeatureFilter
              ).map((feat) => (
                <div
                  key={feat.id}
                  className="rounded-xl p-3 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {feat.name}
                      </span>
                      <ImplStatusBadge status={feat.status} isDark={isDark} compact />
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/80">
                      {feat.note}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/70 dark:border-blue-400/15 text-[10px]">
                    <span className="text-slate-500 dark:text-blue-200/70">
                      {feat.domain} · {feat.flowRef}
                    </span>
                    <button
                      type="button"
                      title={feat.knowledgeId}
                      onClick={() =>
                        onSelectNode({ kind: 'knowledgeItem', payload: { id: feat.knowledgeId } })
                      }
                      className="font-medium text-blue-600 dark:text-sky-300 hover:underline max-w-[160px] truncate"
                    >
                      {knowledgeLabel(feat.knowledgeId)} →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-200/80 dark:border-blue-400/15 text-xs">
              <div className="rounded-xl p-4 bg-slate-50/75 dark:bg-slate-900/45 border border-slate-200/80 dark:border-blue-400/20 space-y-3">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    MVP 三件事（首版边界）
                  </h4>
                  <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-200">
                    {ZHIDA_BOUNDARY_SUMMARY.mvpThreeThings.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15 space-y-1.5">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Ban className="w-3.5 h-3.5 text-rose-500" />
                    明确非目标
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {ZHIDA_BOUNDARY_SUMMARY.nonGoals.map((ng) => (
                      <span
                        key={ng}
                        className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-200 border border-rose-200/70 dark:border-rose-400/25 text-[11px]"
                      >
                        不做：{ng}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl p-4 bg-slate-50/75 dark:bg-slate-900/45 border border-slate-200/80 dark:border-blue-400/20 space-y-3">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">关键架构决策</h4>
                  <ul className="space-y-1 text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/85 list-disc pl-4">
                    {ZHIDA_BOUNDARY_SUMMARY.archDecisions.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">示例 API 契约（蓝图）</h4>
                  <div className="space-y-1 font-mono text-[11px]">
                    {ZHIDA_BOUNDARY_SUMMARY.sampleApis.map((api) => (
                      <div key={api.path} className="text-slate-700 dark:text-slate-200">
                        <span className="font-bold text-sky-600 dark:text-sky-300 mr-1.5">
                          {api.method}
                        </span>
                        <span>{api.path}</span>
                        <span className="font-sans text-[10px] text-slate-500 dark:text-blue-200/70 block">
                          {api.desc}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl p-4 bg-slate-50/75 dark:bg-slate-900/45 border border-slate-200/80 dark:border-blue-400/20 space-y-3">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">关键验收标准</h4>
                  <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-200">
                    {ZHIDA_BOUNDARY_SUMMARY.acceptanceCriteria.map((ac) => (
                      <li key={ac} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{ac}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15 space-y-1.5">
                  <h4 className="font-bold text-slate-900 dark:text-white">
                    五条业务流知识覆盖强弱
                  </h4>
                  {ZHIDA_BOUNDARY_SUMMARY.flowCoverageStrength.map((item) => (
                    <div key={item.flow} className="space-y-0.5">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-slate-700 dark:text-slate-200">{item.flow}</span>
                        <span
                          className={`font-semibold ${
                            item.level === '最强'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : item.level === '较强'
                              ? 'text-sky-700 dark:text-sky-300'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {item.level}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          style={{ width: `${item.pct}%` }}
                          className={`h-full rounded-full ${
                            item.level === '最强'
                              ? 'bg-emerald-500'
                              : item.level === '较强'
                              ? 'bg-sky-500'
                              : 'bg-amber-500'
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
          )}
        </>
      )}
    </div>
  );
}
