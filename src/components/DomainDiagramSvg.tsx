import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, XCircle } from 'lucide-react';
import {
  DOMAIN_DIAGRAM_SPECS,
  type InteractiveDiagramNode,
} from '../data/knowledgeDiagramMeta';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import type { SelectedNode } from '../types/panorama';

interface DomainDiagramSvgProps {
  domainId: number;
  isDark: boolean;
  onSelectNode?: (node: SelectedNode) => void;
}

function getPalette(accent: InteractiveDiagramNode['accent'], isDark: boolean, active: boolean) {
  if (active) {
    return {
      fill: accent === 'amber' ? '#d97706' : accent === 'emerald' ? '#059669' : '#2563eb',
      stroke: isDark ? '#f0f9ff' : '#0f172a',
      step: '#fef3c7',
      title: '#ffffff',
      sub: '#eff6ff',
    };
  }
  if (isDark) {
    switch (accent) {
      case 'blue':
        return { fill: '#17356e', stroke: '#60a5fa', step: '#93c5fd', title: '#f8fafc', sub: '#bfdbfe' };
      case 'emerald':
        return { fill: '#0d3b38', stroke: '#34d399', step: '#6ee7b7', title: '#ecfdf5', sub: '#a7f3d0' };
      case 'amber':
        return { fill: '#452c14', stroke: '#fbbf24', step: '#fde68a', title: '#fef3c7', sub: '#fde68a' };
      default:
        return { fill: '#162544', stroke: '#64748b', step: '#cbd5e1', title: '#f1f5f9', sub: '#cbd5e1' };
    }
  }
  switch (accent) {
    case 'blue':
      return { fill: '#eff6ff', stroke: '#60a5fa', step: '#1d4ed8', title: '#1e3a8a', sub: '#2563eb' };
    case 'emerald':
      return { fill: '#ecfdf5', stroke: '#34d399', step: '#047857', title: '#065f46', sub: '#047857' };
    case 'amber':
      return { fill: '#fffbeb', stroke: '#f59e0b', step: '#b45309', title: '#78350f', sub: '#92400e' };
    default:
      return { fill: '#f8fafc', stroke: '#cbd5e1', step: '#475569', title: '#0f172a', sub: '#475569' };
  }
}

export function DomainDiagramSvg({ domainId, isDark, onSelectNode }: DomainDiagramSvgProps) {
  const spec = DOMAIN_DIAGRAM_SPECS[domainId] ?? DOMAIN_DIAGRAM_SPECS[1];
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Reset to step 0 when switching chapters
  useEffect(() => {
    setSelectedIdx(0);
    setIsPlaying(false);
  }, [domainId]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedIdx((prev) => {
        if (prev >= spec.nodes.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isPlaying, spec.nodes.length]);

  const activeNode = spec.nodes[selectedIdx] ?? spec.nodes[0];
  const arrowColor = isDark ? '#60a5fa' : '#64748b';
  const branchColor =
    spec.branch?.tone === 'block'
      ? isDark
        ? '#fb7185'
        : '#e11d48'
      : isDark
      ? '#fbbf24'
      : '#d97706';

  const markerId = `arrow-${domainId}-${isDark ? 'd' : 'l'}`;
  const branchMarkerId = `fb-${domainId}-${isDark ? 'd' : 'l'}`;

  return (
    <figure className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <figcaption className="text-xs font-semibold text-slate-700 dark:text-blue-100">
          {spec.caption}
        </figcaption>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-label="图解上一步"
            disabled={selectedIdx === 0}
            onClick={() => {
              setIsPlaying(false);
              setSelectedIdx((p) => Math.max(0, p - 1));
            }}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-100 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (selectedIdx >= spec.nodes.length - 1) {
                setSelectedIdx(0);
                setIsPlaying(true);
              } else {
                setIsPlaying((v) => !v);
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3 h-3" />
                <span>暂停演示</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3" />
                <span>{selectedIdx >= spec.nodes.length - 1 ? '重播演示' : '分步演示'}</span>
              </>
            )}
          </button>
          <button
            type="button"
            aria-label="图解下一步"
            disabled={selectedIdx >= spec.nodes.length - 1}
            onClick={() => {
              setIsPlaying(false);
              setSelectedIdx((p) => Math.min(spec.nodes.length - 1, p + 1));
            }}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-100 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive SVG Flow + Feedback/Error Branch */}
      <div className="w-full overflow-x-auto rounded-xl bg-slate-50/75 dark:bg-slate-950/45 border border-slate-200/75 dark:border-blue-400/15 p-3 sm:p-4">
        <svg
          viewBox={spec.viewBox}
          role="img"
          aria-label={spec.caption}
          className="w-full min-w-[680px] h-auto block select-none"
        >
          <defs>
            <marker
              id={markerId}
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
              id={branchMarkerId}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={branchColor} />
            </marker>
          </defs>

          {/* Connecting main-path arrows */}
          {spec.nodes.slice(0, -1).map((node, idx) => {
            const next = spec.nodes[idx + 1];
            const passed = idx < selectedIdx;
            return (
              <line
                key={`arr-${idx}`}
                x1={node.x + node.w}
                y1={node.y + node.h / 2}
                x2={next.x - 3}
                y2={next.y + next.h / 2}
                stroke={passed ? (isDark ? '#38bdf8' : '#2563eb') : arrowColor}
                strokeWidth={passed ? 2.5 : 1.8}
                markerEnd={`url(#${markerId})`}
              />
            );
          })}

          {/* Clickable step nodes */}
          {spec.nodes.map((b, idx) => {
            const isActive = idx === selectedIdx;
            const c = getPalette(b.accent, isDark, isActive);
            return (
              <g
                key={b.title}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`第 ${b.stepNo} 步：${b.title}，${b.sub}`}
                onClick={() => {
                  setIsPlaying(false);
                  setSelectedIdx(idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsPlaying(false);
                    setSelectedIdx(idx);
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  rx="12"
                  fill={c.fill}
                  stroke={c.stroke}
                  strokeWidth={isActive ? 2.4 : 1.4}
                />
                <text
                  x={b.x + b.w / 2}
                  y={b.y + 19}
                  textAnchor="middle"
                  fill={c.step}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  STEP {b.stepNo}
                </text>
                <text
                  x={b.x + b.w / 2}
                  y={b.y + 40}
                  textAnchor="middle"
                  fill={c.title}
                  fontSize="13.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, Noto Sans SC, sans-serif"
                >
                  {b.title}
                </text>
                <text
                  x={b.x + b.w / 2}
                  y={b.y + 60}
                  textAnchor="middle"
                  fill={c.sub}
                  fontSize="10.5"
                  fontFamily="Plus Jakarta Sans, Noto Sans SC, sans-serif"
                >
                  {b.sub}
                </text>
              </g>
            );
          })}

          {/* Error / Fallback / Retry Feedback Loop */}
          {spec.branch && (
            <g>
              <path
                d={spec.branch.pathD}
                fill="none"
                stroke={branchColor}
                strokeWidth="1.75"
                strokeDasharray="5 4"
                markerEnd={`url(#${branchMarkerId})`}
              />
              <text
                x={spec.branch.labelX}
                y={spec.branch.labelY}
                textAnchor="middle"
                fill={branchColor}
                fontSize="11"
                fontWeight="600"
                fontFamily="Plus Jakarta Sans, Noto Sans SC, sans-serif"
              >
                {spec.branch.label}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Contextual Spotlight Panel for the Selected Diagram Step */}
      <div className="rounded-xl p-4 bg-white dark:bg-slate-900/60 border border-slate-200/85 dark:border-blue-400/20 grid grid-cols-1 md:grid-cols-12 gap-4 text-xs sm:text-[13px]">
        <div className="md:col-span-6 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 text-xs">
            <span className="font-mono font-bold text-blue-700 dark:text-sky-300 tabular-nums">
              {activeNode.stepNo} / 0{spec.nodes.length}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/40">
              ·
            </span>
            <span className="font-bold text-slate-900 dark:text-white">{activeNode.title}</span>
          </div>
          <p className="text-slate-700 dark:text-blue-100/90 leading-relaxed">
            {activeNode.roleDetail}
          </p>
          {spec.branch && (
            <p className="text-[11.5px] text-slate-500 dark:text-blue-200/75 leading-relaxed pt-0.5">
              <strong className="text-slate-700 dark:text-blue-100">异常回退说明：</strong>
              {spec.branch.explanation}
            </p>
          )}
        </div>

        <div className="md:col-span-6 space-y-2.5">
          <div className="rounded-lg px-3 py-2 bg-slate-900 text-slate-100 font-mono text-[11.5px] overflow-x-auto whitespace-nowrap">
            <span className="text-sky-300 mr-2">{activeNode.ioLabel}:</span>
            <span>{activeNode.ioExample}</span>
          </div>
          <div className="flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
            <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              <strong>常见踩坑：</strong>
              {activeNode.pitfall}
            </span>
          </div>
          {onSelectNode && activeNode.knowledgeIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px]">
              <span className="text-slate-500 dark:text-blue-200/70">对应条目：</span>
              {activeNode.knowledgeIds.map((id) => {
                const title = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
                return (
                  <button
                    key={id}
                    type="button"
                    title={id}
                    onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                    className="font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                  >
                    {title} →
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
