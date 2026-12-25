import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { HANDBOOK_CHAPTERS } from '../data/beginnerHandbookData';
import {
  ARCHITECTURE_TRACES,
  FULLSTACK_NODE_BRIEFS,
  type ArchitectureActor,
} from '../data/knowledgeDiagramMeta';
import { KNOWLEDGE_DOMAINS } from '../data/panoramaData';
import { ITEM_INDEX } from '../data/repoItemIndex';

interface FullstackVisualMapProps {
  selectedDomainId: number;
  onSelectDomain: (domainId: number) => void;
  completedModules?: string[];
  isDark: boolean;
}

interface NodeGeom {
  domainId: Exclude<ArchitectureActor, 'user'>;
  x: number;
  y: number;
  w: number;
  h: number;
  tier: 'foundation' | 'core' | 'rail';
}

const CORE_AND_FOUNDATION: NodeGeom[] = [
  // Live runtime request/response row
  { domainId: 4, x: 162, y: 54, w: 204, h: 98, tier: 'core' },
  { domainId: 3, x: 398, y: 54, w: 204, h: 98, tier: 'core' },
  { domainId: 6, x: 634, y: 54, w: 184, h: 98, tier: 'core' },
  // Ground foundation row
  { domainId: 1, x: 32, y: 192, w: 382, h: 72, tier: 'foundation' },
  { domainId: 2, x: 436, y: 192, w: 382, h: 72, tier: 'foundation' },
];

const RAIL_NODES: NodeGeom[] = [
  { domainId: 5, x: 32, y: 300, w: 248, h: 70, tier: 'rail' },
  { domainId: 7, x: 300, y: 300, w: 248, h: 70, tier: 'rail' },
  { domainId: 8, x: 568, y: 300, w: 250, h: 70, tier: 'rail' },
];

interface NodeBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ALL_NODE_BOXES: Record<ArchitectureActor, NodeBox> = {
  user: { x: 32, y: 66, w: 98, h: 74 },
  4: { x: 162, y: 54, w: 204, h: 98 },
  3: { x: 398, y: 54, w: 204, h: 98 },
  6: { x: 634, y: 54, w: 184, h: 98 },
  1: { x: 32, y: 192, w: 382, h: 72 },
  2: { x: 436, y: 192, w: 382, h: 72 },
  5: { x: 32, y: 300, w: 248, h: 70 },
  7: { x: 300, y: 300, w: 248, h: 70 },
  8: { x: 568, y: 300, w: 250, h: 70 },
};

function computeTraceEdgePath(fromActor: ArchitectureActor, toActor: ArchitectureActor, stepIdx: number): string {
  const a = ALL_NODE_BOXES[fromActor];
  const b = ALL_NODE_BOXES[toActor];
  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;

  // Same horizontal row (e.g., user -> 4 -> 3 -> 6)
  if (Math.abs(acy - bcy) < 20) {
    const goingRight = bcx > acx;
    const adjacent =
      (goingRight ? b.x - (a.x + a.w) : a.x - (b.x + b.w)) < 50;
    if (adjacent) {
      const yOffset = goingRight ? -10 : 12;
      const sx = goingRight ? a.x + a.w : a.x;
      const ex = goingRight ? b.x : b.x + b.w;
      const sy = acy + yOffset;
      const ey = bcy + yOffset;
      return `M ${sx} ${sy} L ${ex} ${ey}`;
    }
    // Non-adjacent jump on same row: arch cleanly above node boxes
    const archY = Math.min(a.y, b.y) - 14 - (stepIdx % 2) * 8;
    return `M ${acx} ${a.y} Q ${(acx + bcx) / 2} ${archY} ${bcx} ${b.y}`;
  }

  // Different rows: connect bottom edge <-> top edge so text stays 100% unobstructed
  const goingDown = bcy > acy;
  const sx = acx;
  const sy = goingDown ? a.y + a.h : a.y;
  const ex = bcx;
  const ey = goingDown ? b.y : b.y + b.h;
  const midY = (sy + ey) / 2;
  return `M ${sx} ${sy} C ${sx} ${midY}, ${ex} ${midY}, ${ex} ${ey}`;
}

function shortActorName(actor: ArchitectureActor): string {
  if (actor === 'user') return '用户终端';
  const ch = HANDBOOK_CHAPTERS.find((c) => c.domainId === actor);
  return ch ? `0${ch.domainId} ${ch.shortTitle}` : `0${actor}`;
}

export function FullstackVisualMap({
  selectedDomainId,
  onSelectDomain,
  completedModules = [],
  isDark,
}: FullstackVisualMapProps) {
  const [traceId, setTraceId] = useState<string>('none');
  const [traceStepIdx, setTraceStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const activeTrace = useMemo(
    () => ARCHITECTURE_TRACES.find((t) => t.id === traceId) ?? null,
    [traceId]
  );

  useEffect(() => {
    if (!isPlaying || !activeTrace) return;
    const timer = window.setInterval(() => {
      setTraceStepIdx((prev) => {
        if (prev >= activeTrace.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeTrace]);

  const countsByDomain = useMemo(() => {
    const map = new Map<number, number>();
    for (const row of ITEM_INDEX) {
      map.set(row[5], (map.get(row[5]) ?? 0) + 1);
    }
    return map;
  }, []);

  const masteryByDomain = useMemo(() => {
    const map = new Map<number, { done: number; total: number }>();
    for (const d of KNOWLEDGE_DOMAINS) {
      const done = d.modules.filter((_, idx) =>
        completedModules.includes(`${d.id}-${idx}`)
      ).length;
      map.set(d.id, { done, total: d.modules.length });
    }
    return map;
  }, [completedModules]);

  const byId = (id: number) => HANDBOOK_CHAPTERS.find((c) => c.domainId === id)!;

  const arrowColor = isDark ? '#60a5fa' : '#0284c7';
  const mutedStroke = isDark ? 'rgba(148,163,184,0.34)' : 'rgba(100,116,139,0.38)';
  const activeStep = activeTrace?.steps[traceStepIdx] ?? null;

  const visitedActors = useMemo(() => {
    if (!activeTrace) return new Set<ArchitectureActor>();
    return new Set(activeTrace.steps.slice(0, traceStepIdx + 1).map((s) => s.actor));
  }, [activeTrace, traceStepIdx]);

  const selectTrace = (id: string) => {
    setIsPlaying(false);
    if (id === 'none' || id === traceId) {
      setTraceId('none');
      setTraceStepIdx(0);
      return;
    }
    setTraceId(id);
    setTraceStepIdx(0);
  };

  const renderSvgNode = (node: NodeGeom) => {
    const ch = byId(node.domainId);
    const brief = FULLSTACK_NODE_BRIEFS[node.domainId];
    const isChapterSelected = selectedDomainId === node.domainId;
    const isTraceActive = activeStep?.actor === node.domainId;
    const isTraceVisited = visitedActors.has(node.domainId);
    const isDimmed = Boolean(activeTrace) && !isTraceVisited && !isTraceActive;

    const count = countsByDomain.get(node.domainId) ?? 0;
    const mastery = masteryByDomain.get(node.domainId) ?? { done: 0, total: 1 };
    const masteryPct = Math.round((mastery.done / Math.max(mastery.total, 1)) * 100);

    const isHighlighted = isTraceActive || (!activeTrace && isChapterSelected);

    const palette = (() => {
      if (isHighlighted) {
        return {
          fill: isTraceActive ? '#0284c7' : '#2563eb',
          stroke: isDark ? '#e0f2fe' : '#0f172a',
          kicker: '#e0f2fe',
          title: '#ffffff',
          sub: '#eff6ff',
          count: '#dbeafe',
          barTrack: 'rgba(255,255,255,0.28)',
          barFill: '#fde68a',
        };
      }
      if (node.tier === 'foundation') {
        return isDark
          ? {
              fill: '#11294f',
              stroke: isTraceVisited ? '#38bdf8' : 'rgba(125,211,252,0.38)',
              kicker: '#7dd3fc',
              title: '#f8fafc',
              sub: '#bfdbfe',
              count: '#93c5fd',
              barTrack: 'rgba(148,163,184,0.2)',
              barFill: '#38bdf8',
            }
          : {
              fill: '#ffffff',
              stroke: isTraceVisited ? '#0284c7' : '#cbd5e1',
              kicker: '#0369a1',
              title: '#0f172a',
              sub: '#475569',
              count: '#64748b',
              barTrack: '#e2e8f0',
              barFill: '#0284c7',
            };
      }
      if (node.tier === 'rail') {
        return isDark
          ? {
              fill: '#132a46',
              stroke: isTraceVisited ? '#34d399' : 'rgba(52,211,153,0.38)',
              kicker: '#6ee7b7',
              title: '#f8fafc',
              sub: '#cbd5e1',
              count: '#a7f3d0',
              barTrack: 'rgba(148,163,184,0.2)',
              barFill: '#34d399',
            }
          : {
              fill: '#ffffff',
              stroke: isTraceVisited ? '#059669' : '#cbd5e1',
              kicker: '#047857',
              title: '#0f172a',
              sub: '#475569',
              count: '#64748b',
              barTrack: '#e2e8f0',
              barFill: '#059669',
            };
      }
      return isDark
        ? {
            fill: '#153160',
            stroke: isTraceVisited ? '#60a5fa' : 'rgba(96,165,250,0.48)',
            kicker: '#93c5fd',
            title: '#ffffff',
            sub: '#dbeafe',
            count: '#bfdbfe',
            barTrack: 'rgba(148,163,184,0.2)',
            barFill: '#60a5fa',
          }
        : {
            fill: '#ffffff',
            stroke: isTraceVisited ? '#2563eb' : '#93c5fd',
            kicker: '#1d4ed8',
            title: '#0f172a',
            sub: '#475569',
            count: '#64748b',
            barTrack: '#e2e8f0',
            barFill: '#2563eb',
          };
    })();

    const traceIdx = activeTrace
      ? activeTrace.steps.findIndex((s) => s.actor === node.domainId)
      : -1;

    return (
      <g
        key={node.domainId}
        role="button"
        tabIndex={0}
        aria-pressed={isChapterSelected}
        aria-label={`切换到第 0${ch.domainId} 章 ${ch.shortTitle}，共 ${count} 条知识，已读 ${mastery.done}/${mastery.total}`}
        onClick={() => onSelectDomain(node.domainId)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectDomain(node.domainId);
          }
        }}
        style={{
          cursor: 'pointer',
          opacity: isDimmed ? 0.36 : 1,
          transition: 'opacity 180ms ease',
        }}
      >
        <rect
          x={node.x}
          y={node.y}
          width={node.w}
          height={node.h}
          rx="12"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={isHighlighted ? 2.4 : isTraceVisited ? 2 : 1.35}
        />
        <text
          x={node.x + 14}
          y={node.y + 21}
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
          fill={palette.kicker}
        >
          0{ch.domainId} · {brief.badge}
        </text>
        <text
          x={node.x + node.w - 14}
          y={node.y + 21}
          textAnchor="end"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
          fill={palette.count}
        >
          {count} 条
        </text>
        <text
          x={node.x + 14}
          y={node.y + (node.tier === 'core' ? 48 : 42)}
          fontSize="14.5"
          fontWeight="700"
          fill={palette.title}
        >
          {ch.shortTitle}
        </text>
        <text
          x={node.x + 14}
          y={node.y + (node.tier === 'core' ? 71 : 58)}
          fontSize="11"
          fill={palette.sub}
        >
          {brief.shortDesc}
        </text>

        {/* Mastery micro progress bar inside each node */}
        <rect
          x={node.x + 14}
          y={node.y + node.h - 11}
          width={node.w - 58}
          height={4}
          rx={2}
          fill={palette.barTrack}
        />
        {masteryPct > 0 && (
          <rect
            x={node.x + 14}
            y={node.y + node.h - 11}
            width={Math.max(4, ((node.w - 58) * masteryPct) / 100)}
            height={4}
            rx={2}
            fill={palette.barFill}
          />
        )}
        <text
          x={node.x + node.w - 14}
          y={node.y + node.h - 6.5}
          textAnchor="end"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          fill={palette.count}
        >
          {mastery.done}/{mastery.total}
        </text>

        {/* Step badge during active scenario trace */}
        {traceIdx >= 0 && (
          <g>
            <circle
              cx={node.x + node.w - 6}
              cy={node.y + 4}
              r="11"
              fill={traceIdx === traceStepIdx ? '#f59e0b' : isDark ? '#0f172a' : '#1e293b'}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <text
              x={node.x + node.w - 6}
              y={node.y + 8}
              textAnchor="middle"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fill={traceIdx === traceStepIdx ? '#0f172a' : '#ffffff'}
            >
              {traceIdx + 1}
            </text>
          </g>
        )}
      </g>
    );
  };

  const userActive = activeStep?.actor === 'user';
  const userVisited = visitedActors.has('user');
  const userDimmed = Boolean(activeTrace) && !userVisited && !userActive;

  // Dynamic edge-to-edge SVG overlay path connecting consecutive steps without obscuring text
  const traceSegments = useMemo(() => {
    if (!activeTrace) return [];
    const segs: Array<{ key: string; d: string; reached: boolean; isCurrent: boolean }> = [];
    for (let i = 0; i < activeTrace.steps.length - 1; i += 1) {
      segs.push({
        key: `${activeTrace.id}-${i}`,
        d: computeTraceEdgePath(activeTrace.steps[i].actor, activeTrace.steps[i + 1].actor, i),
        reached: i < traceStepIdx,
        isCurrent: i === traceStepIdx - 1,
      });
    }
    return segs;
  }, [activeTrace, traceStepIdx]);

  return (
    <section
      aria-label="一张图看懂全栈知识结构"
      className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-4"
    >
      {/* Header + Scenario Trace Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            一张图看懂：一个 AI 全栈软件怎么拼起来
          </h3>
          <p className="text-xs text-slate-500 dark:text-blue-200/75">
            点击模块直接切换下方精讲章节；或选一条真实业务场景，逐步看懂数据怎么穿过每一层
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/75 text-xs"
          role="group"
          aria-label="切换真实请求链路演示"
        >
          <button
            type="button"
            aria-pressed={traceId === 'none'}
            onClick={() => selectTrace('none')}
            className={`px-2.5 py-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 transition-colors ${
              traceId === 'none'
                ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            结构总览
          </button>
          {ARCHITECTURE_TRACES.map((t) => {
            const active = traceId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => selectTrace(t.id)}
                className={`px-2.5 py-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Architecture SVG */}
      <figure className="rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-950/45 p-3 sm:p-4 overflow-x-auto">
        <svg
          viewBox="0 0 848 386"
          className="w-full min-w-[700px] h-auto block select-none"
          role="img"
          aria-label="全栈软件三层互动架构图：请求主链路（前端 04、后端与库 03、AI 06），地基层（计算机地基 01、产品与需求 02），以及全程护航轨（AI 协作 05、质量安全 07、部署运营 08）"
        >
          <defs>
            <marker
              id="fs-map-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={arrowColor} />
            </marker>
            <marker
              id="fs-map-return"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={isDark ? '#34d399' : '#059669'} />
            </marker>
            <marker
              id="fs-map-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={mutedStroke} />
            </marker>
            <marker
              id="fs-trace-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
            </marker>
          </defs>

          {/* Zone 1: Live Runtime Request Flow */}
          <rect
            x="16"
            y="12"
            width="816"
            height="156"
            rx="14"
            fill={isDark ? 'rgba(37,99,235,0.08)' : 'rgba(239,246,255,0.72)'}
            stroke={isDark ? 'rgba(96,165,250,0.24)' : 'rgba(147,197,253,0.7)'}
          />
          <text
            x="32"
            y="36"
            fontSize="11.5"
            fontWeight="700"
            fill={isDark ? '#93c5fd' : '#1d4ed8'}
          >
            运行时主链路：请求向右穿过三层，校验与结果向左返回（每个模块右下角为你的已读章节数）
          </text>

          {/* User terminal anchor */}
          <g style={{ opacity: userDimmed ? 0.36 : 1, transition: 'opacity 180ms ease' }}>
            <rect
              x="32"
              y="66"
              width="98"
              height="74"
              rx="12"
              fill={userActive ? '#0284c7' : isDark ? '#1e293b' : '#f1f5f9'}
              stroke={userActive ? '#0f172a' : userVisited ? '#0284c7' : isDark ? '#475569' : '#94a3b8'}
              strokeWidth={userActive ? 2.4 : 1.3}
              strokeDasharray={userActive ? undefined : '4 3'}
            />
            <text
              x="81"
              y="98"
              textAnchor="middle"
              fontSize="12.5"
              fontWeight="700"
              fill={userActive ? '#ffffff' : isDark ? '#f1f5f9' : '#0f172a'}
            >
              用户终端
            </text>
            <text
              x="81"
              y="119"
              textAnchor="middle"
              fontSize="10.5"
              fill={userActive ? '#e0f2fe' : isDark ? '#94a3b8' : '#64748b'}
            >
              手机 / 浏览器
            </text>
          </g>

          {/* Structural bidirectional request/response arrows (shown clearly in overview mode) */}
          <g style={{ opacity: activeTrace ? 0.2 : 1, transition: 'opacity 180ms ease' }}>
            <line x1="130" y1="95" x2="159" y2="95" stroke={arrowColor} strokeWidth="2" markerEnd="url(#fs-map-arrow)" />
            <line x1="162" y1="114" x2="133" y2="114" stroke={isDark ? '#34d399' : '#059669'} strokeWidth="1.6" strokeDasharray="3 2" markerEnd="url(#fs-map-return)" />

            <line x1="366" y1="95" x2="395" y2="95" stroke={arrowColor} strokeWidth="2" markerEnd="url(#fs-map-arrow)" />
            <line x1="398" y1="114" x2="369" y2="114" stroke={isDark ? '#34d399' : '#059669'} strokeWidth="1.6" strokeDasharray="3 2" markerEnd="url(#fs-map-return)" />

            <line x1="602" y1="95" x2="631" y2="95" stroke={arrowColor} strokeWidth="2" markerEnd="url(#fs-map-arrow)" />
            <line x1="634" y1="114" x2="605" y2="114" stroke={isDark ? '#34d399' : '#059669'} strokeWidth="1.6" strokeDasharray="3 2" markerEnd="url(#fs-map-return)" />
          </g>

          {/* Zone 2: Ground Foundation */}
          <text
            x="32"
            y="184"
            fontSize="11.5"
            fontWeight="700"
            fill={isDark ? '#7dd3fc' : '#0369a1'}
          >
            开工地基：写第一行代码前先站稳这两块
          </text>
          <line x1="224" y1="192" x2="224" y2="171" stroke={mutedStroke} strokeWidth="1.5" strokeDasharray="3 3" markerEnd="url(#fs-map-muted)" />
          <line x1="627" y1="192" x2="627" y2="171" stroke={mutedStroke} strokeWidth="1.5" strokeDasharray="3 3" markerEnd="url(#fs-map-muted)" />

          {/* Zone 3: Cross-cutting Rail */}
          <rect
            x="16"
            y="276"
            width="816"
            height="102"
            rx="14"
            fill={isDark ? 'rgba(16,185,129,0.06)' : 'rgba(236,253,245,0.58)'}
            stroke={isDark ? 'rgba(52,211,153,0.24)' : 'rgba(16,185,129,0.34)'}
            strokeDasharray="6 4"
          />
          <text
            x="32"
            y="293"
            fontSize="10.5"
            fontWeight="700"
            fill={isDark ? '#6ee7b7' : '#047857'}
          >
            全程护航轨（从第一天写代码到上线收款，持续贯穿上面每一层）
          </text>

          {/* Support ties from rail up */}
          {[156, 424, 693].map((cx) => (
            <line
              key={`rail-up-${cx}`}
              x1={cx}
              y1="276"
              x2={cx}
              y2="266"
              stroke={isDark ? 'rgba(52,211,153,0.32)' : 'rgba(5,150,105,0.3)'}
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
          ))}

          {/* Architecture Nodes */}
          {CORE_AND_FOUNDATION.map(renderSvgNode)}
          {RAIL_NODES.map(renderSvgNode)}

          {/* Scenario Trace Overlay Curves */}
          {traceSegments.map((seg) => (
            <path
              key={seg.key}
              d={seg.d}
              fill="none"
              stroke="#f59e0b"
              strokeWidth={seg.isCurrent ? 3.5 : seg.reached ? 2.5 : 1.5}
              strokeOpacity={seg.reached ? 0.95 : 0.25}
              strokeDasharray={seg.reached ? undefined : '5 5'}
              markerEnd="url(#fs-trace-arrow)"
              style={{ pointerEvents: 'none', transition: 'stroke-opacity 180ms ease' }}
            />
          ))}
        </svg>
        <figcaption className="sr-only">
          交互式全栈知识架构图：点击 01 至 08 任一模块可切换下方图解章节，或选择业务场景逐步观察数据流向。
        </figcaption>
      </figure>

      {/* Active Scenario Stepper Panel OR Compact Legend */}
      {activeTrace && activeStep ? (
        <div className="rounded-xl p-4 bg-amber-50/75 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-400/25 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-amber-900 dark:text-amber-200 tabular-nums">
                链路演练：{activeTrace.title} · 第 {traceStepIdx + 1} / {activeTrace.steps.length} 步
              </div>
              <p className="text-xs text-amber-900/80 dark:text-amber-100/80">
                {activeTrace.summary}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label="上一步"
                disabled={traceStepIdx === 0}
                onClick={() => {
                  setIsPlaying(false);
                  setTraceStepIdx((p) => Math.max(0, p - 1));
                }}
                className="p-1.5 rounded-lg border border-amber-300/70 dark:border-amber-400/30 text-amber-900 dark:text-amber-100 disabled:opacity-40 hover:bg-amber-100/70 dark:hover:bg-amber-500/20"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (traceStepIdx >= activeTrace.steps.length - 1) {
                    setTraceStepIdx(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((v) => !v);
                  }
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 whitespace-nowrap"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>暂停</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{traceStepIdx >= activeTrace.steps.length - 1 ? '重播' : '自动播放'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                aria-label="下一步"
                disabled={traceStepIdx >= activeTrace.steps.length - 1}
                onClick={() => {
                  setIsPlaying(false);
                  setTraceStepIdx((p) => Math.min(activeTrace.steps.length - 1, p + 1));
                }}
                className="p-1.5 rounded-lg border border-amber-300/70 dark:border-amber-400/30 text-amber-900 dark:text-amber-100 disabled:opacity-40 hover:bg-amber-100/70 dark:hover:bg-amber-500/20"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="重置链路"
                onClick={() => {
                  setIsPlaying(false);
                  setTraceStepIdx(0);
                }}
                className="p-1.5 rounded-lg text-amber-800 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-500/20"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {activeTrace.steps.map((s, idx) => {
              const isCurr = idx === traceStepIdx;
              const isPast = idx < traceStepIdx;
              return (
                <button
                  key={`${activeTrace.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setTraceStepIdx(idx);
                  }}
                  className={`text-left p-2.5 rounded-lg border transition-colors ${
                    isCurr
                      ? 'bg-white dark:bg-slate-900 border-amber-500 shadow-xs'
                      : isPast
                      ? 'bg-white/65 dark:bg-slate-900/45 border-amber-300/60 dark:border-amber-400/25'
                      : 'bg-white/35 dark:bg-slate-900/25 border-transparent hover:border-amber-300/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10.5px] font-mono font-bold tabular-nums">
                    <span className="text-amber-700 dark:text-amber-300">0{idx + 1} · {shortActorName(s.actor)}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{s.label}</div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-blue-200/75 truncate mt-0.5">
                    {s.packet}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs border-t border-amber-200/75 dark:border-amber-400/20">
            <div className="text-slate-800 dark:text-blue-50 leading-relaxed">
              <strong>当前节点（{shortActorName(activeStep.actor)}）：</strong>
              {activeStep.detail}
              <span className="ml-2 text-amber-800 dark:text-amber-200 font-medium">
                底线：{activeTrace.guardNote}
              </span>
            </div>
            {typeof activeStep.actor === 'number' && (
              <button
                type="button"
                onClick={() => onSelectDomain(activeStep.actor as number)}
                className="font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
              >
                去第 0{activeStep.actor} 章精读 →
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-blue-200/75 tabular-nums">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>实线蓝箭：用户请求</span>
            <span aria-hidden="true">·</span>
            <span>虚线绿箭：校验与结果返回</span>
            <span aria-hidden="true">·</span>
            <span>底层：地基与需求</span>
            <span aria-hidden="true">·</span>
            <span>虚线绿框：全程护航</span>
          </div>
          <span className="text-slate-700 dark:text-sky-200 font-medium">
            当前正在阅读：0{selectedDomainId} {byId(selectedDomainId).shortTitle} — {FULLSTACK_NODE_BRIEFS[selectedDomainId]?.layerRole}
          </span>
        </div>
      )}
    </section>
  );
}
