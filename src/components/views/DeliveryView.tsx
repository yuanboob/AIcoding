import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Check,
  CheckCircle2,
  Clock,
  GitPullRequest,
  Layers,
  Play,
  RefreshCw,
  Server,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { SCALING_LADDER_GROUPS } from '../../data/absorbedGuidesData';
import {
  DEPLOYMENT_COMPARISON_ROWS,
  DEV_WORKFLOW_STEPS,
  OPS_SYSTEM_ITEMS,
  QA_MATRIX_ROWS,
} from '../../data/deliveryOpsData';
import { DELIVERY_STAGES, ENGINEERING_GUARDS } from '../../data/panoramaData';
import { ASSET_LOCKED_STATS } from '../../data/masterSpecData';
import { REAL_KNOWLEDGE_BY_ID, REAL_KNOWLEDGE_ITEMS } from '../../data/realKnowledgeIndex';
import { TERMINAL_COMMAND_ENTRIES } from '../../data/terminalCommandsData';
import type { DeliveryNavTarget, SelectedNode } from '../../types/panorama';
import { ImplStatusBadge } from '../StatusChip';
import { TerminalCommandsPanel } from '../TerminalCommandsPanel';

type DeliveryTab = 'pipeline' | 'quality' | 'terminal' | 'tools';

interface DeliveryViewProps {
  isDark: boolean;
  runningPipelineIndex: number;
  onRunPipeline: () => void;
  onSelectNode: (node: SelectedNode) => void;
  toolReviewDates: Record<string, string>;
  onMarkToolReviewed: (toolId: string, title: string) => void;
  navTarget?: DeliveryNavTarget;
  onNotify?: (msg: string) => void;
}

export function DeliveryView({
  isDark,
  runningPipelineIndex,
  onRunPipeline,
  onSelectNode,
  toolReviewDates,
  onMarkToolReviewed,
  navTarget,
  onNotify,
}: DeliveryViewProps) {
  const [activeTab, setActiveTab] = useState<DeliveryTab>('pipeline');
  const [terminalInitialQuery, setTerminalInitialQuery] = useState<string | undefined>(undefined);
  const [terminalInitialOs, setTerminalInitialOs] = useState<
    'compare' | 'macos' | 'linux' | 'powershell' | 'cmd' | undefined
  >(undefined);
  const [toolFilter, setToolFilter] = useState<'pending' | 'reviewed' | 'all'>('pending');
  const [showAllTools, setShowAllTools] = useState(false);
  const [selectedGovStepNo, setSelectedGovStepNo] = useState<number>(1);

  useEffect(() => {
    if (!navTarget) return;
    if (navTarget.tab) setActiveTab(navTarget.tab);
    if (navTarget.terminalQuery !== undefined) {
      setTerminalInitialQuery(navTarget.terminalQuery);
    }
    if (navTarget.terminalOs !== undefined) {
      setTerminalInitialOs(navTarget.terminalOs);
    }
  }, [navTarget?.nonce]);

  const selectedGovStep = useMemo(
    () => DEV_WORKFLOW_STEPS.find((s) => s.no === selectedGovStepNo) ?? DEV_WORKFLOW_STEPS[0],
    [selectedGovStepNo]
  );

  const allTools = useMemo(
    () => REAL_KNOWLEDGE_ITEMS.filter((i) => i.kind === 'tool'),
    []
  );
  const reviewedCount = useMemo(
    () => allTools.filter((t) => Boolean(toolReviewDates[t.id])).length,
    [allTools, toolReviewDates]
  );
  const filteredTools = useMemo(() => {
    return allTools.filter((t) => {
      const done = Boolean(toolReviewDates[t.id]);
      if (toolFilter === 'pending') return !done;
      if (toolFilter === 'reviewed') return done;
      return true;
    });
  }, [allTools, toolReviewDates, toolFilter]);
  const visibleTools = showAllTools ? filteredTools : filteredTools.slice(0, 12);
  return (
    <div className="space-y-4">
      {/* Compact Header & 4-Tab Switcher */}
      <header className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            开发交付与持续运营
          </h2>
          <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5 tabular-nums">
            6 阶发布流水线 · 治理六环节 · {TERMINAL_COMMAND_ENTRIES.length} 组跨系统命令 · {allTools.length} 条工具复核
          </p>
        </div>
        <div
          role="tablist"
          aria-label="开发交付视图切换"
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/75 w-full sm:w-fit"
        >
          {(
            [
              ['pipeline', 'CI/CD 与治理'],
              ['quality', 'QA 与运维部署'],
              ['terminal', '终端命令速查'],
              ['tools', `工具复核（${allTools.length - reviewedCount} 待核）`],
            ] as const
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`px-3 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  active
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      {activeTab === 'pipeline' && (
        <>
      {/* CI/CD runner + 5 guards */}
      <div className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              自动化 CI/CD 演练台
            </h3>
            <p className="text-xs sm:text-sm mt-1 text-slate-500 dark:text-blue-200/80">
              模拟代码提交后的自动化测试、容器构建、零停机发布与监控告警全流程（卡片底部为示意伪命令，真实命令与门禁见「QA 与运维部署」和「终端命令速查」）
            </p>
          </div>
          <button
            type="button"
            onClick={onRunPipeline}
            disabled={runningPipelineIndex >= 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm whitespace-nowrap transition-colors disabled:opacity-65"
          >
            {runningPipelineIndex >= 0 ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {runningPipelineIndex >= 0 ? '流水线执行中...' : '模拟生产发布流水线'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DELIVERY_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isRunning = runningPipelineIndex === idx;
            const isDone = runningPipelineIndex > idx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectNode({ kind: 'delivery', payload: stage })}
                className={`text-left rounded-xl border p-4 flex flex-col justify-between transition-all ${
                  isRunning
                    ? 'ring-2 ring-blue-500 border-blue-400 bg-blue-50 dark:bg-blue-500/15'
                    : isDone
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-400/40'
                    : 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200/80 dark:border-blue-400/20 hover:border-blue-300'
                }`}
              >
                <div className="w-full">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                        isDone
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : isDark
                          ? stage.darkColor
                          : stage.lightColor
                      }`}
                    >
                      {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-white truncate tabular-nums">
                        0{idx + 1}. {stage.title}
                        {stage.subtitle}
                      </div>
                      <div
                        className={`text-[11px] font-semibold ${
                          isDone
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isRunning
                            ? 'text-blue-600 dark:text-sky-300'
                            : 'text-slate-500 dark:text-blue-200/65'
                        }`}
                      >
                        {isRunning ? '正在执行...' : isDone ? '已通过验证' : '点击查看详情'}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed mb-3 text-slate-600 dark:text-blue-200/80">
                    {stage.detail}
                  </p>
                </div>
                <div
                  title="流程示意命令（非本项目可直接运行的真实 CLI）"
                  className="w-full rounded-lg bg-slate-950 text-sky-300 font-mono text-[10px] px-2.5 py-2 flex items-center gap-1.5 overflow-x-auto"
                >
                  <Terminal className="w-3 h-3 shrink-0 text-emerald-400" />
                  <span className="text-[9px] text-slate-400 shrink-0">
                    示意
                  </span>
                  <span className="whitespace-nowrap">{stage.cmd}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-teal-200 dark:border-teal-400/25 bg-teal-50/50 dark:bg-slate-900/60 p-4">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              五大工程保障标准（全生命周期贯穿）
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {ENGINEERING_GUARDS.map((g) => (
              <div
                key={g.name}
                className="rounded-lg p-3 border border-teal-100 dark:border-slate-700/80 bg-white dark:bg-slate-950/60"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{g.name}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/80">
                  {g.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Unified micro methodology: Governance Six Links */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <GitPullRequest className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                治理六环节 · AI 辅助研发标准闭环
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                单次迭代防失控微观方法论：澄清 → Spec → 计划 → 小步实现 → 独立审查 → 门禁交付与观察
              </p>
            </div>
          </div>
          <span className="text-xs text-slate-500 dark:text-blue-200/70 tabular-nums">
            点击任一环节查看输入、门禁与回退规则
          </span>
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
          role="tablist"
          aria-label="治理六环节切换"
        >
          {DEV_WORKFLOW_STEPS.map((step) => {
            const isSelected = selectedGovStep.no === step.no;
            const hasRollback = Boolean(step.rollbackTo?.length);
            return (
              <button
                key={step.no}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedGovStepNo(step.no)}
                className={`text-left rounded-xl p-3 transition-colors duration-150 flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50/85 dark:bg-slate-900/55 text-slate-900 dark:text-white hover:bg-blue-50 dark:hover:bg-blue-900/35'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`font-mono text-[11px] font-bold tabular-nums ${
                      isSelected ? 'text-blue-100' : 'text-blue-600 dark:text-sky-300'
                    }`}
                  >
                    0{step.no}
                  </span>
                  {hasRollback && (
                    <span
                      className={`text-[10px] font-medium ${
                        isSelected ? 'text-blue-100' : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      可回退
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-sm font-bold leading-snug">{step.title}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      isSelected ? 'text-blue-100/90' : 'text-slate-500 dark:text-blue-200/70'
                    }`}
                  >
                    {step.englishLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-3xl">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <span className="font-mono font-bold text-blue-700 dark:text-sky-300 tabular-nums">
                  0{selectedGovStep.no}. {selectedGovStep.title}
                </span>
                <span className="text-slate-300 dark:text-blue-400/30" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-500 dark:text-blue-200/75">
                  {selectedGovStep.englishLabel}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-blue-100">
                {selectedGovStep.desc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 shrink-0 max-w-full">
              <span className="text-[11px] text-slate-500 dark:text-blue-200/70">关联知识：</span>
              {selectedGovStep.knowledgeIds.map((id) => {
                const label = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 text-xs leading-relaxed">
            <div>
              <div className="font-semibold text-slate-500 dark:text-blue-200/70 mb-1">输入</div>
              <p className="text-slate-700 dark:text-blue-100/90">{selectedGovStep.input}</p>
            </div>
            <div>
              <div className="font-semibold text-slate-500 dark:text-blue-200/70 mb-1">
                必须产物
              </div>
              <p className="text-slate-700 dark:text-blue-100/90">{selectedGovStep.output}</p>
            </div>
            <div>
              <div className="font-semibold text-slate-500 dark:text-blue-200/70 mb-1">
                放行门禁
              </div>
              <p className="text-slate-700 dark:text-blue-100/90">{selectedGovStep.gate}</p>
            </div>
            <div>
              <div className="font-semibold text-slate-500 dark:text-blue-200/70 mb-1">
                常见反模式
              </div>
              <p className="text-slate-700 dark:text-blue-100/90">{selectedGovStep.antiPattern}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-blue-400/10 text-xs">
            {selectedGovStep.rollbackTo && selectedGovStep.rollbackTo.length > 0 ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-slate-500 dark:text-blue-200/70">未通过回退：</span>
                {selectedGovStep.rollbackTo.map((rb) => (
                  <button
                    key={rb.stepNo}
                    type="button"
                    onClick={() => setSelectedGovStepNo(rb.stepNo)}
                    className="font-semibold text-amber-700 dark:text-amber-300 hover:underline whitespace-nowrap shrink-0 tabular-nums"
                  >
                    ← 回退 0{rb.stepNo} {DEV_WORKFLOW_STEPS.find((s) => s.no === rb.stepNo)?.title}（
                    {rb.reason}）
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-slate-500 dark:text-blue-200/70">
                起点环节：若需求价值本身不成立，直接终止本轮避免浪费实现成本。
              </span>
            )}

            <div className="flex items-center gap-2 shrink-0">
              {selectedGovStep.no > 1 && (
                <button
                  type="button"
                  onClick={() => setSelectedGovStepNo(selectedGovStep.no - 1)}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 dark:text-blue-100 hover:bg-slate-100 dark:hover:bg-blue-900/40 whitespace-nowrap shrink-0"
                >
                  ← 上一环
                </button>
              )}
              {selectedGovStep.no < DEV_WORKFLOW_STEPS.length ? (
                <button
                  type="button"
                  onClick={() => setSelectedGovStepNo(selectedGovStep.no + 1)}
                  className="px-2.5 py-1 rounded-md text-xs font-semibold text-blue-700 dark:text-sky-300 hover:bg-blue-50 dark:hover:bg-blue-900/40 whitespace-nowrap shrink-0"
                >
                  下一环 →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedGovStepNo(1)}
                  className="px-2.5 py-1 rounded-md text-xs font-semibold text-blue-700 dark:text-sky-300 hover:bg-blue-50 dark:hover:bg-blue-900/40 whitespace-nowrap shrink-0"
                >
                  回到 01 开启下一轮 ↺
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
        </>
      )}

      {activeTab === 'quality' && (
        <>
      {/* Organic addition 2: QA Quality Matrix */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              QA 测试与质量门禁矩阵
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/75">
              区分当前已落地门禁与蓝图待补项，点击名称可直达对应知识条目
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-blue-50/90 dark:bg-slate-900/80 text-slate-700 dark:text-blue-200">
                <th className="p-3 text-left font-bold rounded-tl-xl">质量维度</th>
                <th className="p-3 text-left font-bold">验证对象</th>
                <th className="p-3 text-left font-bold">工具 / 方法</th>
                <th className="p-3 text-left font-bold">放行标准</th>
                <th className="p-3 text-left font-bold">状态</th>
                <th className="p-3 text-left font-bold rounded-tr-xl">关联知识</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-blue-400/15">
              {QA_MATRIX_ROWS.map((row) => (
                <tr key={row.id} className="hover:bg-blue-50/40 dark:hover:bg-blue-900/20">
                  <td className="p-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {row.dimension}
                  </td>
                  <td className="p-3 text-slate-600 dark:text-blue-200/85">{row.target}</td>
                  <td className="p-3 font-mono text-[11px] text-slate-700 dark:text-sky-200">
                    {row.toolOrMethod}
                  </td>
                  <td className="p-3 text-slate-600 dark:text-blue-200/85">{row.passRule}</td>
                  <td className="p-3">
                    <ImplStatusBadge status={row.implStatus} isDark={isDark} compact />
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-x-2 gap-y-1 max-w-[220px]">
                      {row.knowledgeIds.map((id) => {
                        const label = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
                        return (
                          <button
                            key={id}
                            type="button"
                            title={id}
                            onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                            className="text-[11px] font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Organic addition 3: Ops System + Deployment Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-6 rounded-2xl p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                运维体系（监控 · 灾备 · 安全 · 成本 · Runbook）
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                面向一人公司的轻量生产保障标准
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {OPS_SYSTEM_ITEMS.map((item) => (
              <div
                key={item.id}
                className="rounded-xl p-3 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {item.title}
                    <span className="ml-2 font-normal text-[11px] text-slate-500 dark:text-blue-200/70">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-semibold text-teal-700 dark:text-teal-300">
                      {item.metricOrRto}
                    </span>
                    <ImplStatusBadge status={item.implStatus} isDark={isDark} compact />
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/80">
                  {item.desc}
                </p>
                <div className="flex flex-wrap gap-x-2.5 gap-y-1 pt-0.5">
                  {item.knowledgeIds.map((id) => {
                    const label = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
                    return (
                      <button
                        key={id}
                        type="button"
                        title={id}
                        onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                        className="text-[11px] font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-2xl p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
              <Server className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                部署架构对比：BaaS 托管 vs 独立云服务器
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                首版优先低心智托管验证商业模式，增长后按需迁出至 Docker
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[460px]">
              <thead>
                <tr className="bg-blue-50/90 dark:bg-slate-900/80 text-slate-700 dark:text-blue-200">
                  <th className="p-2.5 text-left font-bold rounded-tl-lg">维度</th>
                  <th className="p-2.5 text-left font-bold">BaaS / 托管平台</th>
                  <th className="p-2.5 text-left font-bold rounded-tr-lg">独立云主机（Docker）</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-blue-400/15">
                {DEPLOYMENT_COMPARISON_ROWS.map((row) => (
                  <tr key={row.dimension}>
                    <td className="p-2.5 font-bold text-slate-900 dark:text-white whitespace-nowrap align-top">
                      {row.dimension}
                    </td>
                    <td
                      className={`p-2.5 align-top leading-relaxed ${
                        row.recommend === 'baas'
                          ? 'bg-emerald-50/60 dark:bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                          : 'text-slate-600 dark:text-blue-200/85'
                      }`}
                    >
                      {row.baas}
                    </td>
                    <td
                      className={`p-2.5 align-top leading-relaxed ${
                        row.recommend === 'self'
                          ? 'bg-blue-50/60 dark:bg-blue-500/10 text-blue-950 dark:text-sky-100'
                          : 'text-slate-600 dark:text-blue-200/85'
                      }`}
                    >
                      {row.selfHosted}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Scaling & Evolution Ladders (absorbed GAP-02 K8s, GAP-04 Kafka/CDC, GAP-05 Native App) */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              架构、队列与多端演进阶梯（何时暂不引入 / 何时升级）
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/75">
              把 K8s/VPC、Kafka/CDC 与原生 App 上架从“遥远缺口”变成清晰的量级触发阈值
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {SCALING_LADDER_GROUPS.map((group) => (
            <div
              key={group.id}
              className="rounded-xl p-4 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {group.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-blue-200/75 mt-0.5 leading-relaxed">
                    {group.subtitle}
                  </p>
                </div>

                <div className="space-y-2">
                  {group.tiers.map((tier) => (
                    <div
                      key={tier.stage}
                      className={`rounded-lg p-2.5 border text-xs space-y-1 ${
                        tier.recommended
                          ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-400/30'
                          : 'bg-white dark:bg-slate-950/55 border-slate-200/75 dark:border-blue-400/15'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {tier.stage}
                          {tier.recommended && (
                            <span className="ml-1.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                              · 首版推荐
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-[10px] text-blue-700 dark:text-sky-300">
                          {tier.tech}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-blue-100/85 leading-relaxed">
                        <strong>适用：</strong>
                        {tier.whenToUse}
                      </p>
                      <p className="text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                        <strong>升级条件：</strong>
                        {tier.triggerToUpgrade}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-rose-700 dark:text-rose-300 leading-relaxed">
                  <strong>避免过早优化：</strong>
                  {group.antiPattern}
                </p>
              </div>

              <div className="flex flex-wrap gap-x-2.5 gap-y-1 pt-2 border-t border-slate-200/70 dark:border-blue-400/15">
                {group.knowledgeIds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    title={id}
                    onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                    className="text-[11px] font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                  >
                    {REAL_KNOWLEDGE_BY_ID[id]?.title ?? id}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
        </>
      )}

      {activeTab === 'terminal' && (
        <TerminalCommandsPanel
          onSelectNode={onSelectNode}
          onNotify={onNotify}
          initialQuery={terminalInitialQuery}
          initialOs={terminalInitialOs}
          initialNonce={navTarget?.nonce}
        />
      )}

      {activeTab === 'tools' && (
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                易变层工具时效复核队列（{allTools.length} 条 · 月度核对）
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/75 tabular-nums">
                基线核对 {ASSET_LOCKED_STATS.reviewDate} · 下次建议 {ASSET_LOCKED_STATS.nextReviewDate} · 当前已复核 {reviewedCount} / {allTools.length}（本地持久化）
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="工具复核状态筛选">
            {(
              [
                ['pending', `待复核 (${allTools.length - reviewedCount})`],
                ['reviewed', `已复核 (${reviewedCount})`],
                ['all', `全部 (${allTools.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setToolFilter(id);
                  setShowAllTools(false);
                }}
                aria-pressed={toolFilter === id}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  toolFilter === id
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {visibleTools.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500 dark:text-blue-200/75 rounded-xl border border-dashed border-slate-300 dark:border-blue-400/25">
            {toolFilter === 'reviewed'
              ? '尚未标记任何工具已复核（初始为空，不预填）。'
              : '全部工具均已复核！'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {visibleTools.map((tool) => {
              const reviewedDate = toolReviewDates[tool.id];
              return (
                <div
                  key={tool.id}
                  className="p-3.5 rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 flex flex-col justify-between gap-2.5 text-xs"
                >
                  <button
                    type="button"
                    title={`查看 ${tool.title}（${tool.id}）`}
                    onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id: tool.id } })}
                    className="min-w-0 text-left group space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-medium text-blue-700 dark:text-sky-300">
                        {tool.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 shrink-0">
                        详情 →
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-sky-300">
                      {tool.title}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/80 line-clamp-2">
                      {tool.summary}
                    </p>
                  </button>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/60 dark:border-blue-400/15">
                    <span className="text-[10px] font-mono text-slate-500 dark:text-blue-200/65">
                      {reviewedDate ? (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          已复核于 {reviewedDate}
                        </span>
                      ) : (
                        `基线 ${ASSET_LOCKED_STATS.reviewDate}`
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => onMarkToolReviewed(tool.id, tool.title)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold shrink-0 transition-colors ${
                        reviewedDate
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-blue-100 hover:border-amber-400'
                      }`}
                    >
                      {reviewedDate ? '再次确认' : '标记已复核'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filteredTools.length > 12 && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowAllTools((prev) => !prev)}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-sky-200 hover:bg-slate-50 dark:hover:bg-white/10"
            >
              {showAllTools ? '收起工具列表' : `展开全部 ${filteredTools.length} 条工具`}
            </button>
          </div>
        )}
      </section>
      )}
    </div>
  );
}
