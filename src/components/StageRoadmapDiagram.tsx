import { useState } from 'react';
import { SHORT_STAGE_NAMES } from '../data/knowledgeChapterContent';
import { ROADMAP_LEARNING_PATHS } from '../data/knowledgeDiagramMeta';
import { STAGE_PHASE_META, getStageVisualGuide } from '../data/stageVisualData';

interface StageRoadmapDiagramProps {
  selectedStageNo: number;
  stageSectionCounts: Map<number, number>;
  isDark: boolean;
  onSelectStage: (stageNo: number) => void;
}

interface NodePos {
  stageNo: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

const MAIN_NODES: NodePos[] = [
  // Phase 1: S0 -> S1 -> S2
  { stageNo: 0, x: 24, y: 60, w: 152, h: 66 },
  { stageNo: 1, x: 204, y: 60, w: 152, h: 66 },
  { stageNo: 2, x: 384, y: 60, w: 152, h: 66 },
  // Phase 2: S3 -> S4 -> S5
  { stageNo: 3, x: 564, y: 60, w: 152, h: 66 },
  { stageNo: 4, x: 744, y: 60, w: 152, h: 66 },
  { stageNo: 5, x: 744, y: 156, w: 152, h: 66 },
  // Phase 3: S6 -> S9 and S5 -> S8 -> S9
  { stageNo: 6, x: 936, y: 60, w: 140, h: 66 },
  { stageNo: 8, x: 936, y: 156, w: 140, h: 66 },
  { stageNo: 9, x: 1104, y: 108, w: 132, h: 66 },
];

export function StageRoadmapDiagram({
  selectedStageNo,
  stageSectionCounts,
  isDark,
  onSelectStage,
}: StageRoadmapDiagramProps) {
  const [pathPresetId, setPathPresetId] = useState<'all' | 'saas-fast' | 'rag-ai'>('all');
  const activePreset =
    ROADMAP_LEARNING_PATHS.find((p) => p.id === pathPresetId) ?? ROADMAP_LEARNING_PATHS[0];
  const inPath = (stageNo: number) => activePreset.stages.includes(stageNo);

  const arrowColor = isDark ? '#60a5fa' : '#0284c7';
  const mutedLine = isDark ? 'rgba(148,163,184,0.35)' : 'rgba(100,116,139,0.45)';
  const s7Active = selectedStageNo === 7;
  const s7Included = inPath(7);

  const edgeOpacity = (from: number, to: number) =>
    pathPresetId === 'all' || (inPath(from) && inPath(to)) ? 1 : 0.2;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            一张图看懂十阶段学习路线（点击节点切换图解）
          </h3>
          <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
            {activePreset.desc}
          </p>
        </div>

        {/* Goal-based path highlighter */}
        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/75 text-xs shrink-0"
          role="group"
          aria-label="按目标高亮推荐学习路径"
        >
          {ROADMAP_LEARNING_PATHS.map((preset) => {
            const active = pathPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setPathPresetId(preset.id);
                  if (!preset.stages.includes(selectedStageNo)) {
                    onSelectStage(preset.stages[0]);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <figure className="rounded-xl border border-slate-200/85 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-950/45 p-3 sm:p-4 overflow-x-auto">
        <svg
          viewBox="0 0 1260 312"
          className="w-full min-w-[820px] h-auto block select-none"
          role="img"
          aria-label="十阶段技术学习路线依赖图，包含筑基入门 S0-S2、全栈主体 S3-S5、交付与 AI 进阶 S6/S8/S9，以及横切全程的 S7"
        >
          <defs>
            <marker
              id="roadmap-arrow"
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
              id="roadmap-arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={mutedLine} />
            </marker>
          </defs>

          {/* Subtle Phase Zone Bands */}
          <rect
            x="12"
            y="14"
            width="536"
            height="220"
            rx="14"
            fill={isDark ? 'rgba(14,165,233,0.08)' : 'rgba(14,165,233,0.06)'}
            stroke={isDark ? 'rgba(56,189,248,0.22)' : 'rgba(2,132,199,0.2)'}
          />
          <text
            x="28"
            y="38"
            fontSize="12"
            fontWeight="700"
            fill={isDark ? '#7dd3fc' : '#0369a1'}
          >
            第一阶 · 筑基入门（S0–S2）
          </text>

          <rect
            x="556"
            y="14"
            width="352"
            height="220"
            rx="14"
            fill={isDark ? 'rgba(99,102,241,0.10)' : 'rgba(99,102,241,0.06)'}
            stroke={isDark ? 'rgba(129,140,248,0.25)' : 'rgba(79,70,229,0.2)'}
          />
          <text
            x="572"
            y="38"
            fontSize="12"
            fontWeight="700"
            fill={isDark ? '#c7d2fe' : '#4338ca'}
          >
            第二阶 · 全栈主体（S3–S5）
          </text>

          <rect
            x="920"
            y="14"
            width="328"
            height="220"
            rx="14"
            fill={isDark ? 'rgba(16,185,129,0.09)' : 'rgba(16,185,129,0.06)'}
            stroke={isDark ? 'rgba(52,211,153,0.24)' : 'rgba(5,150,105,0.2)'}
          />
          <text
            x="936"
            y="38"
            fontSize="12"
            fontWeight="700"
            fill={isDark ? '#6ee7b7' : '#047857'}
          >
            第三阶 · 部署、AI 与运营
          </text>

          {/* Main Dependency Arrows (respect path preset dimming) */}
          <line x1="176" y1="93" x2="201" y2="93" stroke={arrowColor} strokeWidth="2" opacity={edgeOpacity(0, 1)} markerEnd="url(#roadmap-arrow)" />
          <line x1="356" y1="93" x2="381" y2="93" stroke={arrowColor} strokeWidth="2" opacity={edgeOpacity(1, 2)} markerEnd="url(#roadmap-arrow)" />
          <line x1="536" y1="93" x2="561" y2="93" stroke={arrowColor} strokeWidth="2" opacity={edgeOpacity(2, 3)} markerEnd="url(#roadmap-arrow)" />
          <line x1="716" y1="93" x2="741" y2="93" stroke={arrowColor} strokeWidth="2" opacity={edgeOpacity(3, 4)} markerEnd="url(#roadmap-arrow)" />
          <line x1="820" y1="126" x2="820" y2="153" stroke={arrowColor} strokeWidth="2" opacity={edgeOpacity(4, 5)} markerEnd="url(#roadmap-arrow)" />
          <line x1="896" y1="93" x2="933" y2="93" stroke={arrowColor} strokeWidth="2" opacity={edgeOpacity(4, 6)} markerEnd="url(#roadmap-arrow)" />
          <line x1="896" y1="189" x2="933" y2="189" stroke={arrowColor} strokeWidth="2" opacity={edgeOpacity(5, 8)} markerEnd="url(#roadmap-arrow)" />
          <path d="M 1076 93 L 1090 93 L 1090 128 L 1101 128" fill="none" stroke={arrowColor} strokeWidth="2" opacity={edgeOpacity(6, 9)} markerEnd="url(#roadmap-arrow)" />
          <path d="M 1076 189 L 1090 189 L 1090 154 L 1101 154" fill="none" stroke={arrowColor} strokeWidth="2" opacity={edgeOpacity(8, 9)} markerEnd="url(#roadmap-arrow)" />

          {/* Small skip-bridge hint when preset skips S1 */}
          {pathPresetId === 'rag-ai' && (
            <path
              d="M 100 126 C 100 182, 460 182, 460 129"
              fill="none"
              stroke={arrowColor}
              strokeWidth="2"
              strokeDasharray="5 4"
              markerEnd="url(#roadmap-arrow)"
            />
          )}

          {/* Small explanatory label for the branch */}
          <text
            x="647"
            y="184"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="600"
            fill={isDark ? '#a5b4fc' : '#4338ca'}
          >
            AI 知识库：S4 → S5 → S8
          </text>
          <text
            x="647"
            y="202"
            textAnchor="middle"
            fontSize="10.5"
            fill={isDark ? '#94a3b8' : '#64748b'}
          >
            常规 SaaS：S4 → S6 → S9
          </text>

          {/* Main Stage Nodes */}
          {MAIN_NODES.map((node) => {
            const active = selectedStageNo === node.stageNo;
            const included = inPath(node.stageNo);
            const guide = getStageVisualGuide(node.stageNo);
            const secCount = stageSectionCounts.get(node.stageNo) ?? 0;
            const baseStroke =
              guide.phase === 'foundation'
                ? '#0284c7'
                : guide.phase === 'core'
                ? '#4f46e5'
                : '#059669';
            const fill = active
              ? guide.phase === 'foundation'
                ? '#0284c7'
                : guide.phase === 'core'
                ? '#4f46e5'
                : '#059669'
              : isDark
              ? '#0f2554'
              : '#ffffff';

            return (
              <g
                key={node.stageNo}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={`切换到 Stage ${node.stageNo}：${SHORT_STAGE_NAMES[node.stageNo]}，共 ${secCount} 节`}
                onClick={() => onSelectStage(node.stageNo)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStage(node.stageNo);
                  }
                }}
                style={{
                  cursor: 'pointer',
                  opacity: included ? 1 : 0.28,
                  transition: 'opacity 180ms ease',
                }}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx="11"
                  fill={fill}
                  stroke={active ? (isDark ? '#e0f2fe' : '#0f172a') : baseStroke}
                  strokeWidth={active ? 2.6 : 1.4}
                />
                <text
                  x={node.x + 12}
                  y={node.y + 22}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill={active ? '#e0f2fe' : isDark ? '#7dd3fc' : baseStroke}
                >
                  S{node.stageNo}
                </text>
                <text
                  x={node.x + node.w - 12}
                  y={node.y + 22}
                  textAnchor="end"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill={active ? '#f0f9ff' : isDark ? '#94a3b8' : '#64748b'}
                >
                  {secCount} 节
                </text>
                <text
                  x={node.x + 12}
                  y={node.y + 46}
                  fontSize="13"
                  fontWeight="700"
                  fill={active ? '#ffffff' : isDark ? '#f8fafc' : '#0f172a'}
                >
                  {SHORT_STAGE_NAMES[node.stageNo]}
                </text>
              </g>
            );
          })}

          {/* Vertical dashed ties from S7 cross-cutting rail up to main stages */}
          {[100, 460, 640, 820, 1006, 1170].map((cx) => (
            <line
              key={`tie-${cx}`}
              x1={cx}
              y1="252"
              x2={cx}
              y2="236"
              stroke={mutedLine}
              strokeWidth="1.5"
              strokeDasharray="3 3"
              markerEnd="url(#roadmap-arrow-muted)"
            />
          ))}

          {/* Cross-cutting S7 Foundation Rail */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={s7Active}
            aria-label={`切换到 Stage 7：工程化与可观测，共 ${stageSectionCounts.get(7) ?? 0} 节`}
            onClick={() => onSelectStage(7)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectStage(7);
              }
            }}
            style={{
              cursor: 'pointer',
              opacity: s7Included ? 1 : 0.35,
              transition: 'opacity 180ms ease',
            }}
          >
            <rect
              x="12"
              y="252"
              width="1236"
              height="48"
              rx="11"
              fill={
                s7Active
                  ? '#d97706'
                  : isDark
                  ? 'rgba(217,119,6,0.16)'
                  : 'rgba(245,158,11,0.12)'
              }
              stroke={s7Active ? (isDark ? '#fef3c7' : '#78350f') : '#d97706'}
              strokeWidth={s7Active ? 2.5 : 1.5}
              strokeDasharray={s7Active ? undefined : '6 4'}
            />
            <text
              x="30"
              y="281"
              fontSize="13"
              fontWeight="700"
              fill={s7Active ? '#ffffff' : isDark ? '#fde68a' : '#92400e'}
            >
              S7 · 工程化与可观测（横切底座 · 从 S0 到 S9 全程同步执行：Git / 类型检查 / 单测 / 安全扫描 / 日志告警）
            </text>
            <text
              x="1228"
              y="281"
              textAnchor="end"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fill={s7Active ? '#fef3c7' : isDark ? '#fcd34d' : '#b45309'}
            >
              {stageSectionCounts.get(7) ?? 0} 节 →
            </text>
          </g>
        </svg>
        <figcaption className="sr-only">
          十阶段技术学习路线依赖图：点击任一阶段即可在下方查看该阶段的流程示意图、知识构成与核心条目。
        </figcaption>
      </figure>

      {/* Clean horizontal stage jump strip + separate aligned legend */}
      <div className="space-y-2">
        <div
          role="tablist"
          aria-label="快速切换学习阶段"
          className="flex flex-wrap items-center gap-1.5"
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((no) => {
            const active = selectedStageNo === no;
            const included = inPath(no);
            return (
              <button
                key={no}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectStage(no)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  active
                    ? 'bg-blue-600 text-white'
                    : included
                    ? 'text-slate-700 dark:text-blue-100 hover:bg-slate-100 dark:hover:bg-blue-900/40'
                    : 'text-slate-400 dark:text-blue-200/35 hover:text-slate-700 dark:hover:text-blue-100'
                }`}
              >
                S{no} · {SHORT_STAGE_NAMES[no]}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-blue-200/70 tabular-nums pt-0.5">
          {STAGE_PHASE_META.map((ph) => (
            <span key={ph.id} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-xs ${
                  ph.id === 'foundation'
                    ? 'bg-sky-500'
                    : ph.id === 'core'
                    ? 'bg-indigo-500'
                    : 'bg-emerald-500'
                }`}
              />
              <span>{ph.title.split(' · ')[1]}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
