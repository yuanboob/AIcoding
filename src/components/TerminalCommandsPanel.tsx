import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileDown,
  Info,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import {
  SHELL_SYNTAX_COMPARE_ROWS,
  TERMINAL_CATEGORIES,
  TERMINAL_COMMAND_ENTRIES,
  TERMINAL_OS_LIST,
  TERMINAL_RISK_META,
  type TerminalCategoryId,
  type TerminalOsId,
  type TerminalRiskLevel,
  type TerminalViewMode,
} from '../data/terminalCommandsData';
import type { SelectedNode } from '../types/panorama';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  filterTerminalCommands,
  formatTerminalCommandsMarkdown,
  getTerminalCategoryCounts,
  getTerminalRiskCounts,
} from '../utils/terminalCommands';
import { CodeBlock } from './CodeBlock';

const OS_STORAGE_KEY = 'alvibecoding_terminal_os_v1';
const BOOKMARKS_STORAGE_KEY = 'alvibecoding_terminal_bookmarks_v1';

function loadTerminalBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every((i) => typeof i === 'string') ? parsed : [];
  } catch {
    return [];
  }
}

const RISK_ICON: Record<TerminalRiskLevel, typeof ShieldCheck> = {
  safe: ShieldCheck,
  modify: Wrench,
  danger: ShieldAlert,
};

const RISK_TEXT_STYLE: Record<TerminalRiskLevel, string> = {
  safe: 'text-emerald-700 dark:text-emerald-300',
  modify: 'text-sky-700 dark:text-sky-300',
  danger: 'text-rose-700 dark:text-rose-300',
};

interface TerminalCommandsPanelProps {
  onSelectNode: (node: SelectedNode) => void;
  onNotify?: (msg: string) => void;
  initialQuery?: string;
  initialOs?: TerminalViewMode;
  initialCategory?: 'all' | TerminalCategoryId;
  initialNonce?: number;
}

export function TerminalCommandsPanel({
  onSelectNode,
  onNotify,
  initialQuery,
  initialOs,
  initialCategory,
  initialNonce,
}: TerminalCommandsPanelProps) {
  const [viewMode, setViewMode] = useState<TerminalViewMode>(() => {
    if (initialOs) return initialOs;
    try {
      const saved = window.localStorage.getItem(OS_STORAGE_KEY);
      if (
        saved === 'compare' ||
        saved === 'macos' ||
        saved === 'linux' ||
        saved === 'powershell' ||
        saved === 'cmd'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'compare';
  });
  const [category, setCategory] = useState<'all' | TerminalCategoryId>(initialCategory ?? 'all');
  const [risk, setRisk] = useState<'all' | TerminalRiskLevel>('all');
  const [query, setQuery] = useState(initialQuery ?? '');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(loadTerminalBookmarks);
  const [showSyntaxDiff, setShowSyntaxDiff] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const bookmarkSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  const toggleBookmark = (id: string, title: string) => {
    const exists = bookmarkedIds.includes(id);
    const next = exists
      ? bookmarkedIds.filter((item) => item !== id)
      : [...bookmarkedIds, id];
    setBookmarkedIds(next);
    try {
      window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    onNotify?.(exists ? `已取消收藏：${title}` : `已收藏常用命令：${title}`);
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (initialQuery === undefined) return;
    setQuery(initialQuery);
    if (initialQuery.trim()) {
      setCategory('all');
      setRisk('all');
    }
  }, [initialQuery, initialNonce]);

  useEffect(() => {
    if (initialOs) setViewMode(initialOs);
  }, [initialOs, initialNonce]);

  useEffect(() => {
    if (initialCategory) setCategory(initialCategory);
  }, [initialCategory, initialNonce]);

  const handleSelectViewMode = (mode: TerminalViewMode) => {
    setViewMode(mode);
    try {
      window.localStorage.setItem(OS_STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }
  };

  const categoryCounts = useMemo(
    () => getTerminalCategoryCounts(TERMINAL_COMMAND_ENTRIES),
    []
  );
  const riskCounts = useMemo(() => getTerminalRiskCounts(TERMINAL_COMMAND_ENTRIES), []);
  const categoryLabelMap = useMemo(
    () =>
      TERMINAL_CATEGORIES.reduce(
        (acc, c) => {
          acc[c.id] = c.label;
          return acc;
        },
        {} as Record<TerminalCategoryId, string>
      ),
    []
  );

  const filtered = useMemo(
    () =>
      filterTerminalCommands(TERMINAL_COMMAND_ENTRIES, {
        category,
        risk,
        query,
        onlyBookmarked,
        bookmarkedIds: bookmarkSet,
      }),
    [category, risk, query, onlyBookmarked, bookmarkSet]
  );

  const activeOsMeta = useMemo(
    () => (viewMode === 'compare' ? null : TERMINAL_OS_LIST.find((o) => o.id === viewMode) ?? null),
    [viewMode]
  );

  const handleCopy = async (key: string, cmd: string, label: string) => {
    const copied = await copyTextToClipboard(cmd);
    if (copied) {
      setCopiedKey(key);
      onNotify?.(`已复制 ${label} 命令`);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } else {
      onNotify?.('当前环境限制剪贴板，请直接选中命令复制');
    }
  };

  const handleExportMarkdown = async () => {
    if (filtered.length === 0) return;
    const md = formatTerminalCommandsMarkdown(filtered, viewMode);
    const copied = await copyTextToClipboard(md);
    if (copied) {
      onNotify?.(`已复制当前筛选的 ${filtered.length} 组命令清单（Markdown）`);
    } else {
      onNotify?.('当前环境限制剪贴板，无法导出清单');
    }
  };

  const resetFilters = () => {
    setCategory('all');
    setRisk('all');
    setQuery('');
    setOnlyBookmarked(false);
  };

  return (
    <section
      aria-label="跨系统终端常用命令行速查"
      className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-5"
    >
      {/* Header + OS Segmented Switcher */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-500 dark:text-blue-200/75 tabular-nums">
            <Terminal className="w-4 h-4 text-blue-600 dark:text-sky-300 shrink-0" />
            <span>macOS · Linux · PowerShell · CMD</span>
            <span aria-hidden="true">·</span>
            <span>{TERMINAL_COMMAND_ENTRIES.length} 组高频操作</span>
            <span aria-hidden="true">·</span>
            <span>{riskCounts.danger} 项高危标注</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            跨系统终端常用命令行速查
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-blue-200/80 leading-relaxed">
            对照学习与复制四类主流终端的高频操作，明确区分安全只读与不可逆高危命令。
            {activeOsMeta ? ` 当前专注：${activeOsMeta.summary}` : ''}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="选择操作系统终端"
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/75 w-full sm:w-fit shrink-0"
        >
          {(
            [
              ['compare', '四系统对比'],
              ['macos', 'macOS (zsh)'],
              ['linux', 'Linux (bash)'],
              ['powershell', 'PowerShell'],
              ['cmd', 'CMD'],
            ] as const
          ).map(([id, label]) => {
            const active = viewMode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectViewMode(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Collapsible Shell Syntax Quick-Compare Table */}
      <div className="rounded-xl border border-slate-200/90 dark:border-blue-400/20 bg-slate-50/60 dark:bg-slate-900/45 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowSyntaxDiff((prev) => !prev)}
          aria-expanded={showSyntaxDiff}
          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 dark:hover:bg-blue-900/25 transition-colors"
        >
          <span className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <Info className="w-4 h-4 text-blue-600 dark:text-sky-300 shrink-0" />
            <span>跨系统 Shell 语法差异速查（POSIX vs PowerShell vs CMD · 防复制粘贴踩坑）</span>
          </span>
          {showSyntaxDiff ? (
            <ChevronUp className="w-4 h-4 text-slate-500 dark:text-blue-200/70 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 dark:text-blue-200/70 shrink-0" />
          )}
        </button>

        {showSyntaxDiff && (
          <div className="border-t border-slate-200/80 dark:border-blue-400/15 overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[740px]">
              <thead>
                <tr className="bg-slate-100/90 dark:bg-slate-950/70 text-slate-700 dark:text-blue-200">
                  <th className="p-3 text-left font-bold">差异项</th>
                  <th className="p-3 text-left font-bold">macOS / Linux (bash · zsh)</th>
                  <th className="p-3 text-left font-bold">Windows PowerShell</th>
                  <th className="p-3 text-left font-bold">Windows CMD</th>
                  <th className="p-3 text-left font-bold">常见踩坑提醒</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-blue-400/15">
                {SHELL_SYNTAX_COMPARE_ROWS.map((row) => (
                  <tr key={row.topic} className="bg-white/60 dark:bg-transparent">
                    <td className="p-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {row.topic}
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-800 dark:text-sky-200">
                      {row.posix}
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-800 dark:text-sky-200">
                      {row.powershell}
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-800 dark:text-sky-200">
                      {row.cmd}
                    </td>
                    <td className="p-3 text-slate-600 dark:text-blue-200/80 leading-relaxed">
                      {row.pitfall}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Search + Risk Filter + Categories */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <label htmlFor="terminal-cmd-search" className="sr-only">
              搜索终端命令、参数或场景
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="terminal-cmd-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索命令或场景（如 端口、traceroute、ssh-copy-id、winget）"
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-blue-400/25 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div
            role="group"
            aria-label="按风险等级筛选"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/75"
          >
            {(
              [
                ['all', `全部 (${TERMINAL_COMMAND_ENTRIES.length})`],
                ['safe', `只读 (${riskCounts.safe})`],
                ['modify', `会修改 (${riskCounts.modify})`],
                ['danger', `高危 (${riskCounts.danger})`],
              ] as const
            ).map(([id, label]) => {
              const active = risk === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRisk(id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                    active
                      ? id === 'danger'
                        ? 'bg-rose-600 text-white'
                        : 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={onlyBookmarked}
            onClick={() => setOnlyBookmarked((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums border transition-colors ${
              onlyBookmarked
                ? 'bg-amber-500 border-amber-500 text-slate-950'
                : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-blue-200 hover:border-amber-400'
            }`}
          >
            {onlyBookmarked ? (
              <BookmarkCheck className="w-3.5 h-3.5" />
            ) : (
              <Bookmark className="w-3.5 h-3.5" />
            )}
            <span>已收藏 ({bookmarkedIds.length})</span>
          </button>

          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportMarkdown}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-blue-100 hover:bg-slate-100 dark:hover:bg-blue-900/35 disabled:opacity-40 transition-colors"
            title="复制当前筛选结果与当前终端视角的 Markdown 速查清单"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>复制清单</span>
          </button>

          <span className="text-xs text-slate-500 dark:text-blue-200/75 tabular-nums shrink-0">
            匹配 {filtered.length} / {TERMINAL_COMMAND_ENTRIES.length} 组
          </span>
        </div>

        <div
          role="group"
          aria-label="按操作分类筛选"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
              category === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            全部分类
          </button>
          {TERMINAL_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                title={cat.desc}
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat.label} · {categoryCounts[cat.id] ?? 0}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center space-y-3 rounded-xl border border-dashed border-slate-300 dark:border-blue-400/25">
          <p className="text-sm text-slate-600 dark:text-blue-200/80">
            {onlyBookmarked && bookmarkedIds.length === 0
              ? '还没有收藏常用命令，点击任意命令卡片右上角星标即可固定到这里。'
              : '未找到匹配的终端命令，可尝试更短关键词（如 端口、ssh、tar、git）或重置筛选条件。'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/30 text-slate-700 dark:text-blue-100 hover:bg-slate-50 dark:hover:bg-blue-900/30 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置筛选</span>
          </button>
        </div>
      ) : (
        <div
          className={
            viewMode === 'compare'
              ? 'space-y-4'
              : 'grid grid-cols-1 xl:grid-cols-2 gap-4'
          }
        >
          {filtered.map((entry) => {
            const RiskIcon = RISK_ICON[entry.risk];
            const riskInfo = TERMINAL_RISK_META[entry.risk];
            return (
              <article
                key={entry.id}
                className="rounded-xl p-4 sm:p-5 bg-slate-50/70 dark:bg-[#0b1d45]/80 border border-slate-200/90 dark:border-blue-400/20 flex flex-col gap-3"
              >
                {/* Clean unboxed metadata kicker + Title + Bookmark */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-slate-500 dark:text-blue-200/75">
                      <span>{categoryLabelMap[entry.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        title={riskInfo.desc}
                        className={`inline-flex items-center gap-1 font-semibold ${RISK_TEXT_STYLE[entry.risk]}`}
                      >
                        <RiskIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{riskInfo.label}</span>
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {entry.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-blue-200/80 leading-relaxed">
                      {entry.scenario}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={bookmarkSet.has(entry.id)}
                    aria-label={
                      bookmarkSet.has(entry.id)
                        ? `取消收藏命令：${entry.title}`
                        : `收藏常用命令：${entry.title}`
                    }
                    onClick={() => toggleBookmark(entry.id, entry.title)}
                    className={`p-1.5 rounded-lg border shrink-0 transition-colors ${
                      bookmarkSet.has(entry.id)
                        ? 'bg-amber-50 dark:bg-amber-500/20 border-amber-300 dark:border-amber-400/50 text-amber-600 dark:text-amber-300'
                        : 'border-slate-200 dark:border-blue-400/20 text-slate-400 dark:text-blue-200/60 hover:text-amber-600 dark:hover:text-amber-300 hover:border-amber-300'
                    }`}
                  >
                    {bookmarkSet.has(entry.id) ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Destructive warning */}
                {entry.warning && (
                  <div className="flex items-start gap-2 rounded-lg p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-400/35 text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-300" />
                    <span>
                      <strong>执行前确认：</strong>
                      {entry.warning}
                    </span>
                  </div>
                )}

                {/* Commands */}
                {viewMode === 'compare' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {TERMINAL_OS_LIST.map((os) => {
                      const variant = entry.commands[os.id];
                      const copyKey = `${entry.id}-${os.id}`;
                      const isCopied = copiedKey === copyKey;
                      return (
                        <div
                          key={os.id}
                          className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden flex flex-col"
                        >
                          <div className="px-3 py-1.5 flex items-center justify-between gap-2 border-b border-slate-800/90">
                            <span className="text-[11px] font-semibold text-slate-300 whitespace-nowrap">
                              {os.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(copyKey, variant.cmd, `${os.shortLabel} · ${entry.title}`)}
                              aria-label={`复制 ${os.shortLabel} 命令：${entry.title}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-300">已复制</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>复制</span>
                                </>
                              )}
                            </button>
                          </div>
                          <CodeBlock
                            code={variant.cmd}
                            language={os.language}
                            wrap
                            className="!p-3 !text-[11.5px] leading-relaxed"
                          />
                          {variant.note && (
                            <p className="px-3 pb-2.5 text-[11px] text-slate-300/85 leading-relaxed">
                              {variant.note}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  (() => {
                    const osId: TerminalOsId = viewMode;
                    const os = TERMINAL_OS_LIST.find((o) => o.id === osId)!;
                    const variant = entry.commands[osId];
                    const copyKey = `${entry.id}-${osId}`;
                    const isCopied = copiedKey === copyKey;
                    return (
                      <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
                        <div className="px-3.5 py-2 flex items-center justify-between gap-2 border-b border-slate-800/90">
                          <span className="text-[11px] font-semibold text-slate-300">
                            {os.label} · {os.shell}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(copyKey, variant.cmd, `${os.shortLabel} · ${entry.title}`)}
                            aria-label={`复制 ${os.shortLabel} 命令：${entry.title}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-white transition-colors whitespace-nowrap shrink-0"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-300">已复制</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>复制命令</span>
                              </>
                            )}
                          </button>
                        </div>
                        <CodeBlock
                          code={variant.cmd}
                          language={os.language}
                          wrap
                          className="!p-3.5 !text-[12px] leading-relaxed"
                        />
                        {variant.note && (
                          <p className="px-3.5 pb-3 text-[11.5px] text-slate-300/85 leading-relaxed">
                            {variant.note}
                          </p>
                        )}
                      </div>
                    );
                  })()
                )}

                {/* Tip + Related Knowledge */}
                <div className="pt-2 border-t border-slate-200/75 dark:border-blue-400/15 flex flex-wrap items-start justify-between gap-x-4 gap-y-2 text-xs">
                  <p className="text-slate-600 dark:text-blue-100/85 leading-relaxed flex-1 min-w-[200px]">
                    <strong className="text-slate-800 dark:text-white">提示：</strong>
                    {entry.tip}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 shrink-0 max-w-full">
                    {entry.knowledgeIds.map((id) => {
                      const label = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
                      return (
                        <button
                          key={id}
                          type="button"
                          title={id}
                          onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                          className="text-[11px] font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
