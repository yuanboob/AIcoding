import { useState } from 'react';
import type { SectionVisualDiagram } from '../data/sectionVisualGuides.types';

interface SectionDiagramSvgProps {
  idPrefix: string;
  diagram: SectionVisualDiagram;
  isDark: boolean;
}

/**
 * 章节内嵌交互式图解组件（支持 4 类纯矢量架构图，零文字截断，点击节点/分层/关卡可查看细解）：
 * - flow：步骤流转图 + 可选回退/重试虚线环
 * - compare：2–3 列对照选型图
 * - layers：3–4 层纵向架构栈
 * - gate：输入 → 关卡校验（放行 / 拦截）→ 安全产出
 */
export function SectionDiagramSvg({ idPrefix, diagram, isDark }: SectionDiagramSvgProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  if (diagram.kind === 'flow') {
    const steps = diagram.steps;
    const count = steps.length;
    const cardW = count >= 5 ? 136 : count === 4 ? 170 : 216;
    const gap = count >= 5 ? 20 : count === 4 ? 26 : 36;
    const totalW = 24 + count * cardW + (count - 1) * gap;
    const hasFeedback = Boolean(diagram.feedback);
    const totalH = hasFeedback ? 150 : 108;
    const active = steps[selectedIdx] ?? steps[0];

    const toneColors = (
      tone: 'input' | 'process' | 'core' | 'output' | 'warn' | undefined,
      isAct: boolean
    ) => {
      if (isAct) {
        const fill =
          tone === 'warn'
            ? '#e11d48'
            : tone === 'core'
            ? '#d97706'
            : tone === 'output'
            ? '#059669'
            : tone === 'process'
            ? '#4f46e5'
            : '#0284c7';
        return {
          fill,
          stroke: isDark ? '#f8fafc' : '#0f172a',
          code: '#fef3c7',
          title: '#ffffff',
          sub: '#eff6ff',
        };
      }
      if (tone === 'warn') {
        return isDark
          ? { fill: '#3f1525', stroke: '#fb7185', code: '#fda4af', title: '#f8fafc', sub: '#fecdd3' }
          : { fill: '#fff1f2', stroke: '#e11d48', code: '#be123c', title: '#0f172a', sub: '#881337' };
      }
      if (tone === 'core') {
        return isDark
          ? { fill: '#3a2710', stroke: '#f59e0b', code: '#fde68a', title: '#f8fafc', sub: '#e2e8f0' }
          : { fill: '#fffbeb', stroke: '#d97706', code: '#b45309', title: '#0f172a', sub: '#475569' };
      }
      if (tone === 'output') {
        return isDark
          ? { fill: '#0b3529', stroke: '#34d399', code: '#6ee7b7', title: '#f8fafc', sub: '#e2e8f0' }
          : { fill: '#ecfdf5', stroke: '#059669', code: '#047857', title: '#0f172a', sub: '#475569' };
      }
      if (tone === 'process') {
        return isDark
          ? { fill: '#1f2354', stroke: '#818cf8', code: '#c7d2fe', title: '#f8fafc', sub: '#e2e8f0' }
          : { fill: '#eef2ff', stroke: '#4f46e5', code: '#4338ca', title: '#0f172a', sub: '#475569' };
      }
      return isDark
        ? { fill: '#10294f', stroke: '#38bdf8', code: '#7dd3fc', title: '#f8fafc', sub: '#e2e8f0' }
        : { fill: '#f0f9ff', stroke: '#0284c7', code: '#0369a1', title: '#0f172a', sub: '#475569' };
    };

    const arrowColor = isDark ? '#7dd3fc' : '#0284c7';
    const fb = diagram.feedback;
    const fbFromX = fb ? 12 + fb.fromIdx * (cardW + gap) + cardW / 2 : 0;
    const fbToX = fb ? 12 + fb.toIdx * (cardW + gap) + cardW / 2 : 0;

    return (
      <figure className="space-y-2.5">
        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/80 dark:bg-slate-950/50 p-3">
          <svg
            viewBox={`0 0 ${totalW} ${totalH}`}
            className="w-full min-w-[560px] h-auto block select-none"
            role="img"
            aria-label={diagram.caption}
          >
            <defs>
              <marker
                id={`sf-arr-${idPrefix}`}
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
                id={`sf-fb-${idPrefix}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
              </marker>
            </defs>

            {steps.map((step, idx) => {
              const x = 12 + idx * (cardW + gap);
              const isAct = idx === selectedIdx;
              const pal = toneColors(step.tone, isAct);
              return (
                <g
                  key={`${step.code}-${step.title}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isAct}
                  aria-label={`查看步骤 ${step.code}：${step.title}`}
                  onClick={() => setSelectedIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedIdx(idx);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {idx < count - 1 && (
                    <line
                      x1={x + cardW}
                      y1={53}
                      x2={x + cardW + gap - 3}
                      y2={53}
                      stroke={arrowColor}
                      strokeWidth="1.9"
                      markerEnd={`url(#sf-arr-${idPrefix})`}
                    />
                  )}
                  <rect
                    x={x}
                    y={10}
                    width={cardW}
                    height={86}
                    rx="11"
                    fill={pal.fill}
                    stroke={pal.stroke}
                    strokeWidth={isAct ? 2.4 : 1.35}
                  />
                  <text
                    x={x + cardW / 2}
                    y={32}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fill={pal.code}
                  >
                    STEP {step.code}
                  </text>
                  <text
                    x={x + cardW / 2}
                    y={57}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill={pal.title}
                  >
                    {step.title}
                  </text>
                  <text
                    x={x + cardW / 2}
                    y={79}
                    textAnchor="middle"
                    fontSize="10.2"
                    fill={pal.sub}
                  >
                    {step.sub}
                  </text>
                </g>
              );
            })}

            {fb && (
              <g>
                <path
                  d={`M ${fbFromX} 96 Q ${(fbFromX + fbToX) / 2} 134 ${fbToX} 99`}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="1.7"
                  strokeDasharray="5 4"
                  markerEnd={`url(#sf-fb-${idPrefix})`}
                />
                <text
                  x={(fbFromX + fbToX) / 2}
                  y={140}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="600"
                  fill={isDark ? '#fcd34d' : '#b45309'}
                >
                  {fb.label}
                </text>
              </g>
            )}
          </svg>
        </div>

        <div className="rounded-lg px-3.5 py-2.5 bg-blue-50/75 dark:bg-blue-500/10 border border-blue-200/75 dark:border-blue-400/20 text-xs text-slate-800 dark:text-blue-100 leading-relaxed flex flex-wrap items-baseline justify-between gap-2">
          <span>
            <strong className="font-mono text-blue-700 dark:text-sky-300 mr-1.5">
              {active.code} · {active.title}：
            </strong>
            {active.detail}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-blue-200/65 shrink-0">
            点图上步骤可切换详解
          </span>
        </div>
        <figcaption className="sr-only">{diagram.caption}</figcaption>
      </figure>
    );
  }

  if (diagram.kind === 'compare') {
    const colTone = (tone: 'blue' | 'emerald' | 'amber' | undefined) => {
      if (tone === 'emerald') {
        return {
          wrap: 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-400/25',
          title: 'text-emerald-900 dark:text-emerald-200',
          accent: 'text-emerald-700 dark:text-emerald-300',
        };
      }
      if (tone === 'amber') {
        return {
          wrap: 'bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-400/25',
          title: 'text-amber-900 dark:text-amber-200',
          accent: 'text-amber-700 dark:text-amber-300',
        };
      }
      return {
        wrap: 'bg-sky-50/70 dark:bg-sky-500/10 border-sky-200/80 dark:border-sky-400/25',
        title: 'text-sky-900 dark:text-sky-200',
        accent: 'text-sky-700 dark:text-sky-300',
      };
    };

    return (
      <figure className="space-y-2">
        <div
          className={`grid grid-cols-1 gap-3 ${
            diagram.columns.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
          }`}
        >
          {diagram.columns.map((col) => {
            const pal = colTone(col.tone);
            return (
              <div
                key={col.title}
                className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${pal.wrap}`}
              >
                <div className="space-y-2">
                  <div>
                    <div className={`text-sm font-bold leading-snug ${pal.title}`}>
                      {col.title}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-blue-200/70 mt-0.5">
                      {col.subtitle}
                    </div>
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-blue-50 leading-relaxed">
                    {col.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-1.5">
                        <span aria-hidden="true" className={`font-bold ${pal.accent}`}>
                          ·
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 text-[11px] leading-snug text-slate-600 dark:text-blue-100/85">
                  <strong className={pal.accent}>适用：</strong>
                  {col.whenToUse}
                </div>
              </div>
            );
          })}
        </div>
        <figcaption className="text-[11.5px] text-slate-500 dark:text-blue-200/75">
          {diagram.caption}
        </figcaption>
      </figure>
    );
  }

  if (diagram.kind === 'layers') {
    const active = diagram.layers[selectedIdx] ?? diagram.layers[0];
    const barTone = (tone: 'sky' | 'indigo' | 'amber' | 'emerald' | undefined, isAct: boolean) => {
      if (isAct) {
        return tone === 'amber'
          ? 'bg-amber-600 text-white border-amber-700 dark:border-amber-200'
          : tone === 'emerald'
          ? 'bg-emerald-600 text-white border-emerald-700 dark:border-emerald-200'
          : tone === 'indigo'
          ? 'bg-indigo-600 text-white border-indigo-700 dark:border-indigo-200'
          : 'bg-sky-600 text-white border-sky-700 dark:border-sky-200';
      }
      if (tone === 'amber') {
        return 'bg-amber-50/75 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-400/25 text-slate-900 dark:text-white hover:border-amber-400';
      }
      if (tone === 'emerald') {
        return 'bg-emerald-50/75 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-400/25 text-slate-900 dark:text-white hover:border-emerald-400';
      }
      if (tone === 'indigo') {
        return 'bg-indigo-50/75 dark:bg-indigo-500/10 border-indigo-200/80 dark:border-indigo-400/25 text-slate-900 dark:text-white hover:border-indigo-400';
      }
      return 'bg-sky-50/75 dark:bg-sky-500/10 border-sky-200/80 dark:border-sky-400/25 text-slate-900 dark:text-white hover:border-sky-400';
    };

    return (
      <figure className="space-y-2.5">
        <div className="space-y-1.5" role="group" aria-label="分层架构点击切换详解">
          {diagram.layers.map((layer, idx) => {
            const isAct = idx === selectedIdx;
            return (
              <button
                key={`${layer.level}-${layer.title}`}
                type="button"
                aria-pressed={isAct}
                onClick={() => setSelectedIdx(idx)}
                className={`w-full text-left rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 transition-colors ${barTone(
                  layer.tone,
                  isAct
                )}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                      isAct
                        ? 'bg-white/20 text-white'
                        : 'bg-white/80 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200'
                    }`}
                  >
                    {layer.level}
                  </span>
                  <span className="text-xs sm:text-sm font-bold leading-snug">{layer.title}</span>
                </div>
                <span
                  className={`text-[11px] leading-snug ${
                    isAct ? 'text-white/90' : 'text-slate-600 dark:text-blue-200/80'
                  }`}
                >
                  {layer.summary}
                </span>
              </button>
            );
          })}
        </div>
        <div className="rounded-lg px-3.5 py-2.5 bg-slate-100/85 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-blue-100 leading-relaxed">
          <strong className="text-slate-900 dark:text-white mr-1.5">
            [{active.level}] {active.title}：
          </strong>
          {active.detail}
        </div>
        <figcaption className="sr-only">{diagram.caption}</figcaption>
      </figure>
    );
  }

  // archetype === 'gate'
  const activeGate = diagram.checks[selectedIdx] ?? diagram.checks[0];
  return (
    <figure className="space-y-2.5">
      <div className="rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/80 dark:bg-slate-950/50 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-blue-200/75">
          <span>入口：{diagram.inputLabel}</span>
          <span>放行结果：{diagram.outputLabel}</span>
        </div>

        <div
          className={`grid grid-cols-1 gap-2.5 ${
            diagram.checks.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
          }`}
        >
          {diagram.checks.map((chk, idx) => {
            const isAct = idx === selectedIdx;
            return (
              <button
                key={chk.label}
                type="button"
                aria-pressed={isAct}
                onClick={() => setSelectedIdx(idx)}
                className={`text-left rounded-xl border p-3 space-y-1.5 transition-colors ${
                  isAct
                    ? 'bg-white dark:bg-slate-900 border-blue-600 dark:border-sky-400 shadow-xs'
                    : 'bg-white/70 dark:bg-slate-900/45 border-slate-200/80 dark:border-blue-400/15 hover:border-blue-400'
                }`}
              >
                <div className="font-mono text-[10.5px] font-bold text-blue-700 dark:text-sky-300 tabular-nums">
                  关口 0{idx + 1} · {chk.label}
                </div>
                <div className="text-[11.5px] text-emerald-700 dark:text-emerald-300 leading-snug">
                  放行：{chk.passRule}
                </div>
                <div className="text-[11.5px] text-rose-700 dark:text-rose-300 leading-snug">
                  拦截：{chk.failAction}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-lg px-3 py-2 bg-white dark:bg-slate-900/70 border border-slate-200/70 dark:border-blue-400/15 text-xs text-slate-700 dark:text-blue-100 leading-relaxed">
          <strong className="text-slate-900 dark:text-white mr-1.5">
            {activeGate.label}详解：
          </strong>
          {activeGate.detail}
        </div>
      </div>
      <figcaption className="sr-only">{diagram.caption}</figcaption>
    </figure>
  );
}
