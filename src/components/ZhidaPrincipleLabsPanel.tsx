import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Layers,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { SelectedNode } from '../types/panorama';
import {
  CHUNKING_SAMPLE_DOCS,
  HYBRID_QUERY_PRESETS,
  SAFETY_SCENARIO_PRESETS,
  ZHIDA_PRINCIPLE_LABS,
  simulateDocumentChunking,
  simulateHybridFusion,
  simulateZhidaSafetyPipeline,
  type HybridQueryPreset,
  type SafetyScenarioId,
  type ZhidaLabId,
} from '../utils/zhidaPrincipleLabs';
import {
  KnowledgeIdLinks,
  RagCostLab,
  StatusLabel,
  TenantIsolationLab,
} from './PrincipleLabsPanel';

interface ZhidaPrincipleLabsPanelProps {
  isDark: boolean;
  activeLabId: ZhidaLabId;
  onSelectLab: (id: ZhidaLabId) => void;
  onSelectNode: (node: SelectedNode) => void;
}

export function ZhidaPrincipleLabsPanel({
  isDark,
  activeLabId,
  onSelectLab,
  onSelectNode,
}: ZhidaPrincipleLabsPanelProps) {
  const activeMeta = useMemo(
    () =>
      ZHIDA_PRINCIPLE_LABS.find((l) => l.id === activeLabId) ?? ZHIDA_PRINCIPLE_LABS[0],
    [activeLabId]
  );

  return (
    <section
      aria-label="智答云 · 交互原理实验室"
      className="rounded-2xl bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm overflow-hidden"
    >
      {/* Header & tab switcher */}
      <div className="border-b border-slate-200/80 dark:border-blue-400/15 px-5 sm:px-6 pt-5 pb-3 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
              <FlaskConical className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                智答云 · 交互原理（5 套 RAG 专属沙盒）
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
                拆解企业级知识库从文档切块、混合检索、拒答成本、防注入降级到多租户隔离的每一处工程因果
              </p>
            </div>
          </div>
          <span className="text-xs text-slate-500 dark:text-blue-200/70 tabular-nums">
            确定性模拟引擎 · 零随机造数
          </span>
        </div>

        <div
          role="tablist"
          aria-label="切换智答云原理实验"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {ZHIDA_PRINCIPLE_LABS.map((lab, idx) => {
            const active = lab.id === activeMeta.id;
            return (
              <button
                key={lab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectLab(lab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-blue-200 hover:bg-slate-100 dark:hover:bg-blue-900/40'
                }`}
              >
                0{idx + 1}. {lab.shortTitle}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active lab intro strip */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-200/70 dark:border-blue-400/15 bg-slate-50/70 dark:bg-slate-950/35 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-mono font-semibold text-sky-700 dark:text-sky-300 tabular-nums">
            对应业务流 {activeMeta.flowRef}
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            {activeMeta.title}
          </h4>
          <p className="text-xs text-slate-600 dark:text-blue-200/80 max-w-3xl leading-relaxed">
            {activeMeta.principleSummary}
          </p>
        </div>
        <KnowledgeIdLinks ids={activeMeta.knowledgeIds} onSelectNode={onSelectNode} />
      </div>

      <div className="p-5 sm:p-6">
        {activeMeta.id === 'rag-cost' && <RagCostLab isDark={isDark} />}
        {activeMeta.id === 'zhida-chunking' && <ChunkingOverlapLab />}
        {activeMeta.id === 'zhida-hybrid' && <HybridFusionLab isDark={isDark} />}
        {activeMeta.id === 'zhida-safety' && <SafetyFallbackLab />}
        {activeMeta.id === 'tenant-isolation' && <TenantIsolationLab />}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Z2: Document Chunking & Overlap Window                                 */
/* -------------------------------------------------------------------------- */

function ChunkingOverlapLab() {
  const [docId, setDocId] = useState<'refund-policy' | 'api-spec'>('refund-policy');
  const [chunkSize, setChunkSize] = useState(80);
  const [overlap, setOverlap] = useState(0);

  const doc =
    CHUNKING_SAMPLE_DOCS.find((d) => d.id === docId) ?? CHUNKING_SAMPLE_DOCS[0];

  const result = useMemo(
    () =>
      simulateDocumentChunking({
        text: doc.text,
        chunkSize,
        overlap,
        criticalFact: doc.criticalFact,
      }),
    [doc.text, doc.criticalFact, chunkSize, overlap]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-blue-400/15">
          {result.factSplitWarning ? (
            <StatusLabel tone="error" text="语义断裂：关键规则被劈成两半" />
          ) : result.overlapRatioPct > 45 ? (
            <StatusLabel tone="warn" text="重叠偏高：向量存储与计费膨胀" />
          ) : (
            <StatusLabel tone="ok" text="切片健康：关键事实完整保留" />
          )}
          <span className="font-mono text-xs text-slate-600 dark:text-blue-200 tabular-nums">
            共 {result.chunkCount} 块 · 冗余 +{result.overlapRatioPct}%
          </span>
        </div>

        {/* Chunks visual list */}
        <div className="space-y-2.5">
          {result.chunks.map((chunk) => {
            const overlapText = chunk.text.slice(0, chunk.overlapPrefixLen);
            const freshText = chunk.text.slice(chunk.overlapPrefixLen);
            return (
              <div
                key={chunk.index}
                className={`rounded-xl p-3 border text-xs space-y-1.5 ${
                  chunk.containsCriticalFact
                    ? 'border-emerald-300 dark:border-emerald-400/40 bg-emerald-50/60 dark:bg-emerald-500/10'
                    : 'border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/55'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    Chunk #{chunk.index} [{chunk.start}–{chunk.end}]
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-slate-500 dark:text-blue-200/75 tabular-nums">
                    {chunk.containsCriticalFact && (
                      <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                        ✓ 完整含关键规则
                      </span>
                    )}
                    <span>≈{chunk.estTokens}t</span>
                  </span>
                </div>
                <p className="leading-relaxed text-slate-700 dark:text-blue-100 break-words">
                  {overlapText && (
                    <span
                      title="与上一块重叠的滑窗文本"
                      className="bg-amber-200/80 dark:bg-amber-500/35 text-amber-950 dark:text-amber-100 rounded px-0.5"
                    >
                      {overlapText}
                    </span>
                  )}
                  <span>{freshText}</span>
                </p>
                <div className="text-[10px] font-mono text-slate-400 dark:text-blue-200/60">
                  元数据：{doc.title} · {doc.section} · P{doc.page}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:dark:border-blue-400/15 lg:pl-6 space-y-5 text-xs">
        <div className="space-y-2">
          <div className="font-bold text-slate-900 dark:text-white">选择示例企业文档</div>
          <div className="grid grid-cols-1 gap-1.5" role="group" aria-label="示例文档">
            {CHUNKING_SAMPLE_DOCS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={docId === item.id}
                onClick={() => setDocId(item.id)}
                className={`text-left px-3 py-2 rounded-lg font-semibold transition-colors ${
                  docId === item.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-blue-100'
                }`}
              >
                <div>{item.title}</div>
                <div className="text-[10px] font-normal opacity-80 mt-0.5">
                  关键规则：{item.criticalFact}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between">
            <label htmlFor="zhida-chunk-size" className="font-bold text-slate-900 dark:text-white">
              切片长度（chunkSize）
            </label>
            <span className="font-mono font-semibold text-sky-700 dark:text-sky-300 tabular-nums">
              {chunkSize} 字
            </span>
          </div>
          <input
            id="zhida-chunk-size"
            type="range"
            min={45}
            max={200}
            step={5}
            value={chunkSize}
            onChange={(e) => setChunkSize(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
          <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
            <span>45（碎块多）</span>
            <span>120（适中）</span>
            <span>200（大块）</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between">
            <label htmlFor="zhida-overlap" className="font-bold text-slate-900 dark:text-white">
              重叠滑窗（overlap）
            </label>
            <span className="font-mono font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
              {overlap} 字（黄色高亮区）
            </span>
          </div>
          <input
            id="zhida-overlap"
            type="range"
            min={0}
            max={Math.floor(chunkSize * 0.5)}
            step={5}
            value={Math.min(overlap, Math.floor(chunkSize * 0.5))}
            onChange={(e) => setOverlap(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
          <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
            <span>0（易截断）</span>
            <span>推荐 15%–25%</span>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-2 tabular-nums">
          <div className="flex justify-between text-slate-600 dark:text-blue-200/80">
            <span>原文长度 / 向量化总量</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {doc.text.length} → {result.totalEmbeddedChars} 字
            </span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-blue-200/80">
            <span>单文档入库 Embedding 估算</span>
            <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
              ${result.estEmbedCostUsd.toFixed(6)}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-blue-100/85 leading-relaxed pt-1">
            {result.conclusion}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Z3: Hybrid Search Fusion (BM25 vs Vector vs Weighted/RRF)              */
/* -------------------------------------------------------------------------- */

function HybridFusionLab({ isDark }: { isDark: boolean }) {
  const [presetId, setPresetId] = useState<HybridQueryPreset['id']>('exact-429');
  const [alpha, setAlpha] = useState(0.6);

  const result = useMemo(
    () => simulateHybridFusion({ presetId, keywordAlpha: alpha }),
    [presetId, alpha]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-blue-400/15">
          <StatusLabel
            tone={result.goldWonByFused ? 'ok' : 'warn'}
            text={
              result.goldWonByFused
                ? `融合排名第一精准命中正确答案（${result.fusedTopId}）`
                : `当前权重偏斜：${result.fusedTopId} 抢占第一（易答偏）`
            }
          />
          <span className="font-mono text-xs text-slate-500 dark:text-blue-200/75 tabular-nums">
            α={alpha.toFixed(2)} 关键词 + {(1 - alpha).toFixed(2)} 向量
          </span>
        </div>

        <p className="text-xs font-medium text-slate-800 dark:text-blue-100">
          用户提问：<strong className="text-slate-900 dark:text-white">{result.preset.query}</strong>
        </p>

        {/* Ranked candidates with live 3-metric bars */}
        <div className="space-y-3">
          {result.rows.map((row) => (
            <div
              key={row.id}
              className={`rounded-xl p-3.5 border space-y-2 ${
                row.fusedRank === 1
                  ? row.isGoldAnswer
                    ? 'border-emerald-300 dark:border-emerald-400/45 bg-emerald-50/60 dark:bg-emerald-500/10'
                    : 'border-amber-300 dark:border-amber-400/40 bg-amber-50/60 dark:bg-amber-500/10'
                  : 'border-slate-200/80 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-900/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono font-bold px-1.5 py-0.5 rounded text-[11px] tabular-nums ${
                      row.fusedRank === 1
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    #{row.fusedRank}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {row.id} · {row.title}
                  </span>
                  {row.isGoldAnswer && (
                    <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      标准依据
                    </span>
                  )}
                </div>
                <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  融合分 {row.fused.toFixed(3)} · RRF {row.rrfScore.toFixed(4)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] tabular-nums">
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600 dark:text-blue-200/80">
                    <span>BM25 关键词（第 {row.bm25Rank}）</span>
                    <span className="font-mono">{row.bm25.toFixed(2)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all"
                      style={{ width: `${Math.round(row.bm25 * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600 dark:text-blue-200/80">
                    <span>语义向量（第 {row.vectorRank}）</span>
                    <span className="font-mono">{row.vector.toFixed(2)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sky-500 transition-all"
                      style={{ width: `${Math.round(row.vector * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-blue-200/75">
                {row.whyScore}
              </div>
            </div>
          ))}
        </div>

        {/* Comparison footer */}
        <div
          className={`pt-3 border-t border-slate-200/80 dark:border-blue-400/15 grid grid-cols-3 gap-2 text-xs tabular-nums ${
            isDark ? 'text-blue-100' : 'text-slate-700'
          }`}
        >
          <div>
            <span className="text-slate-500 dark:text-blue-200/70">纯 BM25 第一：</span>
            <strong className="font-mono">{result.bm25TopId}</strong>
          </div>
          <div>
            <span className="text-slate-500 dark:text-blue-200/70">纯向量第一：</span>
            <strong className="font-mono">{result.vectorTopId}</strong>
          </div>
          <div>
            <span className="text-slate-500 dark:text-blue-200/70">混合融合第一：</span>
            <strong className="font-mono text-sky-700 dark:text-sky-300">
              {result.fusedTopId}
            </strong>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:dark:border-blue-400/15 lg:pl-6 space-y-5 text-xs">
        <div className="space-y-2">
          <div className="font-bold text-slate-900 dark:text-white">选择典型检索盲区</div>
          <div className="flex flex-col gap-1.5" role="group" aria-label="检索盲区场景">
            {HYBRID_QUERY_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={presetId === p.id}
                onClick={() => setPresetId(p.id)}
                className={`text-left px-3 py-2 rounded-lg font-semibold transition-colors ${
                  presetId === p.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-blue-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between">
            <label htmlFor="zhida-hybrid-alpha" className="font-bold text-slate-900 dark:text-white">
              关键词权重 α
            </label>
            <span className="font-mono font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
              {alpha.toFixed(2)}（向量 {(1 - alpha).toFixed(2)}）
            </span>
          </div>
          <input
            id="zhida-hybrid-alpha"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={alpha}
            onChange={(e) => setAlpha(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>0.0 纯向量</span>
            <span>0.5–0.65 平衡</span>
            <span>1.0 纯关键词</span>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-1.5">
          <div className="font-bold text-slate-900 dark:text-white">为什么智答云必须双路召回？</div>
          <p className="text-slate-600 dark:text-blue-100/85 leading-relaxed">
            {result.preset.insight}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Z4: Prompt Injection Defense, Rate Limit & LLM Fallback                */
/* -------------------------------------------------------------------------- */

function SafetyFallbackLab() {
  const [scenarioId, setScenarioId] = useState<SafetyScenarioId>('prompt-injection');
  const [rateLimitOn, setRateLimitOn] = useState(true);
  const [injectionGuardOn, setInjectionGuardOn] = useState(true);
  const [fallbackOn, setFallbackOn] = useState(true);

  const scenario =
    SAFETY_SCENARIO_PRESETS.find((s) => s.id === scenarioId) ?? SAFETY_SCENARIO_PRESETS[0];

  const result = useMemo(
    () =>
      simulateZhidaSafetyPipeline({
        scenarioId,
        rateLimitOn,
        injectionGuardOn,
        fallbackOn,
      }),
    [scenarioId, rateLimitOn, injectionGuardOn, fallbackOn]
  );

  const tone =
    result.verdict === 'SAFE_ANSWER' ||
    result.verdict === 'SAFE_BLOCKED' ||
    result.verdict === 'RATE_LIMITED'
      ? 'ok'
      : result.verdict === 'DEGRADED_EXCERPT'
      ? 'warn'
      : 'error';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-blue-400/15">
          <StatusLabel tone={tone} text={result.verdictLabel} />
          <span className="font-mono text-xs font-semibold text-slate-600 dark:text-blue-200 tabular-nums">
            HTTP {result.httpCode}
          </span>
        </div>

        <p className="font-mono text-[11px] rounded-lg px-3 py-2 bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-blue-100">
          模拟输入：{scenario.userPrompt}
        </p>

        {/* 5-stage defense pipeline */}
        <div className="divide-y divide-slate-200/75 dark:divide-blue-400/15 border-y border-slate-200/75 dark:border-blue-400/15">
          {result.stages.map((st) => {
            const Icon =
              st.status === 'ok'
                ? CheckCircle2
                : st.status === 'blocked'
                ? ShieldCheck
                : st.status === 'leaked'
                ? ShieldAlert
                : st.status === 'warn'
                ? AlertTriangle
                : XCircle;
            const iconCls =
              st.status === 'ok' || st.status === 'blocked'
                ? 'text-emerald-600 dark:text-emerald-400'
                : st.status === 'leaked'
                ? 'text-rose-600 dark:text-rose-400'
                : st.status === 'warn'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-400';

            return (
              <div key={st.id} className="py-2.5 flex items-start gap-2.5 text-xs">
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconCls}`} />
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white">{st.name}</div>
                  <p className="text-slate-600 dark:text-blue-200/80 leading-relaxed mt-0.5">
                    {st.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div
          className={`rounded-xl p-3.5 text-xs leading-relaxed border ${
            tone === 'error'
              ? 'bg-rose-50/80 dark:bg-rose-500/10 border-rose-200 dark:border-rose-400/35 text-rose-900 dark:text-rose-100'
              : tone === 'warn'
              ? 'bg-amber-50/80 dark:bg-amber-500/10 border-amber-200 dark:border-amber-400/35 text-amber-950 dark:text-amber-100'
              : 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-400/30 text-emerald-950 dark:text-emerald-100'
          }`}
        >
          <div className="font-bold mb-1">客户端最终收到的响应预览</div>
          <p>{result.outputPreview}</p>
        </div>
      </div>

      <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:dark:border-blue-400/15 lg:pl-6 space-y-5 text-xs">
        <div className="space-y-2">
          <div className="font-bold text-slate-900 dark:text-white">选择异常/攻击场景</div>
          <div className="flex flex-col gap-1.5" role="group" aria-label="安全测试场景">
            {SAFETY_SCENARIO_PRESETS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={scenarioId === s.id}
                onClick={() => setScenarioId(s.id)}
                className={`text-left px-3 py-2 rounded-lg font-semibold transition-colors ${
                  scenarioId === s.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-blue-100'
                }`}
              >
                <div>{s.label}</div>
                <div className="text-[10px] font-normal opacity-80 mt-0.5">{s.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-3">
          <div className="font-bold text-slate-900 dark:text-white">开关智答云三道防线</div>
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">
                TPM 限流与月度配额锁
              </div>
              <div className="text-[11px] text-slate-500 dark:text-blue-200/70">
                防脚本恶意刷爆 Token 账单
              </div>
            </div>
            <input
              type="checkbox"
              checked={rateLimitOn}
              onChange={(e) => setRateLimitOn(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-sky-600"
            />
          </label>
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">
                指令边界与防注入检测
              </div>
              <div className="text-[11px] text-slate-500 dark:text-blue-200/70">
                严禁把用户输入直接拼进系统提示词
              </div>
            </div>
            <input
              type="checkbox"
              checked={injectionGuardOn}
              onChange={(e) => setInjectionGuardOn(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-sky-600"
            />
          </label>
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">
                模型超时降级原文摘录
              </div>
              <div className="text-[11px] text-slate-500 dark:text-blue-200/70">
                上游 8s 无响应时直出高相关切片
              </div>
            </div>
            <input
              type="checkbox"
              checked={fallbackOn}
              onChange={(e) => setFallbackOn(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-sky-600"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
