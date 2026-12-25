import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Compass, RotateCcw, Scale, ShieldAlert } from 'lucide-react';
import { CROSS_BORDER_TAX_CHECKLIST } from '../data/absorbedGuidesData';
import { VOLATILE_LAYER_NOTICE } from '../data/masterSpecData';
import {
  BIZ_MODES,
  BIZ_QUESTIONS,
  PAY_COMPARE,
  PLAN90,
} from '../data/repoBizDetailData';
import { scoreBusinessModeDiagnosis } from '../utils/repoAssets';

export function BusinessDiagnosisPanel() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activePhaseId, setActivePhaseId] = useState<string>(PLAN90[0].id);

  const answeredCount = Object.keys(answers).length;
  const diagnosis = useMemo(() => scoreBusinessModeDiagnosis(answers), [answers]);
  const activePhase = useMemo(
    () => PLAN90.find((p) => p.id === activePhaseId) ?? PLAN90[0],
    [activePhaseId]
  );

  const payHeaders = PAY_COMPARE[0] ?? [];
  const payRows = PAY_COMPARE.slice(1);

  return (
    <div className="space-y-4">
      {/* Interactive 6-Mode Business Diagnosis */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                六模式交互诊断（{BIZ_QUESTIONS.length} 题匹配 {BIZ_MODES.length} 大商业模式）
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/75 tabular-nums">
                纯前端规则打分推荐 · 当前已作答 {answeredCount}/{BIZ_QUESTIONS.length} 题（不预设结果）
              </p>
            </div>
          </div>

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-200 hover:bg-slate-50 dark:hover:bg-white/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重测诊断
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-3">
            {BIZ_QUESTIONS.map((q, qIdx) => (
              <div
                key={q.id}
                className="rounded-xl p-3.5 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 space-y-2"
              >
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {qIdx + 1}. {q.question}
                </div>
                <div className="space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: optIdx,
                          }))
                        }
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] leading-snug transition-colors ${
                          selected
                            ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                            : 'bg-white dark:bg-slate-950/60 border-slate-200 dark:border-blue-400/20 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-xl p-4 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 space-y-3">
            {!diagnosis ? (
              <div className="py-12 text-center space-y-2 text-xs text-slate-500 dark:text-blue-200/75">
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  在左侧选择至少 1 题开始诊断
                </p>
                <p>系统将按权重实时排序 6 大出海模式并给出优先建设系统与风险提示。</p>
              </div>
            ) : (
              <>
                <div className="pb-2.5 border-b border-slate-200/80 dark:border-blue-400/15">
                  <div className="text-[10px] font-mono font-bold text-blue-600 dark:text-sky-300">
                    当前匹配主线（得分 {diagnosis.score} · 已答 {answeredCount}/{BIZ_QUESTIONS.length} 题）
                  </div>
                  <h4 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {diagnosis.mode.name}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-blue-200/85 mt-0.5">
                    {diagnosis.mode.tagline}
                  </p>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="font-bold text-slate-900 dark:text-white">优先启动三系统：</div>
                  <div className="flex flex-wrap gap-1.5">
                    {diagnosis.mode.firstSystems.map((sys) => (
                      <span
                        key={sys}
                        className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 font-semibold"
                      >
                        {sys}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="font-bold text-slate-900 dark:text-white">核心聚焦：</div>
                  <ul className="space-y-1 text-slate-600 dark:text-blue-100/85">
                    {diagnosis.mode.focus.map((f) => (
                      <li key={f} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="font-bold text-amber-800 dark:text-amber-200">高频风险：</div>
                  <ul className="space-y-1 text-amber-900/90 dark:text-amber-100/85">
                    {diagnosis.mode.risks.map((r) => (
                      <li key={r}>· {r}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-2.5 rounded-lg bg-blue-50/90 dark:bg-blue-500/15 border border-blue-200/70 dark:border-blue-400/25 text-[11px] text-blue-900 dark:text-sky-100">
                  <strong>切入建议：</strong>
                  {diagnosis.mode.planEntry}
                </div>

                <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15 space-y-1">
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-blue-200/70">
                    全部模式匹配分：
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                    {diagnosis.ranking.map((item) => (
                      <div
                        key={item.mode.key}
                        className="flex items-center justify-between px-2 py-1 rounded bg-white dark:bg-slate-950/60 border border-slate-200/70 dark:border-blue-400/15"
                      >
                        <span className="truncate text-slate-700 dark:text-slate-200">
                          {item.mode.name}
                        </span>
                        <span className="font-mono font-bold text-blue-600 dark:text-sky-300 tabular-nums ml-1">
                          {item.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Global Payment Comparison Table */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                全球收款方式对比表（网关 vs MoR vs 多币种账户）
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                易变层复核日期：{VOLATILE_LAYER_NOTICE.lastReviewed}（资格、费率与税务请以官方最新说明为准）
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200">
            <ShieldAlert className="w-3 h-3" />
            易变层 · 须官方核对
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-blue-400/20">
          <table className="w-full text-left text-xs border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900/80 text-slate-900 dark:text-white">
                {payHeaders.map((h) => (
                  <th
                    key={h}
                    className="px-3.5 py-2.5 font-bold border-b border-slate-200 dark:border-blue-400/20"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payRows.map((row) => (
                <tr
                  key={row[0]}
                  className="bg-white dark:bg-slate-950/40 even:bg-slate-50/70 dark:even:bg-slate-900/40 text-slate-700 dark:text-slate-200"
                >
                  {row.map((cell, ci) => (
                    <td
                      key={`${row[0]}-${ci}`}
                      className={`px-3.5 py-2.5 border-b border-slate-100 dark:border-blue-400/10 align-top leading-relaxed ${
                        ci === 0 ? 'font-bold text-slate-900 dark:text-white whitespace-nowrap' : ''
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pt-3 border-t border-slate-200/80 dark:border-blue-400/15 space-y-2.5">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              跨境税务边界与多币种对账清单（MoR 代缴 vs 自建主体）
            </h4>
            <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
              具体地区税率与申报周期属易变层，请以收款平台最新规则及持牌会计师核对结果为准
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-blue-400/20">
            <table className="w-full text-left text-xs border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/75 text-slate-900 dark:text-white">
                  <th className="px-3.5 py-2 font-bold border-b border-slate-200 dark:border-blue-400/20 whitespace-nowrap">核对项</th>
                  <th className="px-3.5 py-2 font-bold border-b border-slate-200 dark:border-blue-400/20">MoR 托管代缴模式</th>
                  <th className="px-3.5 py-2 font-bold border-b border-slate-200 dark:border-blue-400/20">自建收款主体模式</th>
                  <th className="px-3.5 py-2 font-bold border-b border-slate-200 dark:border-blue-400/20">月度对账口径</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-blue-400/10">
                {CROSS_BORDER_TAX_CHECKLIST.map((row) => (
                  <tr key={row.id} className="bg-white dark:bg-slate-950/35 text-slate-700 dark:text-slate-200">
                    <td className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap align-top">
                      {row.topic}
                    </td>
                    <td className="px-3.5 py-2.5 align-top leading-relaxed">{row.morMode}</td>
                    <td className="px-3.5 py-2.5 align-top leading-relaxed">{row.directMode}</td>
                    <td className="px-3.5 py-2.5 align-top leading-relaxed text-emerald-800 dark:text-emerald-200">
                      {row.reconciliationRule}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4-Phase 90-Day Action Plan */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                90 天四阶段行动清单（PLAN90 完整版）
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                涵盖基础设施、产品交易、获客与自动化优化四阶段任务、交付物与验收闸门
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="90天阶段切换">
            {PLAN90.map((phase) => {
              const active = phase.id === activePhase.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActivePhaseId(phase.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:bg-slate-200 dark:hover:bg-blue-900/40'
                  }`}
                >
                  {phase.days}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl p-4 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 space-y-3">
          <div>
            <div className="font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
              {activePhase.days}
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {activePhase.name}
            </h4>
            <p className="text-xs text-slate-600 dark:text-blue-200/85 mt-0.5">
              {activePhase.goal}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg p-3 bg-white dark:bg-slate-950/60 border border-slate-200/70 dark:border-blue-400/15 space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-white">核心任务清单</div>
              <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                {activePhase.tasks.map((t) => (
                  <li key={t} className="flex items-start gap-1.5">
                    <span className="text-blue-600 dark:text-sky-400 font-bold">·</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg p-3 bg-white dark:bg-slate-950/60 border border-slate-200/70 dark:border-blue-400/15 space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-white">可验证交付物</div>
              <ul className="space-y-1.5 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                {activePhase.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg p-3 bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-400/25 space-y-1.5">
              <div className="font-bold text-amber-900 dark:text-amber-200">阶段验收闸门</div>
              <ul className="space-y-1.5 text-[11px] text-amber-900/90 dark:text-amber-100 leading-relaxed">
                {activePhase.gate.map((g) => (
                  <li key={g} className="flex items-start gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
