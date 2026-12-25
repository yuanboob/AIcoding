import { type RefObject, useEffect, useRef, useState } from 'react';
import { Bell, Download, Moon, RotateCcw, Search, Sun, Upload, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/panoramaData';
import type { NavId, SearchResultItem } from '../types/panorama';

interface HeaderProps {
  activeNav: NavId;
  onSelectNav: (nav: NavId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  showSearchDropdown: boolean;
  onSearchFocusChange: (focused: boolean) => void;
  searchResults: SearchResultItem[];
  onSelectSearchResult: (item: SearchResultItem) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  mobileSearchOpen: boolean;
  onToggleMobileSearch: () => void;
  showNotifications: boolean;
  onToggleNotifications: () => void;
  onCloseNotifications: () => void;
  hasUnreadNotice: boolean;
  sopDoneCount: number;
  sopTotalCount: number;
  moduleDoneCount: number;
  moduleTotalCount: number;
  tutorialDoneCount?: number;
  tutorialTotalCount?: number;
  quizMasteredCount?: number;
  quizTotalCount?: number;
  onResetProgress?: () => void;
  onExportBackup?: () => void;
  onImportBackup?: (file: File) => void;
  onOpenTutorials?: () => void;
  onOpenQuiz?: () => void;
}

export function Header({
  activeNav,
  onSelectNav,
  isDark,
  onToggleTheme,
  searchQuery,
  onSearchChange,
  showSearchDropdown,
  onSearchFocusChange,
  searchResults,
  onSelectSearchResult,
  searchInputRef,
  mobileSearchOpen,
  onToggleMobileSearch,
  showNotifications,
  onToggleNotifications,
  onCloseNotifications,
  hasUnreadNotice,
  sopDoneCount,
  sopTotalCount,
  moduleDoneCount,
  moduleTotalCount,
  tutorialDoneCount = 0,
  tutorialTotalCount = 0,
  quizMasteredCount = 0,
  quizTotalCount = 0,
  onResetProgress,
  onExportBackup,
  onImportBackup,
  onOpenTutorials,
  onOpenQuiz,
}: HeaderProps) {
  const [activeSearchIdx, setActiveSearchIdx] = useState<number>(-1);
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);
  const notifContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setActiveSearchIdx(-1);
  }, [searchQuery, showSearchDropdown]);

  useEffect(() => {
    if (!showNotifications) {
      setConfirmingReset(false);
      return;
    }
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(event.target as Node)
      ) {
        onCloseNotifications();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showNotifications, onCloseNotifications]);

  useEffect(() => {
    if (mobileSearchOpen) {
      const id = window.setTimeout(() => mobileSearchInputRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
  }, [mobileSearchOpen]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSearchDropdown || searchResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSearchIdx((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSearchIdx((prev) => (prev <= 0 ? searchResults.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeSearchIdx >= 0) {
      e.preventDefault();
      onSelectSearchResult(searchResults[activeSearchIdx]);
      setActiveSearchIdx(-1);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#081d4c] text-white border-b border-blue-400/20 shadow-md shadow-blue-950/20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectNav('panorama')}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center font-extrabold text-base text-white shadow-sm group-hover:scale-105 transition-transform">
            A
          </span>
          <span className="text-lg font-extrabold tracking-tight text-white">
            Alvibecoding
          </span>
        </button>

        {/* Primary navigation */}
        <nav className="hidden md:flex items-center gap-1" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-blue-100/85 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileSearch}
            className="sm:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 text-blue-100 transition-colors"
            aria-label="打开搜索"
            aria-expanded={mobileSearchOpen}
          >
            <Search className="w-4 h-4" />
          </button>

          <div className="relative hidden sm:block w-52 lg:w-72">
            <label htmlFor="global-search-input" className="sr-only">
              搜索知识条目、终端命令、报错诊所或 SOP
            </label>
            <Search className="w-4 h-4 text-blue-200/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="global-search-input"
              ref={searchInputRef}
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={Boolean(showSearchDropdown && searchQuery.trim())}
              aria-controls="global-search-listbox"
              aria-activedescendant={
                activeSearchIdx >= 0 && searchResults[activeSearchIdx]
                  ? `global-search-opt-${activeSearchIdx}`
                  : undefined
              }
              value={searchQuery}
              onFocus={() => onSearchFocusChange(true)}
              onBlur={() => window.setTimeout(() => onSearchFocusChange(false), 180)}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="搜索知识、命令、报错 (Ctrl+K)"
              className="w-full pl-9 pr-8 py-1.5 rounded-lg text-xs sm:text-sm bg-white/10 border border-white/15 text-white placeholder-blue-200/65 focus:outline-none focus:bg-white/15 focus:border-sky-400 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSearchChange('');
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-200/80 hover:text-white p-0.5 rounded"
                aria-label="清空搜索"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {showSearchDropdown && searchQuery.trim() && (
              <div className="absolute right-0 mt-2 w-80 max-h-[400px] overflow-y-auto rounded-xl bg-slate-900 border border-blue-400/30 shadow-2xl p-2 z-50">
                {searchResults.length > 0 ? (
                  <div
                    id="global-search-listbox"
                    className="space-y-1"
                    role="listbox"
                    aria-label="搜索结果"
                  >
                    {searchResults.map((res, idx) => {
                      const active = idx === activeSearchIdx;
                      return (
                        <button
                          key={res.id}
                          id={`global-search-opt-${idx}`}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onMouseEnter={() => setActiveSearchIdx(idx)}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            onSelectSearchResult(res);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex flex-col ${
                            active ? 'bg-blue-600/45' : 'hover:bg-blue-600/30'
                          }`}
                        >
                          <span className="text-[11px] font-medium text-sky-300">
                            {res.type.startsWith('真实条目 · ') ? '真实条目' : res.type}
                          </span>
                          <span className="text-xs text-white font-medium truncate">
                            {res.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="px-3 py-4 text-center text-xs text-blue-200/75">
                    未找到与 “{searchQuery}” 相关的节点
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-blue-100 transition-colors"
            title={isDark ? '切换至清爽浅色模式' : '切换至深邃暗色模式'}
            aria-label={isDark ? '切换至清爽浅色模式' : '切换至深邃暗色模式'}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-sky-200" />}
          </button>

          <div className="relative" ref={notifContainerRef}>
            <button
              type="button"
              onClick={onToggleNotifications}
              className="relative p-2 rounded-lg bg-white/10 hover:bg-white/20 text-blue-100 transition-colors"
              aria-label="查看学习进度动态"
              aria-expanded={showNotifications}
            >
              <Bell className="w-4 h-4" />
              {hasUnreadNotice && (
                <span className="sr-only">有新的学习进度提示</span>
              )}
              {hasUnreadNotice && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl bg-slate-900 border border-blue-400/30 shadow-2xl p-3.5 z-50 text-left">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-white">当前学习进度摘要</span>
                  <button
                    type="button"
                    onClick={onCloseNotifications}
                    className="text-blue-200/70 hover:text-white p-0.5 rounded"
                    aria-label="关闭动态面板"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectNav('panorama');
                      onCloseNotifications();
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-blue-500/15 border border-blue-400/20 hover:bg-blue-500/25 transition-colors"
                  >
                    <div className="font-semibold text-sky-300 tabular-nums">
                      生产 SOP 打卡：{sopDoneCount} / {sopTotalCount} 步
                    </div>
                    <p className="text-blue-100/80 mt-0.5">
                      点击返回全景图继续推进剩余节点。
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectNav('knowledge');
                      onCloseNotifications();
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                  >
                    <div className="font-semibold text-emerald-300 tabular-nums">
                      知识模块掌握：{moduleDoneCount} / {moduleTotalCount} 项
                    </div>
                    <p className="text-blue-100/80 mt-0.5">
                      前往知识体系查看八大领域掌握进度。
                    </p>
                  </button>
                  {tutorialTotalCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenTutorials) onOpenTutorials();
                        else onSelectNav('projects');
                        onCloseNotifications();
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                    >
                      <div className="font-semibold text-indigo-300 tabular-nums">
                        实战教程打卡：{tutorialDoneCount} / {tutorialTotalCount} 步
                      </div>
                      <p className="text-blue-100/80 mt-0.5">
                        进入实战项目查看保姆级教程与个人笔记。
                      </p>
                    </button>
                  )}
                  {quizTotalCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenQuiz) onOpenQuiz();
                        else onSelectNav('panorama');
                        onCloseNotifications();
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                    >
                      <div className="font-semibold text-amber-300 tabular-nums">
                        情景自测掌握：{quizMasteredCount} / {quizTotalCount} 题
                      </div>
                      <p className="text-blue-100/80 mt-0.5">
                        跳转到八大领域每日自测与间隔复习卡片。
                      </p>
                    </button>
                  )}
                  {(onExportBackup || onImportBackup) && (
                    <div className="pt-2 border-t border-white/10 space-y-1.5">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-200/60">
                        本地进度备份（含笔记）
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {onExportBackup && (
                          <button
                            type="button"
                            onClick={() => {
                              onExportBackup();
                              onCloseNotifications();
                            }}
                            className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-sky-200 transition-colors"
                          >
                            <Download className="w-3 h-3" />
                            <span>导出备份</span>
                          </button>
                        )}
                        {onImportBackup && (
                          <>
                            <input
                              ref={importInputRef}
                              type="file"
                              accept="application/json,.json"
                              className="sr-only"
                              aria-label="选择学习进度备份 JSON 文件"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  onImportBackup(file);
                                  onCloseNotifications();
                                }
                                e.target.value = '';
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => importInputRef.current?.click()}
                              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-blue-100 transition-colors"
                            >
                              <Upload className="w-3 h-3" />
                              <span>导入恢复</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                  {onResetProgress && (sopDoneCount > 0 || moduleDoneCount > 0) && (
                    <div className="pt-1.5 border-t border-white/10 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          if (!confirmingReset) {
                            setConfirmingReset(true);
                            return;
                          }
                          onResetProgress();
                          setConfirmingReset(false);
                          onCloseNotifications();
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                          confirmingReset
                            ? 'bg-rose-600 hover:bg-rose-500 text-white'
                            : 'text-blue-200/75 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{confirmingReset ? '再次点击确认重置' : '恢复初始进度'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile horizontal scrollable navigation with comfortable tap targets */}
      <nav
        className="md:hidden border-t border-white/10 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto snap-x"
        aria-label="移动端主导航"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 snap-start transition-colors ${
                isActive ? 'bg-blue-600 text-white shadow-xs' : 'text-blue-100/85 hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Mobile search bar */}
      {mobileSearchOpen && (
        <div className="sm:hidden border-t border-white/10 px-4 py-2.5 bg-[#0a2155]">
          <div className="relative">
            <label htmlFor="mobile-search-input" className="sr-only">
              搜索知识条目、终端命令、报错诊所或 SOP
            </label>
            <Search className="w-4 h-4 text-blue-200/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="mobile-search-input"
              ref={mobileSearchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜索知识、命令、报错..."
              className="w-full pl-9 pr-8 py-2 rounded-lg text-xs bg-white/10 border border-white/20 text-white placeholder-blue-200/65 focus:outline-none focus:border-sky-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-blue-200"
                aria-label="清空搜索"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {searchQuery.trim() && (
            <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
              {searchResults.length > 0 ? (
                searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => onSelectSearchResult(res)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-white/10 hover:bg-blue-600/40 flex flex-col"
                  >
                    <span className="text-[11px] font-medium text-sky-300">
                      {res.type.startsWith('真实条目 · ') ? '真实条目' : res.type}
                    </span>
                    <span className="text-xs text-white truncate">{res.title}</span>
                  </button>
                ))
              ) : (
                <div className="text-center py-2 text-xs text-blue-200/75">未找到匹配节点</div>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
