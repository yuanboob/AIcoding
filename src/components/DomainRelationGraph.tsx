import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpLeft } from 'lucide-react';
import {
  DIRECTED_RELATION_META,
  DOMAIN_RELATION_EDGES,
  type DirectedRelationType,
  type DomainRelationEdge,
} from '../data/learningSystemData';
import { SHORT_DOMAIN_LABELS } from '../data/knowledgeTaxonomy';
import { KNOWLEDGE_DOMAINS } from '../data/panoramaData';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import type { SelectedNode } from '../types/panorama';

interface DomainRelationGraphProps {
  isDark: boolean;
  onSelectNode: (node: SelectedNode) => void;
  onJumpToChapter?: (domainId: number) => void;
}

const RELATION_TYPES = Object.keys(DIRECTED_RELATION_META) as DirectedRelationType[];
const SVG_W = 1040;
const SVG_H = 424;
const NODE_W = 166;
const NODE_H = 68;

const SHORT_DOMAIN_TITLES = SHORT_DOMAIN_LABELS;

/**
 * 4×2 语义双排拓扑坐标：彻底告别 8 节点挤在同一横排导致的 29 条弧线重影
 * - 上排（构建主干）：01 地基 → 02 产品 → 03 架构 → 04 全栈
 * - 下排（AI 与保障运营）：05 AI协作 → 06 AI应用 → 07 质安 → 08 上线运营
 */
const GRID_POSITIONS: Record<number, { cx: number; cy: number; row: 0 | 1; col: number }> = {
  1: { cx: 140, cy: 122, row: 0, col: 0 },
  2: { cx: 393, cy: 122, row: 0, col: 1 },
  3: { cx: 647, cy: 122, row: 0, col: 2 },
  4: { cx: 900, cy: 122, row: 0, col: 3 },
  5: { cx: 140, cy: 312, row: 1, col: 0 },
  6: { cx: 393, cy: 312, row: 1, col: 1 },
  7: { cx: 647, cy: 312, row: 1, col: 2 },
  8: { cx: 900, cy: 312, row: 1, col: 3 },
};

function computeEdgeCurve(edge: DomainRelationEdge, indexOffset: number) {
  const from = GRID_POSITIONS[edge.fromDomain];
  const to = GRID_POSITIONS[edge.toDomain];
  if (!from || !to) return { d: '', labelX: 0, labelY: 0 };

  const colDelta = to.col - from.col;
  const spreadFrom = Math.max(-52, Math.min(52, colDelta * 18 + ((indexOffset % 3) - 1) * 14));
  const spreadTo = Math.max(-52, Math.min(52, -colDelta * 18 + ((indexOffset % 3) - 1) * 12));

  // Same row: route arc cleanly OUTSIDE the row (above row 0, below row 1)
  if (from.row === to.row) {
    const colDist = Math.abs(colDelta);
    const goOuter = from.row === 0 ? -1 : 1;
    const startY = from.cy + goOuter * (NODE_H / 2);
    const endY = to.cy + goOuter * (NODE_H / 2 + 2);
    const arch = Math.min(68, 28 + colDist * 12 + (indexOffset % 2) * 12);
    const ctrlY = startY + goOuter * arch;
    const startX = from.cx + Math.sign(colDelta || 1) * 18 + ((indexOffset % 3) - 1) * 10;
    const endX = to.cx - Math.sign(colDelta || 1) * 18 - ((indexOffset % 3) - 1) * 10;
    const midX = (startX + endX) / 2;
    return {
      d: `M ${startX} ${startY} Q ${midX} ${ctrlY} ${endX} ${endY}`,
      labelX: midX,
      labelY: 0.25 * startY + 0.5 * ctrlY + 0.25 * endY,
    };
  }

  // Cross row: route gently through the wide middle corridor with fanned anchors
  const dirDown = from.row < to.row ? 1 : -1;
  const startY = from.cy + dirDown * (NODE_H / 2);
  const endY = to.cy - dirDown * (NODE_H / 2 + 2);
  const startX = from.cx + spreadFrom;
  const endX = to.cx + spreadTo;
  const ctrlX = (startX + endX) / 2 + ((indexOffset % 3) - 1) * 12;
  const ctrlY = (startY + endY) / 2;
  return {
    d: `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`,
    labelX: 0.25 * startX + 0.5 * ctrlX + 0.25 * endX,
    labelY: 0.25 * startY + 0.5 * ctrlY + 0.25 * endY,
  };
}

export function DomainRelationGraph({
  isDark,
  onSelectNode,
  onJumpToChapter,
}: DomainRelationGraphProps) {
  const [selectedDomain, setSelectedDomain] = useState<number | null>(null);
  const [activeRelType, setActiveRelType] = useState<DirectedRelationType | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | '显式' | '推导'>('显式');
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(
    DOMAIN_RELATION_EDGES[0]?.id ?? null
  );

  const visibleEdges = useMemo(() => {
    return DOMAIN_RELATION_EDGES.filter((e) => {
      if (activeRelType !== 'all' && e.type !== activeRelType) return false;
      if (sourceFilter !== 'all' && e.source !== sourceFilter) return false;
      if (
        selectedDomain !== null &&
        e.fromDomain !== selectedDomain &&
        e.toDomain !== selectedDomain
      ) {
        return false;
      }
      return true;
    });
  }, [activeRelType, sourceFilter, selectedDomain]);

  const counts = useMemo(() => {
    const map: Record<DirectedRelationType, number> = {
      前置依赖: 0,
      组成: 0,
      实现: 0,
      应用: 0,
      对比: 0,
      替代: 0,
      风险: 0,
    };
    for (const e of DOMAIN_RELATION_EDGES) {
      if (sourceFilter !== 'all' && e.source !== sourceFilter) continue;
      map[e.type] += 1;
    }
    return map;
  }, [sourceFilter]);

  // Separate upstream (incoming) vs downstream (outgoing) when a domain is focused
  const domainSummary = useMemo(() => {
    if (selectedDomain === null) return null;
    const incoming = visibleEdges.filter((e) => e.toDomain === selectedDomain);
    const outgoing = visibleEdges.filter((e) => e.fromDomain === selectedDomain);
    return { incoming, outgoing };
  }, [selectedDomain, visibleEdges]);

  const activeEdge =
    visibleEdges.find((e) => e.id === selectedEdgeId) ?? visibleEdges[0] ?? null;

  // Deterministic offset index per pair so parallel edges separate cleanly
  const edgeOffsetMap = useMemo(() => {
    const pairCount = new Map<string, number>();
    const map = new Map<string, number>();
    for (const e of visibleEdges) {
      const pairKey = [Math.min(e.fromDomain, e.toDomain), Math.max(e.fromDomain, e.toDomain)].join('-');
      const idx = pairCount.get(pairKey) ?? 0;
      map.set(e.id, idx);
      pairCount.set(pairKey, idx + 1);
    }
    return map;
  }, [visibleEdges]);

  const activeCurveInfo = useMemo(() => {
    if (!activeEdge) return null;
    return computeEdgeCurve(activeEdge, edgeOffsetMap.get(activeEdge.id) ?? 0);
  }, [activeEdge, edgeOffsetMap]);

  const resetAll = () => {
    setSelectedDomain(null);
    setActiveRelType('all');
    setSourceFilter('all');
  };

  return (
    <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            八大领域知识关系图（双排清晰拓扑）
          </h3>
          <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5 tabular-nums">
            当前展示 {visibleEdges.length} / {DOMAIN_RELATION_EDGES.length} 条跨域关系 · 实线 = 直接依据，虚线 = 逻辑推导 · 点击任一领域展开其上下游清单
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/75 text-[11px]"
            role="group"
            aria-label="按依据来源筛选"
          >
            {(
              [
                ['all', '全部来源'],
                ['显式', '直接依据'],
                ['推导', '逻辑推导'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={sourceFilter === id}
                onClick={() => setSourceFilter(id)}
                className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap transition-colors ${
                  sourceFilter === id
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {(selectedDomain !== null || activeRelType !== 'all' || sourceFilter !== 'all') && (
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-200 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors"
            >
              重置聚焦
            </button>
          )}
        </div>
      </div>

      {/* 7 relation type filters */}
      <div
        className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200/75 dark:border-blue-400/15 pb-2.5 text-xs"
        role="group"
        aria-label="按关系类型筛选图谱"
      >
        <button
          type="button"
          onClick={() => setActiveRelType('all')}
          aria-pressed={activeRelType === 'all'}
          className={`pb-1 border-b-2 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
            activeRelType === 'all'
              ? 'border-blue-600 text-blue-700 dark:text-sky-300 font-semibold'
              : 'border-transparent text-slate-500 dark:text-blue-200/70 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          全部 {Object.values(counts).reduce((a, b) => a + b, 0)}
        </button>
        {RELATION_TYPES.map((type) => {
          const active = activeRelType === type;
          const total = counts[type];
          const colorDot = isDark
            ? DIRECTED_RELATION_META[type].darkColor
            : DIRECTED_RELATION_META[type].color;
          return (
            <button
              key={type}
              type="button"
              onClick={() => setActiveRelType(active ? 'all' : type)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 pb-1 border-b-2 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                active
                  ? 'border-blue-600 text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent text-slate-500 dark:text-blue-200/75 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-2.5 h-0.5 rounded-full inline-block"
                style={{ backgroundColor: colorDot }}
              />
              <span>
                {type} {total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Pure SVG 4×2 structured directed graph */}
      <figure className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-950/55 p-2">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full min-w-[780px] h-auto block select-none"
          role="img"
          aria-label="八大知识领域有向关系图"
        >
          <defs>
            {RELATION_TYPES.map((type) => {
              const stroke = isDark
                ? DIRECTED_RELATION_META[type].darkColor
                : DIRECTED_RELATION_META[type].color;
              return (
                <marker
                  key={type}
                  id={`arrow-${type}`}
                  markerWidth="8.5"
                  markerHeight="8.5"
                  refX="7.5"
                  refY="4.25"
                  markerUnits="userSpaceOnUse"
                  orient="auto"
                >
                  <polygon points="0 1, 8 4.25, 0 7.5" fill={stroke} />
                </marker>
              );
            })}
          </defs>

          {/* Subtle row labels */}
          <text
            x="24"
            y="22"
            fontSize="11"
            fontWeight="600"
            fill={isDark ? 'rgba(147,197,253,0.65)' : 'rgba(51,65,85,0.65)'}
          >
            上排 · 构建主干（地基 → 产品 → 架构 → 全栈）
          </text>
          <text
            x="24"
            y="409"
            fontSize="11"
            fontWeight="600"
            fill={isDark ? 'rgba(147,197,253,0.65)' : 'rgba(51,65,85,0.65)'}
          >
            下排 · AI 与质量交付（协作 → 智能 → 门禁 → 上线运营）
          </text>

          {/* Unselected edges */}
          {visibleEdges.map((edge) => {
            if (activeEdge?.id === edge.id) return null;
            const { d } = computeEdgeCurve(edge, edgeOffsetMap.get(edge.id) ?? 0);
            const stroke = isDark
              ? DIRECTED_RELATION_META[edge.type].darkColor
              : DIRECTED_RELATION_META[edge.type].color;
            return (
              <g
                key={edge.id}
                role="button"
                tabIndex={0}
                aria-label={`领域 0${edge.fromDomain} 到 领域 0${edge.toDomain}（${edge.type}）：${edge.label}`}
                onClick={() => setSelectedEdgeId(edge.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedEdgeId(edge.id);
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <title>{`0${edge.fromDomain} → 0${edge.toDomain}（${edge.type} · ${edge.source}）：${edge.label}`}</title>
                <path d={d} fill="none" stroke="transparent" strokeWidth={12} />
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={selectedDomain !== null ? 1.9 : 1.45}
                  strokeOpacity={selectedDomain !== null ? 0.58 : activeEdge ? 0.28 : 0.65}
                  strokeDasharray={edge.source === '推导' ? '5 4' : undefined}
                  markerEnd={`url(#arrow-${edge.type})`}
                />
              </g>
            );
          })}

          {/* Selected edge highlighted on top */}
          {activeEdge && activeCurveInfo && (
            <g>
              <path
                d={activeCurveInfo.d}
                fill="none"
                stroke={
                  isDark
                    ? DIRECTED_RELATION_META[activeEdge.type].darkColor
                    : DIRECTED_RELATION_META[activeEdge.type].color
                }
                strokeWidth={3.1}
                strokeDasharray={activeEdge.source === '推导' ? '6 4' : undefined}
                markerEnd={`url(#arrow-${activeEdge.type})`}
              />
              <rect
                x={activeCurveInfo.labelX - 66}
                y={activeCurveInfo.labelY - 12}
                width={132}
                height={24}
                rx={12}
                fill={isDark ? '#0f172a' : '#ffffff'}
                stroke={
                  isDark
                    ? DIRECTED_RELATION_META[activeEdge.type].darkColor
                    : DIRECTED_RELATION_META[activeEdge.type].color
                }
                strokeWidth={1.6}
              />
              <text
                x={activeCurveInfo.labelX}
                y={activeCurveInfo.labelY + 4}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill={
                  isDark
                    ? DIRECTED_RELATION_META[activeEdge.type].darkColor
                    : DIRECTED_RELATION_META[activeEdge.type].color
                }
              >
                0{activeEdge.fromDomain} → 0{activeEdge.toDomain} · {activeEdge.type}
              </text>
            </g>
          )}

          {/* 8 Domain Nodes in 4×2 Layout */}
          {KNOWLEDGE_DOMAINS.map((domain) => {
            const pos = GRID_POSITIONS[domain.id];
            if (!pos) return null;
            const isActive = selectedDomain === domain.id;
            const isConnected =
              activeEdge &&
              (activeEdge.fromDomain === domain.id || activeEdge.toDomain === domain.id);
            const hasVisibleEdge = visibleEdges.some(
              (e) => e.fromDomain === domain.id || e.toDomain === domain.id
            );
            const inCount = visibleEdges.filter((e) => e.toDomain === domain.id).length;
            const outCount = visibleEdges.filter((e) => e.fromDomain === domain.id).length;
            const shortTitle = SHORT_DOMAIN_TITLES[domain.id] ?? domain.title;
            return (
              <g
                key={domain.id}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`聚焦领域 0${domain.id} ${shortTitle}，上游输入 ${inCount} 条，下游输出 ${outCount} 条`}
                transform={`translate(${pos.cx - NODE_W / 2}, ${pos.cy - NODE_H / 2})`}
                onClick={() =>
                  setSelectedDomain((prev) => (prev === domain.id ? null : domain.id))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedDomain((prev) => (prev === domain.id ? null : domain.id));
                  }
                }}
                style={{
                  cursor: 'pointer',
                  opacity: selectedDomain !== null && !isActive && !hasVisibleEdge ? 0.35 : 1,
                  transition: 'opacity 180ms ease',
                }}
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={12}
                  fill={isActive ? '#2563eb' : isDark ? '#0f2554' : '#ffffff'}
                  stroke={
                    isActive
                      ? isDark
                        ? '#e0f2fe'
                        : '#1e3a8a'
                      : isConnected
                      ? '#3b82f6'
                      : isDark
                      ? 'rgba(96,165,250,0.35)'
                      : '#cbd5e1'
                  }
                  strokeWidth={isActive || isConnected ? 2.2 : 1.35}
                />
                <text
                  x={14}
                  y={23}
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill={isActive ? '#dbeafe' : isDark ? '#7dd3fc' : '#2563eb'}
                >
                  0{domain.id}
                </text>
                <text
                  x={NODE_W - 14}
                  y={23}
                  textAnchor="end"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill={isActive ? '#e0f2fe' : isDark ? '#94a3b8' : '#64748b'}
                >
                  入{inCount} · 出{outCount}
                </text>
                <text
                  x={14}
                  y={47}
                  fontSize="13.5"
                  fontWeight="700"
                  fill={isActive ? '#ffffff' : isDark ? '#f8fafc' : '#0f172a'}
                >
                  {shortTitle}
                </text>
              </g>
            );
          })}
        </svg>
        <figcaption className="sr-only">
          双排八大知识领域关系图：点击连线可查看佐证知识条目，点击领域节点可分离查看其上游依赖与下游影响。
        </figcaption>
      </figure>

      {/* Focused Edge Detail Strip */}
      {activeEdge ? (
        <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
            <span className="font-bold text-slate-900 dark:text-white">
              0{activeEdge.fromDomain} {SHORT_DOMAIN_TITLES[activeEdge.fromDomain]} → 0
              {activeEdge.toDomain} {SHORT_DOMAIN_TITLES[activeEdge.toDomain]}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/40">
              ·
            </span>
            <span className="font-semibold text-blue-700 dark:text-sky-300">
              {activeEdge.type}（{activeEdge.source === '显式' ? '直接依据' : '逻辑推导'}）
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/40">
              ·
            </span>
            <span className="text-slate-600 dark:text-blue-100/85">{activeEdge.label}</span>
          </div>
          <button
            type="button"
            title={activeEdge.knowledgeId}
            onClick={() =>
              onSelectNode({ kind: 'knowledgeItem', payload: { id: activeEdge.knowledgeId } })
            }
            className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline shrink-0 max-w-full sm:max-w-[340px] truncate"
          >
            查看佐证：{REAL_KNOWLEDGE_BY_ID[activeEdge.knowledgeId]?.title ?? activeEdge.knowledgeId} →
          </button>
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-blue-200/75">
          当前筛选条件下暂无跨域关系边，请点击「重置聚焦」查看全部 {DOMAIN_RELATION_EDGES.length} 条关系。
        </p>
      )}

      {/* Separated Upstream / Downstream Inspector when a domain is focused */}
      {selectedDomain !== null && domainSummary && (
        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              聚焦：0{selectedDomain} {SHORT_DOMAIN_TITLES[selectedDomain]} 的上下游依赖
            </h4>
            {onJumpToChapter && (
              <button
                type="button"
                onClick={() => onJumpToChapter(selectedDomain)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline"
              >
                <span>打开第 0{selectedDomain} 章图解手册</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl p-3.5 bg-slate-50/85 dark:bg-slate-950/45 border border-slate-200/75 dark:border-blue-400/15 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-sky-200 tabular-nums">
                <ArrowUpLeft className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>上游输入 / 依赖（{domainSummary.incoming.length} 条）</span>
              </div>
              {domainSummary.incoming.length === 0 ? (
                <p className="text-slate-500 dark:text-blue-200/70">当前筛选下无上游输入。</p>
              ) : (
                <ul className="divide-y divide-slate-200/60 dark:divide-blue-400/10">
                  {domainSummary.incoming.map((e) => (
                    <li key={e.id} className="py-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedEdgeId(e.id)}
                        className={`w-full text-left flex items-baseline justify-between gap-2 hover:text-blue-700 dark:hover:text-sky-300 ${
                          activeEdge?.id === e.id ? 'font-bold text-blue-700 dark:text-sky-300' : 'text-slate-700 dark:text-blue-100'
                        }`}
                      >
                        <span className="min-w-0">
                          0{e.fromDomain} {SHORT_DOMAIN_TITLES[e.fromDomain]} · {e.type}：{e.label}
                        </span>
                        <span className="font-mono text-[10.5px] opacity-75 shrink-0">{e.source}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl p-3.5 bg-slate-50/85 dark:bg-slate-950/45 border border-slate-200/75 dark:border-blue-400/15 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-emerald-200 tabular-nums">
                <ArrowDownRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>下游输出 / 风险（{domainSummary.outgoing.length} 条）</span>
              </div>
              {domainSummary.outgoing.length === 0 ? (
                <p className="text-slate-500 dark:text-blue-200/70">当前筛选下无下游输出。</p>
              ) : (
                <ul className="divide-y divide-slate-200/60 dark:divide-blue-400/10">
                  {domainSummary.outgoing.map((e) => (
                    <li key={e.id} className="py-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedEdgeId(e.id)}
                        className={`w-full text-left flex items-baseline justify-between gap-2 hover:text-blue-700 dark:hover:text-sky-300 ${
                          activeEdge?.id === e.id ? 'font-bold text-blue-700 dark:text-sky-300' : 'text-slate-700 dark:text-blue-100'
                        }`}
                      >
                        <span className="min-w-0">
                          → 0{e.toDomain} {SHORT_DOMAIN_TITLES[e.toDomain]} · {e.type}：{e.label}
                        </span>
                        <span className="font-mono text-[10.5px] opacity-75 shrink-0">{e.source}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
