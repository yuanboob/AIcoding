import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Database,
  FlaskConical,
  GitBranch,
  Pause,
  Play,
  RotateCcw,
  Server,
} from 'lucide-react';
import type { ImplStatusLabel } from '../data/prototypeKnowledgeBridge';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import type { SelectedNode } from '../types/panorama';
import { computeSequenceArrow } from '../utils/flowGeometry';
import { ImplStatusBadge } from './StatusChip';

export interface UnifiedFlowParticipant {
  id: string;
  label: string;
}

export interface UnifiedFlowStep {
  id?: string;
  no: number;
  title: string;
  from: string;
  to: string;
  protocol: string;
  action: string;
  detail: string;
  errorCase: string;
  knowledgeIds: string[];
}

export interface UnifiedFlowSpec {
  id: string;
  code: string;
  title: string;
  businessGoal: string;
  implStatus: ImplStatusLabel;
  isBlueprint?: boolean;
  participants: UnifiedFlowParticipant[];
  steps: UnifiedFlowStep[];
  apiEndpoints: Array<{ method: string; path: string; desc: string }>;
  dbTables: Array<{ name: string; keyFields: string }>;
  acceptanceCriteria: string[];
}

interface FlowBlueprintPanelProps {
  isDark: boolean;
  accent: 'blue' | 'sky';
  heading: string;
  subtitle: string;
  dbHeading: string;
  flows: UnifiedFlowSpec[];
  activeFlowId: string;
  onSelectFlow: (flowId: string) => void;
  activeStepIdx: number;
  onSelectStep: (idx: number) => void;
  linkedLab?: { label: string; onOpen: () => void };
  onSelectNode: (node: SelectedNode) => void;
}

const knowledgeLabel = (id: string) => REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;

export function FlowBlueprintPanel({
  isDark,
  accent,
  heading,
  subtitle,
  dbHeading,
  flows,
  activeFlowId,
  onSelectFlow,
  activeStepIdx,
  onSelectStep,
  linkedLab,
  onSelectNode,
}: FlowBlueprintPanelProps) {
  const [diagramMode, setDiagramMode] = useState<'sequence' | 'flow'>('sequence');
  const [isPlaying, setIsPlaying] = useState(false);

  const activeFlow = flows.find((f) => f.id === activeFlowId) ?? flows[0];
  const safeStepIdx = Math.min(activeStepIdx, Math.max(0, activeFlow.steps.length - 1));
  const currentStep = activeFlow.steps[safeStepIdx] ?? activeFlow.steps[0];

  // Auto-advance playback stops cleanly when switching flows or unmounting
  useEffect(() => {
    setIsPlaying(false);
  }, [activeFlow.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      onSelectStep((safeStepIdx + 1) % activeFlow.steps.length);
    }, 1700);
    return () => window.clearInterval(timer);
  }, [isPlaying, safeStepIdx, activeFlow.steps.length, onSelectStep]);

  const accentActiveBtn =
    accent === 'sky'
      ? 'bg-sky-600 text-white border-sky-600'
      : 'bg-blue-600 text-white border-blue-600';
  const accentSoftBg =
    accent === 'sky'
      ? 'bg-sky-50/75 dark:bg-sky-500/15 border-sky-200/80 dark:border-sky-400/25'
      : 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-400/25';
  const accentText =
    accent === 'sky' ? 'text-sky-700 dark:text-sky-300' : 'text-blue-700 dark:text-sky-300';
  const accentLaneBg =
    accent === 'sky'
      ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-900 dark:text-sky-200 border-sky-200/70 dark:border-sky-400/25'
      : 'bg-blue-50 dark:bg-blue-500/15 text-blue-900 dark:text-sky-200 border-blue-200/70 dark:border-blue-400/25';
  const accentHoverBorder =
    accent === 'sky' ? 'hover:border-sky-300' : 'hover:border-blue-300';
  const accentSolidBg =
    accent === 'sky' ? 'bg-sky-600 hover:bg-sky-500' : 'bg-blue-600 hover:bg-blue-500';
  const accentLineColor =
    accent === 'sky' ? 'bg-sky-500 dark:bg-sky-400' : 'bg-blue-600 dark:bg-sky-400';

  const participantCount = Math.max(1, activeFlow.participants.length);

  return (
    <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 mt-0.5 ${
              accent === 'sky' ? 'bg-sky-600' : 'bg-blue-600'
            }`}
          >
            <GitBranch className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {heading}
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">{subtitle}</p>
          </div>
        </div>

        <div
          className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900/70 self-start shrink-0"
          role="group"
          aria-label="切换流程图展示方式"
        >
          <button
            type="button"
            onClick={() => setDiagramMode('sequence')}
            aria-pressed={diagramMode === 'sequence'}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              diagramMode === 'sequence'
                ? accentActiveBtn
                : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            泳道时序图
          </button>
          <button
            type="button"
            onClick={() => setDiagramMode('flow')}
            aria-pressed={diagramMode === 'flow'}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              diagramMode === 'flow'
                ? accentActiveBtn
                : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            步骤流程图
          </button>
        </div>
      </div>

      {/* Flow selector tabs */}
      <div className="flex flex-wrap gap-2">
        {flows.map((flow) => {
          const active = flow.id === activeFlow.id;
          return (
            <button
              key={flow.id}
              type="button"
              onClick={() => {
                onSelectFlow(flow.id);
                onSelectStep(0);
              }}
              aria-pressed={active}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-2 ${
                active
                  ? accentActiveBtn
                  : `bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-blue-400/20 text-slate-700 dark:text-blue-100 ${accentHoverBorder}`
              }`}
            >
              <span className="font-mono font-bold">Flow {flow.code}</span>
              <span>{flow.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active flow goal + stepper playback controls */}
      <div className="p-4 rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/45 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Flow {activeFlow.code} · {activeFlow.title}
            </h4>
            <ImplStatusBadge status={activeFlow.implStatus} isDark={isDark} compact />
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200">
              虚构演练蓝图
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-blue-200/80 leading-relaxed">
            {activeFlow.businessGoal}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onSelectStep(
                (safeStepIdx - 1 + activeFlow.steps.length) % activeFlow.steps.length
              );
            }}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-200 hover:bg-white dark:hover:bg-white/10"
            aria-label="上一步"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors ${accentSolidBg}`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>暂停演练</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>自动演练</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onSelectStep((safeStepIdx + 1) % activeFlow.steps.length);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-blue-100 hover:bg-white dark:hover:bg-white/10 tabular-nums"
          >
            <span>
              下一步 ({safeStepIdx + 1}/{activeFlow.steps.length})
            </span>
            <ArrowRight className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onSelectStep(0);
            }}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-200 hover:bg-white dark:hover:bg-white/10"
            aria-label="重置流程步骤"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Diagram surface */}
      {diagramMode === 'sequence' ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-white dark:bg-slate-950/60 p-4">
          <div className="min-w-[680px]">
            {/* Legend */}
            <div className="flex flex-wrap items-center justify-end gap-4 pb-3 text-[11px] text-slate-500 dark:text-blue-200/70">
              <span className="inline-flex items-center gap-1.5">
                <span className={`w-5 h-0.5 ${accentLineColor}`} />
                正向调用请求
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-5 border-t-2 border-dashed border-amber-500 dark:border-amber-400" />
                异步回调 / 返回
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-500" />
                节点内部处理
              </span>
            </div>

            {/* Participant header boxes */}
            <div
              className="grid gap-2 pb-3"
              style={{
                gridTemplateColumns: `repeat(${participantCount}, minmax(0, 1fr))`,
              }}
            >
              {activeFlow.participants.map((p) => (
                <div
                  key={p.id}
                  className={`text-center text-xs font-bold py-2 px-2 rounded-lg border ${accentLaneBg}`}
                >
                  {p.label}
                </div>
              ))}
            </div>

            {/* Swimlane rows with vertical lifelines + real directional arrows */}
            <div className="relative pt-1 pb-2 space-y-2">
              {/* Vertical dashed lifelines behind all rows */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid"
                style={{
                  gridTemplateColumns: `repeat(${participantCount}, minmax(0, 1fr))`,
                }}
              >
                {activeFlow.participants.map((p) => (
                  <div key={p.id} className="flex justify-center">
                    <div className="w-px h-full border-l border-dashed border-slate-200 dark:border-blue-400/20" />
                  </div>
                ))}
              </div>

              {activeFlow.steps.map((step, idx) => {
                const fromIdx = activeFlow.participants.findIndex((p) => p.id === step.from);
                const toIdx = activeFlow.participants.findIndex((p) => p.id === step.to);
                const arrow = computeSequenceArrow(fromIdx, toIdx, participantCount);
                const active = idx === safeStepIdx;
                const isReturn = arrow.direction === 'return';
                const isSelf = arrow.direction === 'self';

                const labelCenterPct = isSelf
                  ? arrow.startPct
                  : arrow.leftPct + arrow.widthPct / 2;

                return (
                  <button
                    key={step.id ?? step.no}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      onSelectStep(idx);
                    }}
                    aria-pressed={active}
                    className={`relative z-10 w-full h-[64px] rounded-xl border transition-all text-left overflow-hidden ${
                      active
                        ? `${accentSoftBg} ring-1 ${
                            accent === 'sky' ? 'ring-sky-400' : 'ring-blue-400'
                          }`
                        : `border-transparent hover:bg-slate-50/90 dark:hover:bg-slate-900/50 ${
                            idx < safeStepIdx ? 'opacity-80' : 'opacity-95'
                          }`
                    }`}
                  >
                    {/* Protocol & step title label positioned cleanly above arrow */}
                    <div
                      className="absolute top-1.5 -translate-x-1/2 flex items-center gap-1.5 whitespace-nowrap px-2 py-0.5 rounded-md bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-blue-400/20 shadow-xs text-[11px]"
                      style={{
                        left: `${Math.min(82, Math.max(18, labelCenterPct))}%`,
                      }}
                    >
                      <span
                        className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded text-white ${
                          isReturn
                            ? 'bg-amber-500'
                            : isSelf
                            ? 'bg-emerald-600'
                            : accent === 'sky'
                            ? 'bg-sky-600'
                            : 'bg-blue-600'
                        }`}
                      >
                        {step.no}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {step.title}
                      </span>
                      <span className={`font-mono text-[10px] ${accentText}`}>
                        {step.protocol}
                      </span>
                    </div>

                    {/* Arrow line or self-loop indicator */}
                    {isSelf ? (
                      <div
                        className="absolute bottom-2.5 -translate-x-1/2 flex items-center gap-1.5"
                        style={{ left: `${arrow.startPct}%` }}
                      >
                        <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-950 shadow-xs" />
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-400/40 text-emerald-800 dark:text-emerald-200 whitespace-nowrap">
                          内部执行 · {step.action}
                        </span>
                      </div>
                    ) : (
                      <>
                        {/* Horizontal shaft */}
                        <div
                          className={`absolute bottom-3.5 h-0 ${
                            isReturn
                              ? 'border-t-2 border-dashed border-amber-500 dark:border-amber-400'
                              : `border-t-2 ${
                                  accent === 'sky'
                                    ? 'border-sky-500 dark:border-sky-400'
                                    : 'border-blue-600 dark:border-sky-400'
                                }`
                          }`}
                          style={{
                            left: `${arrow.leftPct}%`,
                            width: `${arrow.widthPct}%`,
                          }}
                        />
                        {/* Origin dot */}
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-[10px] -translate-x-1/2 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-950 ${
                            isReturn
                              ? 'bg-amber-500'
                              : accent === 'sky'
                              ? 'bg-sky-500'
                              : 'bg-blue-600'
                          }`}
                          style={{ left: `${arrow.startPct}%` }}
                        />
                        {/* Arrowhead at target */}
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-[7px] -translate-x-1/2 w-0 h-0 border-y-[5px] border-y-transparent ${
                            isReturn
                              ? 'border-r-[8px] border-r-amber-500 dark:border-r-amber-400'
                              : accent === 'sky'
                              ? 'border-l-[8px] border-l-sky-500 dark:border-l-sky-400'
                              : 'border-l-[8px] border-l-blue-600 dark:border-l-sky-400'
                          }`}
                          style={{ left: `${arrow.endPct}%` }}
                        />
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            activeFlow.steps.length <= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5'
          } gap-2.5`}
        >
          {activeFlow.steps.map((step, idx) => {
            const active = idx === safeStepIdx;
            const fromName =
              activeFlow.participants.find((p) => p.id === step.from)?.label ?? step.from;
            const toName =
              activeFlow.participants.find((p) => p.id === step.to)?.label ?? step.to;
            return (
              <button
                key={step.id ?? step.no}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  onSelectStep(idx);
                }}
                aria-pressed={active}
                className={`text-left p-3 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                  active
                    ? `${accentSoftBg} ring-1 ${
                        accent === 'sky' ? 'ring-sky-400' : 'ring-blue-400'
                      }`
                    : `bg-slate-50/80 dark:bg-slate-900/50 border-slate-200/80 dark:border-blue-400/20 ${accentHoverBorder}`
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className={`font-mono text-[10px] font-bold ${accentText}`}>
                      STEP 0{step.no}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-blue-200/70 truncate max-w-[110px]">
                      {step.protocol}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                    {step.title}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-blue-200/80 leading-relaxed">
                    {step.action}
                  </p>
                </div>
                <div className="pt-1.5 border-t border-slate-200/70 dark:border-blue-400/15 flex items-center gap-1 text-[10px] text-slate-500 dark:text-blue-200/75">
                  <span className="truncate">{fromName}</span>
                  <ArrowRight className="w-2.5 h-2.5 shrink-0" />
                  <span className="truncate">{toName}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Active step inspection + API / DB / Acceptance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
        <div
          className={`lg:col-span-5 rounded-xl p-4 border space-y-2.5 flex flex-col justify-between ${accentSoftBg}`}
        >
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-slate-900 dark:text-white">
                当前步骤 0{currentStep.no}：{currentStep.title}
              </div>
              <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/70 ${accentText}`}>
                {currentStep.protocol}
              </span>
            </div>
            <p className="text-slate-700 dark:text-blue-100/90 leading-relaxed">
              {currentStep.detail}
            </p>
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-400/25 text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                <strong>异常分支：</strong>
                {currentStep.errorCase}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] text-slate-500 dark:text-blue-200/70">关联知识点：</span>
              {currentStep.knowledgeIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  title={id}
                  onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                  className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-blue-400/30 hover:bg-blue-100 dark:hover:bg-blue-500/25 max-w-[200px] truncate"
                >
                  {knowledgeLabel(id)}
                </button>
              ))}
            </div>
          </div>

          {linkedLab && (
            <div className="pt-2.5 border-t border-slate-200/70 dark:border-blue-400/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="text-[11px] text-slate-600 dark:text-blue-200/80">
                想亲手验证本链路核心原理？
              </span>
              <button
                type="button"
                onClick={linkedLab.onOpen}
                className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors ${accentSolidBg}`}
              >
                <FlaskConical className="w-3 h-3" />
                <span>去沙盒：{linkedLab.label}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-xl p-4 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 space-y-3">
          <div>
            <h5 className="font-bold text-slate-800 dark:text-white mb-1.5 flex items-center gap-1.5">
              <Server className={`w-3.5 h-3.5 ${accentText}`} />
              API 契约（蓝图）
            </h5>
            <div className="space-y-1.5 font-mono text-[11px]">
              {activeFlow.apiEndpoints.map((ep) => (
                <div key={`${ep.method}-${ep.path}`} className="text-slate-700 dark:text-slate-200">
                  <span className={`font-bold mr-1.5 ${accentText}`}>{ep.method}</span>
                  <span>{ep.path}</span>
                  <span className="font-sans text-[10px] text-slate-500 dark:text-blue-200/70 block">
                    {ep.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15">
            <h5 className="font-bold text-slate-800 dark:text-white mb-1.5 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              {dbHeading}
            </h5>
            <div className="space-y-1 text-[11px]">
              {activeFlow.dbTables.map((t) => (
                <div key={t.name} className="text-slate-700 dark:text-slate-200">
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-300">
                    {t.name}
                  </span>
                  <span className="text-slate-500 dark:text-blue-200/70 ml-1.5">
                    ({t.keyFields})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 rounded-xl p-4 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 space-y-2">
          <h5 className="font-bold text-slate-800 dark:text-white mb-1">验收标准</h5>
          <ul className="space-y-1.5">
            {activeFlow.acceptanceCriteria.map((ac) => (
              <li
                key={ac}
                className="flex items-start gap-1.5 text-[11px] text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{ac}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
