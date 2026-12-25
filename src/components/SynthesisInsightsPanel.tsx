import { ArrowLeftRight } from 'lucide-react';
import { SHORT_DOMAIN_LABELS } from '../data/knowledgeTaxonomy';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import {
  CORE_CONTRASTS,
  GAP_REFINED_NODES,
} from '../data/repoSynthesisData';
import type { SelectedNode } from '../types/panorama';

interface SynthesisInsightsPanelProps {
  onSelectNode: (node: SelectedNode) => void;
}

const DOMAIN_SHORT = SHORT_DOMAIN_LABELS;

export function SynthesisInsightsPanel({ onSelectNode }: SynthesisInsightsPanelProps) {
  return (
    <div className="space-y-6">
      {/* 1. Four core cognitive contrasts (editorial two-column comparison, zero internal dev ledger clutter) */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-5">
        <div className="border-b border-slate-200/75 dark:border-blue-400/15 pb-3">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            四大核心认知对照
          </h3>
          <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
            先厘清“易混淆的两件事”，比多背十个技术名词更能避免方向性走弯路
          </p>
        </div>

        <div className="divide-y divide-slate-200/75 dark:divide-blue-400/15">
          {CORE_CONTRASTS.map((c, idx) => (
            <div key={c.id} className="py-5 first:pt-1 last:pb-1 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tabular-nums">
                  0{idx + 1}. {c.title}
                </h4>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  {c.relatedIds.map((id) => {
                    const label = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
                    return (
                      <button
                        key={id}
                        type="button"
                        title={id}
                        onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                        className="font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                      >
                        {label} →
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-5 items-stretch text-xs sm:text-[13px]">
                <div className="rounded-xl p-3.5 bg-slate-50/85 dark:bg-slate-900/55 border border-slate-200/70 dark:border-blue-400/15 space-y-1">
                  <div className="font-bold text-slate-900 dark:text-sky-200">
                    {c.leftTitle}
                  </div>
                  <p className="leading-relaxed text-slate-600 dark:text-blue-100/85">
                    {c.leftDesc}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="hidden md:flex items-center justify-center text-slate-300 dark:text-blue-400/45"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </div>

                <div className="rounded-xl p-3.5 bg-slate-50/85 dark:bg-slate-900/55 border border-slate-200/70 dark:border-blue-400/15 space-y-1">
                  <div className="font-bold text-emerald-700 dark:text-emerald-300">
                    {c.rightTitle}
                  </div>
                  <p className="leading-relaxed text-slate-600 dark:text-blue-100/85">
                    {c.rightDesc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. 7 Key Engineering Principles */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200/75 dark:border-blue-400/15 pb-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              七项关键工程原则与验收依据
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
              实战里最容易忽视却最决定系统稳不稳定、能不能上线的核心原理
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-blue-200/70 tabular-nums">
            共 {GAP_REFINED_NODES.length} 项
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          {GAP_REFINED_NODES.map((node, idx) => (
            <article
              key={node.key}
              className="py-4 border-b border-slate-200/75 dark:border-blue-400/15 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-blue-200/75 tabular-nums">
                  <span className="font-mono font-semibold text-blue-700 dark:text-sky-300">
                    0{idx + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    0{node.domainNo} {DOMAIN_SHORT[node.domainNo] ?? ''}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{node.form}</span>
                  <span aria-hidden="true">·</span>
                  <span>{node.ability}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {node.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-blue-100/85 leading-relaxed">
                  {node.summary}
                </p>
                <div className="text-xs space-y-1 pt-1 leading-relaxed">
                  <p className="text-slate-800 dark:text-blue-50">
                    <strong className="text-slate-900 dark:text-white">核心原则：</strong>
                    {node.principle}
                  </p>
                  <p className="text-rose-700 dark:text-rose-300">
                    <strong>常见误区：</strong>
                    {node.pitfall}
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300">
                    <strong>验收依据：</strong>
                    {node.acceptance[0]}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs pt-1">
                {node.knowledgeIds.map((id) => {
                  const label = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
                  return (
                    <button
                      key={id}
                      type="button"
                      title={id}
                      onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                      className="font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                    >
                      {label} →
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
