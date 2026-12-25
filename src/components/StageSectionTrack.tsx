import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Layers,
  XCircle,
} from 'lucide-react';
import {
  formatSectionHeading,
  type EnrichedKnowledgeEntry,
} from '../data/knowledgeChapterContent';
import type { OriginalSection } from '../data/repoOriginalSections';
import {
  DIAGRAM_KIND_LABELS,
  getMatchedKnowledgeForSection,
  getSectionVisualGuide,
} from '../data/sectionVisualGuides';
import type { SelectedNode } from '../types/panorama';
import { SectionDiagramSvg } from './SectionDiagramSvg';

interface StageSectionTrackProps {
  /** 唯一标识（用于切换阶段时重置默认展开首节） */
  trackKey: string;
  sections: OriginalSection[];
  stageEntries: EnrichedKnowledgeEntry[];
  isDark: boolean;
  completedSectionIds: string[];
  onToggleSectionDone: (secId: string) => void;
  onSelectNode: (node: SelectedNode) => void;
  /** 是否显示顶部横向编号推进轨（阶段课表开启，跨阶段主题分组可关闭） */
  showProgressRail?: boolean;
  /** 是否默认展开第 01 节，让用户第一眼看到真实图解 */
  autoExpandFirst?: boolean;
  /** 双列紧凑网格（仅在全部收起时适用，展开卡自动占满整行） */
  compactColumns?: boolean;
}

export function StageSectionTrack({
  trackKey,
  sections,
  stageEntries,
  isDark,
  completedSectionIds,
  onToggleSectionDone,
  onSelectNode,
  showProgressRail = true,
  autoExpandFirst = true,
  compactColumns = false,
}: StageSectionTrackProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    autoExpandFirst && sections[0] ? [sections[0].secId] : []
  );
  const [focusedSecId, setFocusedSecId] = useState<string | null>(
    autoExpandFirst && sections[0] ? sections[0].secId : null
  );
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const first = autoExpandFirst && sections[0] ? sections[0].secId : null;
    setExpandedIds(first ? [first] : []);
    setFocusedSecId(first);
  }, [trackKey, autoExpandFirst]);

  const completedSet = useMemo(() => new Set(completedSectionIds), [completedSectionIds]);
  const doneCount = useMemo(
    () => sections.filter((s) => completedSet.has(s.secId)).length,
    [sections, completedSet]
  );
  const allExpanded = sections.length > 0 && expandedIds.length >= sections.length;

  const toggleExpand = (secId: string) => {
    setExpandedIds((prev) => {
      const exists = prev.includes(secId);
      if (exists) return prev.filter((id) => id !== secId);
      setFocusedSecId(secId);
      return [...prev, secId];
    });
  };

  const jumpToSection = (secId: string, scroll = true) => {
    setFocusedSecId(secId);
    setExpandedIds([secId]);
    if (scroll) {
      window.requestAnimationFrame(() => {
        cardRefs.current[secId]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  };

  const handleNextSection = (currentIdx: number) => {
    const current = sections[currentIdx];
    const next = sections[currentIdx + 1];
    if (!next) return;
    setFocusedSecId(next.secId);
    setExpandedIds((prev) => {
      const withoutCurr = current ? prev.filter((id) => id !== current.secId) : prev;
      return withoutCurr.includes(next.secId) ? withoutCurr : [...withoutCurr, next.secId];
    });
    window.requestAnimationFrame(() => {
      cardRefs.current[next.secId]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedIds([]);
    } else {
      setExpandedIds(sections.map((s) => s.secId));
    }
  };

  if (sections.length === 0) {
    return (
      <p className="text-xs text-slate-500 dark:text-blue-200/70">本阶段暂无独立小节。</p>
    );
  }

  const pct = Math.round((doneCount / Math.max(sections.length, 1)) * 100);

  return (
    <div className="space-y-4">
      {/* Horizontal Left-to-Right Numbered Progression Rail */}
      {showProgressRail && (
        <div className="rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-950/40 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3 tabular-nums">
              <span className="font-bold text-slate-900 dark:text-white">
                推进进度：{doneCount} / {sections.length} 节（{pct}%）
              </span>
              <div className="w-24 h-1.5 rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={toggleAll}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-white dark:bg-slate-900/70 text-[11px] font-semibold text-slate-700 dark:text-blue-100 hover:border-blue-400 transition-colors whitespace-nowrap"
            >
              <Layers className="w-3 h-3" />
              <span>{allExpanded ? '全部收起' : `展开全部图解（${sections.length}）`}</span>
            </button>
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
            role="group"
            aria-label="按编号从左到右跳转本阶段小节"
          >
            {sections.map((sec, idx) => {
              const heading = formatSectionHeading(sec);
              const isDone = completedSet.has(sec.secId);
              const isOpen = expandedIds.includes(sec.secId);
              const isFocused = focusedSecId === sec.secId;
              return (
                <div key={sec.secId} className="flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => jumpToSection(sec.secId, true)}
                    aria-pressed={isOpen}
                    title={`${String(idx + 1).padStart(2, '0')} ${heading.cleanTitle}`}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all tabular-nums ${
                      isFocused && isOpen
                        ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                        : isDone
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300/80 dark:border-emerald-400/35 text-emerald-800 dark:text-emerald-200 hover:border-emerald-500'
                        : isOpen
                        ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-300 dark:border-sky-400/40 text-blue-800 dark:text-sky-200'
                        : 'bg-white dark:bg-slate-900/65 border-slate-200/85 dark:border-blue-400/20 text-slate-700 dark:text-blue-100 hover:border-blue-400'
                    }`}
                  >
                    <span className="font-mono text-[10.5px] font-bold">
                      {isDone ? <Check className="w-3.5 h-3.5" /> : String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="max-w-[92px] truncate text-[11px] font-medium">
                      {heading.cleanTitle.split(/[（(:：]/)[0]}
                    </span>
                  </button>
                  {idx < sections.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-0.5 mx-0.5 rounded-full ${
                        isDone
                          ? 'bg-emerald-400/80 dark:bg-emerald-400/60'
                          : 'bg-slate-300/80 dark:bg-blue-400/25'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact utility row when rail is hidden (cross-stage groups) */}
      {!showProgressRail && (
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-blue-200/75 tabular-nums">
          <span>
            点击任意专题展开具体图解与自检（已掌握 {doneCount}/{sections.length}）
          </span>
          <button
            type="button"
            onClick={toggleAll}
            className="font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
          >
            {allExpanded ? '收起全部' : '展开全部'}
          </button>
        </div>
      )}

      {/* Expandable Section Visual Cards */}
      <div
        className={`grid grid-cols-1 gap-2.5 ${
          compactColumns && expandedIds.length === 0 ? 'md:grid-cols-2' : ''
        }`}
      >
        {sections.map((sec, idx) => {
          const heading = formatSectionHeading(sec);
          const guide = getSectionVisualGuide(sec.secId);
          const isOpen = expandedIds.includes(sec.secId);
          const isDone = completedSet.has(sec.secId);
          const matchedItems = isOpen
            ? getMatchedKnowledgeForSection(sec, guide, stageEntries, 4)
            : [];
          const hasNext = idx < sections.length - 1;
          const archetypeLabel = guide ? DIAGRAM_KIND_LABELS[guide.diagram.kind] : '图解';
          const safeIdPrefix = `${trackKey}-${sec.secId}`.replace(/[^a-zA-Z0-9_-]/g, '_');

          return (
            <div
              key={`${sec.pack}-${sec.secId}`}
              ref={(el) => {
                cardRefs.current[sec.secId] = el;
              }}
              className={`rounded-xl border transition-colors scroll-mt-24 ${
                isOpen
                  ? 'bg-white dark:bg-[#0c1f47] border-blue-300 dark:border-sky-400/45 shadow-sm'
                  : isDone
                  ? 'bg-emerald-50/35 dark:bg-emerald-500/5 border-emerald-200/80 dark:border-emerald-400/20 hover:border-emerald-400'
                  : 'bg-slate-50/60 dark:bg-slate-900/35 border-slate-200/85 dark:border-blue-400/15 hover:border-blue-300 dark:hover:border-sky-400/35'
              }`}
            >
              {/* Clickable Card Header */}
              <div className="flex items-start gap-3 p-3.5 sm:px-4">
                <button
                  type="button"
                  onClick={() => onToggleSectionDone(sec.secId)}
                  aria-label={isDone ? `取消标记已掌握：${heading.cleanTitle}` : `标记已掌握：${heading.cleanTitle}`}
                  title={isDone ? '已掌握（点击取消）' : '点击标记为已掌握'}
                  className={`mt-0.5 shrink-0 transition-colors ${
                    isDone
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-300 dark:text-blue-200/35 hover:text-blue-500 dark:hover:text-sky-300'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>

                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleExpand(sec.secId)}
                  className="flex-1 min-w-0 text-left flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono text-[11px] font-bold text-blue-700 dark:text-sky-300 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`text-sm font-bold leading-snug ${
                          isDone
                            ? 'text-emerald-900 dark:text-emerald-100'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {heading.cleanTitle}
                      </span>
                      <span className="text-[10.5px] font-semibold text-slate-400 dark:text-blue-200/60 tabular-nums">
                        · {archetypeLabel}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-blue-200/80">
                      {sec.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 mt-0.5">
                    <span className="hidden sm:inline font-mono text-[10px] text-slate-400 dark:text-blue-200/55 tabular-nums">
                      {heading.code}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-700 dark:text-sky-300">
                      <span className="hidden sm:inline">{isOpen ? '收起' : '展开图解'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </div>
                </button>
              </div>

              {/* Expanded Visual Learning Content */}
              {isOpen && guide && (
                <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-slate-200/75 dark:border-blue-400/15 space-y-4">
                  {/* Bespoke Interactive Diagram */}
                  <SectionDiagramSvg
                    idPrefix={safeIdPrefix}
                    diagram={guide.diagram}
                    isDark={isDark}
                  />

                  {/* Takeaways vs Pitfall */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                    <div className="md:col-span-7 rounded-lg p-3 bg-emerald-50/55 dark:bg-emerald-500/8 border border-emerald-200/70 dark:border-emerald-400/20 space-y-1.5">
                      <div className="font-bold text-emerald-900 dark:text-emerald-200">
                        本节核心要点
                      </div>
                      <ul className="space-y-1 text-slate-700 dark:text-blue-50 leading-relaxed">
                        {guide.takeaways.map((t) => (
                          <li key={t} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="md:col-span-5 rounded-lg p-3 bg-rose-50/55 dark:bg-rose-500/8 border border-rose-200/70 dark:border-rose-400/20 space-y-1.5">
                      <div className="font-bold text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                        <span>最容易踩的坑</span>
                      </div>
                      <p className="text-rose-900/90 dark:text-rose-100/90 leading-relaxed">
                        {guide.pitfall}
                      </p>
                    </div>
                  </div>

                  {/* Self-Check & Matched Real Knowledge Items */}
                  <div className="rounded-lg p-3 bg-slate-50/85 dark:bg-slate-900/55 border border-slate-200/75 dark:border-blue-400/15 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-slate-800 dark:text-blue-100 leading-relaxed">
                        <strong className="text-slate-900 dark:text-white mr-1">动手验收：</strong>
                        {guide.checkItem}
                      </span>
                    </div>

                    {matchedItems.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-blue-400/15">
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-blue-200/70 shrink-0">
                          关联条目：
                        </span>
                        {matchedItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              onSelectNode({ kind: 'knowledgeItem', payload: { id: item.id } })
                            }
                            className="px-2 py-1 rounded-md text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-blue-400/25 text-blue-700 dark:text-sky-300 hover:border-blue-500 transition-colors"
                          >
                            {item.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Footer: Mark Done + Advance Left-to-Right */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => onToggleSectionDone(sec.secId)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border transition-colors ${
                        isDone
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-400/35 text-emerald-800 dark:text-emerald-200'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-blue-100 hover:border-emerald-500'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isDone ? '已掌握本节（点击取消）' : '标记本节已掌握'}</span>
                    </button>

                    {hasNext ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (!isDone) onToggleSectionDone(sec.secId);
                          handleNextSection(idx);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                      >
                        <span>{isDone ? '继续下一节' : '掌握并推进下一节'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!isDone) onToggleSectionDone(sec.secId);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isDone ? '本阶段全部小节已完成' : '完成本阶段最后一节'}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
