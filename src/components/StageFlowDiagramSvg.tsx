import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { EnrichedKnowledgeEntry } from '../data/knowledgeChapterContent';
import { STAGE_FLOW_ANNOTATIONS } from '../data/knowledgeDiagramMeta';
import type { StageVisualGuide } from '../data/stageVisualData';

interface StageFlowDiagramSvgProps {
  guide: StageVisualGuide;
  entries: EnrichedKnowledgeEntry[];
  isDark: boolean;
}

const LEVEL_CONFIG = [
  { key: '必备', color: 'bg-blue-600 dark:bg-sky-500', text: 'text-blue-700 dark:text-sky-300' },
  { key: '常用', color: 'bg-indigo-500 dark:bg-indigo-400', text: 'text-indigo-700 dark:text-indigo-300' },
  { key: '进阶', color: 'bg-amber-500 dark:bg-amber-400', text: 'text-amber-700 dark:text-amber-300' },
  { key: '选修', color: 'bg-slate-400 dark:bg-slate-500', text: 'text-slate-600 dark:text-slate-300' },
] as const;

export function StageFlowDiagramSvg({ guide, entries, isDark }: StageFlowDiagramSvgProps) {
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);

  useEffect(() => {
    setActiveStepIdx(0);
  }, [guide.stageNo]);

  const annotations = STAGE_FLOW_ANNOTATIONS[guide.stageNo];
  const activeNode = guide.flowNodes[activeStepIdx] ?? guide.flowNodes[0];
  const activeNote = annotations?.[activeStepIdx];

  const stats = useMemo(() => {
    const levelCounts = { 必备: 0, 常用: 0, 进阶: 0, 选修: 0 };
    const kindCounts = new Map<string, number>();
    const moduleMap = new Map<string, number>();

    for (const e of entries) {
      if (e.item.level in levelCounts) {
        levelCounts[e.item.level as keyof typeof levelCounts] += 1;
      }
      kindCounts.set(e.item.kind, (kindCounts.get(e.item.kind) ?? 0) + 1);
      moduleMap.set(e.moduleName, (moduleMap.get(e.moduleName) ?? 0) + 1);
    }

    const topModules = [...moduleMap.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);

    return {
      total: entries.length,
      levelCounts,
      kindSummary: (
        [
          ['知识', kindCounts.get('knowledge') ?? 0],
          ['工具', kindCounts.get('tool') ?? 0],
          ['排错', kindCounts.get('trouble') ?? 0],
          ['概念', kindCounts.get('concept') ?? 0],
          ['模板', kindCounts.get('template') ?? 0],
          ['场景', kindCounts.get('scenario') ?? 0],
        ] as const
      ).filter(([, c]) => c > 0),
      topModules,
      maxModCount: topModules[0]?.count ?? 1,
    };
  }, [entries]);

  const tonePalette = (tone: 'input' | 'process' | 'core' | 'output', active: boolean) => {
    if (active) {
      const fill =
        tone === 'core'
          ? '#d97706'
          : tone === 'output'
          ? '#059669'
          : tone === 'process'
          ? '#4f46e5'
          : '#0284c7';
      return { fill, stroke: isDark ? '#f0f9ff' : '#0f172a', label: '#fef3c7', title: '#ffffff', sub: '#eff6ff' };
    }
    if (tone === 'input') {
      return isDark
        ? { fill: '#10294f', stroke: '#38bdf8', label: '#7dd3fc', title: '#f8fafc', sub: '#cbd5e1' }
        : { fill: '#f0f9ff', stroke: '#0284c7', label: '#0369a1', title: '#0f172a', sub: '#475569' };
    }
    if (tone === 'process') {
      return isDark
        ? { fill: '#1f2354', stroke: '#818cf8', label: '#c7d2fe', title: '#f8fafc', sub: '#cbd5e1' }
        : { fill: '#eef2ff', stroke: '#4f46e5', label: '#4338ca', title: '#0f172a', sub: '#475569' };
    }
    if (tone === 'core') {
      return isDark
        ? { fill: '#3b2810', stroke: '#f59e0b', label: '#fde68a', title: '#f8fafc', sub: '#cbd5e1' }
        : { fill: '#fffbeb', stroke: '#d97706', label: '#b45309', title: '#0f172a', sub: '#475569' };
    }
    return isDark
      ? { fill: '#0b362b', stroke: '#34d399', label: '#6ee7b7', title: '#f8fafc', sub: '#cbd5e1' }
      : { fill: '#ecfdf5', stroke: '#059669', label: '#047857', title: '#0f172a', sub: '#475569' };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left: Interactive 4-step bespoke SVG learning flow diagram */}
      <figure className="lg:col-span-8 rounded-xl border border-slate-200/85 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-950/40 p-4 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            {guide.flowTitle}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-blue-200/70">
            点击任意步骤卡片查看交付物与避坑点
          </span>
        </div>

        <div className="overflow-x-auto py-1">
          <svg
            viewBox="0 0 760 120"
            className="w-full min-w-[560px] h-auto block select-none"
            role="img"
            aria-label={guide.flowTitle}
          >
            <defs>
              <marker
                id={`stage-flow-arrow-${guide.stageNo}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={isDark ? '#7dd3fc' : '#0284c7'} />
              </marker>
            </defs>

            {guide.flowNodes.map((node, idx) => {
              const x = 8 + idx * 192;
              const isActive = idx === activeStepIdx;
              const pal = tonePalette(node.tone, isActive);
              return (
                <g
                  key={node.label}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isActive}
                  aria-label={`查看 ${node.label} ${node.title}`}
                  onClick={() => setActiveStepIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveStepIdx(idx);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {idx < 3 && (
                    <line
                      x1={x + 168}
                      y1="60"
                      x2={x + 189}
                      y2="60"
                      stroke={isDark ? '#7dd3fc' : '#0284c7'}
                      strokeWidth={idx < activeStepIdx ? 2.4 : 1.8}
                      markerEnd={`url(#stage-flow-arrow-${guide.stageNo})`}
                    />
                  )}
                  <rect
                    x={x}
                    y="14"
                    width="168"
                    height="92"
                    rx="12"
                    fill={pal.fill}
                    stroke={pal.stroke}
                    strokeWidth={isActive ? 2.5 : 1.5}
                  />
                  <text
                    x={x + 84}
                    y="39"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fill={pal.label}
                  >
                    {node.label}
                  </text>
                  <text
                    x={x + 84}
                    y="64"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill={pal.title}
                  >
                    {node.title}
                  </text>
                  <text
                    x={x + 84}
                    y="87"
                    textAnchor="middle"
                    fontSize="10.5"
                    fill={pal.sub}
                  >
                    {node.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Focused Deliverable / Pitfall Spotlight */}
        {activeNote && (
          <div className="rounded-lg p-3 bg-white dark:bg-slate-900/65 border border-slate-200/80 dark:border-blue-400/20 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="flex items-start gap-2 text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                <strong>{activeNode.title}交付标准：</strong>
                {activeNote.deliverable}
              </span>
            </div>
            <div className="flex items-start gap-2 text-rose-800 dark:text-rose-200">
              <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <span>
                <strong>避坑提示：</strong>
                {activeNote.pitfall}
              </span>
            </div>
          </div>
        )}

        <figcaption className="text-xs text-slate-500 dark:text-blue-200/75 leading-relaxed">
          {guide.flowCaption}
        </figcaption>
      </figure>

      {/* Right: Real Knowledge Composition Visual Bars */}
      <div className="lg:col-span-4 rounded-xl border border-slate-200/85 dark:border-blue-400/20 bg-slate-50/70 dark:bg-slate-950/40 p-4 flex flex-col justify-between gap-4 text-xs">
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-bold text-slate-900 dark:text-white">本阶段知识构成</span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-blue-200/75 tabular-nums">
              {stats.total} 条真实条目
            </span>
          </div>

          <div
            className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200/80 dark:bg-slate-800"
            role="img"
            aria-label={`必备 ${stats.levelCounts.必备}，常用 ${stats.levelCounts.常用}，进阶 ${stats.levelCounts.进阶}，选修 ${stats.levelCounts.选修}`}
          >
            {LEVEL_CONFIG.map((cfg) => {
              const count = stats.levelCounts[cfg.key];
              if (count <= 0 || stats.total <= 0) return null;
              const pct = (count / stats.total) * 100;
              return (
                <div
                  key={cfg.key}
                  title={`${cfg.key}: ${count} 条 (${Math.round(pct)}%)`}
                  className={`${cfg.color} h-full`}
                  style={{ width: `${pct}%` }}
                />
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-1 tabular-nums text-[11px]">
            {LEVEL_CONFIG.map((cfg) => (
              <div key={cfg.key} className="flex items-center justify-between gap-1">
                <span className={`font-semibold ${cfg.text}`}>{cfg.key}</span>
                <span className="font-mono text-slate-700 dark:text-blue-100">
                  {stats.levelCounts[cfg.key]} 条
                </span>
              </div>
            ))}
          </div>

          {stats.kindSummary.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-1 text-[11px] text-slate-500 dark:text-blue-200/75 tabular-nums">
              {stats.kindSummary.map(([label, count], idx) => (
                <span key={label} className="inline-flex items-center gap-2">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/35">
                      ·
                    </span>
                  )}
                  <span>
                    {label} {count}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        {stats.topModules.length > 0 && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-blue-400/15 space-y-2">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-blue-200/75">
              核心模块占比（Top {stats.topModules.length}）
            </div>
            <div className="space-y-1.5">
              {stats.topModules.map((mod) => {
                const widthPct = Math.max(8, Math.round((mod.count / stats.maxModCount) * 100));
                return (
                  <div key={mod.name} className="space-y-0.5 tabular-nums">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-700 dark:text-blue-100 truncate">
                        {mod.name}
                      </span>
                      <span className="font-mono text-slate-500 dark:text-blue-200/75 shrink-0">
                        {mod.count}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-500 dark:bg-sky-400 transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
