import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Search, Stethoscope } from 'lucide-react';
import {
  ERROR_CLINIC_ENTRIES,
  type ErrorLayer,
} from '../data/errorClinicData';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import type { SelectedNode } from '../types/panorama';

const LAYERS: Array<'all' | ErrorLayer> = [
  'all',
  '本地与环境',
  '需求与协作',
  '前端与交互',
  '接口与数据库',
  'AI 与输出',
  '部署与运营',
];

const LAYER_STYLES: Record<ErrorLayer, string> = {
  本地与环境: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600/50',
  需求与协作: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/20 dark:text-violet-200 dark:border-violet-400/35',
  前端与交互: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-200 dark:border-indigo-400/35',
  接口与数据库: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-sky-200 dark:border-blue-400/35',
  'AI 与输出': 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/35',
  部署与运营: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/35',
};

interface ErrorClinicPanelProps {
  onSelectNode: (node: SelectedNode) => void;
  onJumpToExample: (domainId: number, exampleId: string) => void;
  initialQuery?: string;
  initialNonce?: number;
}

export function ErrorClinicPanel({
  onSelectNode,
  onJumpToExample,
  initialQuery,
  initialNonce,
}: ErrorClinicPanelProps) {
  const [layer, setLayer] = useState<'all' | ErrorLayer>('all');
  const [query, setQuery] = useState(initialQuery ?? '');

  useEffect(() => {
    if (initialQuery === undefined) return;
    setQuery(initialQuery);
    if (initialQuery.trim()) {
      setLayer('all');
    }
  }, [initialQuery, initialNonce]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ERROR_CLINIC_ENTRIES.filter((item) => {
      if (layer !== 'all' && item.layer !== layer) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.symptom.toLowerCase().includes(q) ||
        item.rootCause.toLowerCase().includes(q) ||
        item.quickFix.toLowerCase().includes(q) ||
        item.layer.toLowerCase().includes(q)
      );
    });
  }, [layer, query]);

  return (
    <section
      aria-label="高频报错反查诊所"
      className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-5"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-blue-700 dark:text-sky-300 text-xs font-semibold">
          <Stethoscope className="w-4 h-4 shrink-0" />
          <span>按报错现象反查根因与修复方案 · {ERROR_CLINIC_ENTRIES.length} 大高频故障</span>
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          报错反查诊所
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-blue-200/80 leading-relaxed">
          不必先背完理论：直接粘贴或点选你遇到的报错现象，立刻看懂“错在哪一层、为什么发生、怎么修”，并一键跳到对应的正反对比代码示例。
        </p>
      </div>

      {/* Search + Layer filter */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入报错关键词，如 EADDRINUSE、403、SQL 注入、Scope Creep、幻觉、SSL..."
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-blue-400/25 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <span className="text-xs text-slate-500 dark:text-blue-200/75 tabular-nums shrink-0">
            匹配 {filtered.length} / {ERROR_CLINIC_ENTRIES.length} 项
          </span>
        </div>

        <div
          role="group"
          aria-label="按故障所在层级筛选"
          className="flex flex-wrap gap-1.5"
        >
          {LAYERS.map((id) => {
            const active = layer === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setLayer(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {id === 'all' ? '全部层级' : id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Entries */}
      {filtered.length === 0 ? (
        <div className="py-10 text-center space-y-3">
          <p className="text-sm text-slate-500 dark:text-blue-200/75">
            未找到匹配的报错现象，可尝试更短的关键词或切换为「全部层级」。
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setLayer('all');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/30 text-slate-700 dark:text-blue-100 hover:bg-slate-50 dark:hover:bg-blue-900/30 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置筛选</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-xl p-4 sm:p-5 bg-slate-50/70 dark:bg-[#0b1d45]/80 border border-slate-200/90 dark:border-blue-400/20 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-400/35">
                      {item.code}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${LAYER_STYLES[item.layer]}`}
                    >
                      {item.layer}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug pt-0.5">
                    {item.title}
                  </h4>
                </div>
              </div>

              <div className="px-3 py-2 rounded-lg bg-slate-900 text-rose-200 font-mono text-[11.5px] leading-relaxed overflow-x-auto whitespace-nowrap">
                {item.symptom}
              </div>

              {/* 3-step failure chain */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11.5px]">
                {item.chain.map((step, idx) => (
                  <div
                    key={step}
                    className="px-2.5 py-2 rounded-lg bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-blue-400/15 text-slate-700 dark:text-blue-100 leading-snug"
                  >
                    <span className="font-mono font-bold text-blue-600 dark:text-sky-300 mr-1 tabular-nums">
                      {idx + 1}.
                    </span>
                    {step}
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 text-xs leading-relaxed">
                <p className="text-slate-600 dark:text-blue-200/85">
                  <strong className="text-slate-900 dark:text-white">根因：</strong>
                  {item.rootCause}
                </p>
                <p className="text-emerald-900 dark:text-emerald-100/90">
                  <strong className="text-emerald-700 dark:text-emerald-300">修复思路：</strong>
                  {item.quickFix}
                </p>
              </div>

              <div className="mt-auto pt-2.5 border-t border-slate-200/75 dark:border-blue-400/15 flex items-end justify-between gap-3">
                <div className="flex-1 min-w-0 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px]">
                  {item.knowledgeIds.map((id) => {
                    const title = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
                    return (
                      <button
                        key={id}
                        type="button"
                        title={id}
                        onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                        className="text-blue-700 dark:text-sky-300 hover:underline font-medium text-left"
                      >
                        {title}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToExample(item.domainId, item.exampleId)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <span>看代码示例</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
