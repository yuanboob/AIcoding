import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { EnrichedKnowledgeEntry } from '../data/knowledgeChapterContent';
import { REAL_KNOWLEDGE_BY_ID, type RealKnowledgeKind } from '../data/realKnowledgeIndex';
import type { SelectedNode } from '../types/panorama';
import { KNOWLEDGE_KIND_LABELS } from './StatusChip';

interface KnowledgeContentListProps {
  title: string;
  subtitle: string;
  entries: EnrichedKnowledgeEntry[];
  groupByModule?: boolean;
  watchlistIds: string[];
  onToggleWatchlist: (id: string, title: string) => void;
  onSelectNode: (node: SelectedNode) => void;
  initialLimit?: number;
}

const KIND_ORDER: Array<'all' | RealKnowledgeKind> = [
  'all',
  'knowledge',
  'concept',
  'tool',
  'template',
  'trouble',
  'scenario',
];

const LEVEL_OPTIONS = ['all', '必备', '常用', '进阶', '选修'] as const;

export function KnowledgeContentList({
  title,
  subtitle,
  entries,
  groupByModule = true,
  watchlistIds,
  onToggleWatchlist,
  onSelectNode,
  initialLimit = 12,
}: KnowledgeContentListProps) {
  const [kindFilter, setKindFilter] = useState<'all' | RealKnowledgeKind>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<(typeof LEVEL_OPTIONS)[number]>('all');
  const [query, setQuery] = useState<string>('');
  const [showAll, setShowAll] = useState<boolean>(false);

  const moduleCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      map.set(e.moduleName, (map.get(e.moduleName) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [entries]);

  const baseFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (moduleFilter !== 'all' && e.moduleName !== moduleFilter) return false;
      if (levelFilter !== 'all' && e.item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        e.item.id.toLowerCase().includes(q) ||
        e.item.title.toLowerCase().includes(q) ||
        e.item.summary.toLowerCase().includes(q) ||
        (e.item.practice ?? '').toLowerCase().includes(q) ||
        e.moduleName.toLowerCase().includes(q)
      );
    });
  }, [entries, moduleFilter, levelFilter, query]);

  const kindCounts = useMemo(() => {
    const map = new Map<RealKnowledgeKind, number>();
    for (const e of baseFiltered) {
      map.set(e.item.kind, (map.get(e.item.kind) ?? 0) + 1);
    }
    return map;
  }, [baseFiltered]);

  const filtered = useMemo(() => {
    if (kindFilter === 'all') return baseFiltered;
    return baseFiltered.filter((e) => e.item.kind === kindFilter);
  }, [baseFiltered, kindFilter]);

  const effectiveLimit = showAll ? filtered.length : initialLimit;
  const visible = filtered.slice(0, effectiveLimit);
  const remaining = filtered.length - visible.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h4>
          <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5 tabular-nums">
            {subtitle}
          </p>
        </div>
        <span className="text-xs text-slate-500 dark:text-blue-200/70 tabular-nums shrink-0">
          当前匹配 {filtered.length} / {entries.length} 条
        </span>
      </div>

      {/* Inline search + level selector */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowAll(false);
            }}
            placeholder="在本列表内搜索关键词、工具名或条目 ID..."
            className="w-full pl-9 pr-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-blue-400/20 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div
          className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/70 text-[11px]"
          role="group"
          aria-label="按重要等级筛选"
        >
          {LEVEL_OPTIONS.map((lv) => {
            const active = levelFilter === lv;
            return (
              <button
                key={lv}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setLevelFilter(lv);
                  setShowAll(false);
                }}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lv === 'all' ? '全部等级' : lv}
              </button>
            );
          })}
        </div>
      </div>

      {/* Module filter row (when grouped and >1 module) */}
      {groupByModule && moduleCounts.length > 1 && (
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="按主题模块筛选"
        >
          <button
            type="button"
            onClick={() => {
              setModuleFilter('all');
              setShowAll(false);
            }}
            aria-pressed={moduleFilter === 'all'}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              moduleFilter === 'all'
                ? 'bg-blue-600 text-white font-semibold'
                : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:bg-slate-200/75 dark:hover:bg-blue-900/40'
            }`}
          >
            全部模块 ({entries.length})
          </button>
          {moduleCounts.map(([modName, count]) => (
            <button
              key={modName}
              type="button"
              onClick={() => {
                setModuleFilter(modName);
                setShowAll(false);
              }}
              aria-pressed={moduleFilter === modName}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                moduleFilter === modName
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:bg-slate-200/75 dark:hover:bg-blue-900/40'
              }`}
            >
              {modName} ({count})
            </button>
          ))}
        </div>
      )}

      {/* Kind filter row */}
      <div
        className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-slate-200/75 dark:border-blue-400/15 pb-2 text-xs"
        role="group"
        aria-label="按条目类型筛选"
      >
        {KIND_ORDER.map((kind) => {
          const count = kind === 'all' ? baseFiltered.length : kindCounts.get(kind) ?? 0;
          if (kind !== 'all' && count === 0) return null;
          const active = kindFilter === kind;
          const label = kind === 'all' ? '全部类型' : KNOWLEDGE_KIND_LABELS[kind];
          return (
            <button
              key={kind}
              type="button"
              onClick={() => {
                setKindFilter(kind);
                setShowAll(false);
              }}
              aria-pressed={active}
              className={`pb-1 border-b-2 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                active
                  ? 'border-blue-600 text-blue-700 dark:text-sky-300 font-semibold'
                  : 'border-transparent text-slate-500 dark:text-blue-200/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label} {count}
            </button>
          );
        })}
      </div>

      {/* Full readable 2-column editorial content grid — zero inner scrollboxes */}
      {visible.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500 dark:text-blue-200/75">
          当前筛选条件下暂无知识条目，请切换其他模块或类型。
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y md:divide-y-0 divide-slate-100 dark:divide-blue-400/10">
          {visible.map(({ item, moduleName }) => {
            const isSaved = watchlistIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="py-4 border-b border-slate-200/75 dark:border-blue-400/15 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500 dark:text-blue-200/70 tabular-nums">
                        <span className="font-medium text-blue-700 dark:text-sky-300">
                          {KNOWLEDGE_KIND_LABELS[item.kind]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            item.level === '必备'
                              ? 'font-semibold text-slate-900 dark:text-white'
                              : ''
                          }
                        >
                          {item.level}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{moduleName}</span>
                      </div>
                      <button
                        type="button"
                        title={item.id}
                        onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id: item.id } })}
                        className="text-left text-sm font-bold text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-300 leading-snug transition-colors"
                      >
                        {item.title}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleWatchlist(item.id, item.title)}
                      aria-label={isSaved ? `取消收藏 ${item.title}` : `收藏 ${item.title}`}
                      className={`p-1.5 rounded-md transition-colors shrink-0 ${
                        isSaved
                          ? 'text-amber-600 dark:text-amber-300'
                          : 'text-slate-400 hover:text-blue-600 dark:hover:text-sky-300'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-blue-100/90">
                    {item.summary}
                  </p>

                  {item.practice && item.practice.trim().length > 0 && (
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-blue-200/80 pt-0.5">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                        实操建议：
                      </span>
                      {item.practice}
                    </p>
                  )}
                </div>

                {item.related.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] pt-0.5">
                    <span className="text-slate-400 dark:text-blue-200/60">延伸阅读</span>
                    {item.related.slice(0, 4).map((relId) => {
                      const relTitle = REAL_KNOWLEDGE_BY_ID[relId]?.title ?? relId;
                      return (
                        <button
                          key={relId}
                          type="button"
                          title={relId}
                          onClick={() =>
                            onSelectNode({ kind: 'knowledgeItem', payload: { id: relId } })
                          }
                          className="font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                        >
                          {relTitle}
                        </button>
                      );
                    })}
                    {item.related.length > 4 && (
                      <span className="text-slate-400 dark:text-blue-200/55 tabular-nums">
                        +{item.related.length - 4}
                      </span>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {filtered.length > initialLimit && (
        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-sky-200 hover:bg-slate-50 dark:hover:bg-blue-900/35 transition-colors tabular-nums"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>收起至前 {initialLimit} 条</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>展开其余 {remaining} 条知识内容</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
