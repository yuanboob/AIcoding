import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, FileText, RotateCcw, Search } from 'lucide-react';
import {
  BIZ_TEMPLATES_FULL,
  TEMPLATE_ITEMS_FULL,
} from '../data/repoTemplatesData';
import { copyTextToClipboard } from '../utils/clipboard';
import { EXTRA_STORAGE_KEYS, STORAGE_SYNC_EVENT } from '../utils/learningSystem';
import { extractTemplateVars, renderTemplateBody } from '../utils/repoAssets';
import { CodeBlock } from './CodeBlock';

function loadTemplateDrafts(): Record<string, Record<string, string>> {
  try {
    const raw = window.localStorage.getItem(EXTRA_STORAGE_KEYS.templateDrafts);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, Record<string, string>>)
      : {};
  } catch {
    return {};
  }
}

interface TemplateLibraryPanelProps {
  onNotify: (msg: string) => void;
  initialQuery?: string;
  initialNonce?: number;
}

type LibraryTab = 'biz' | 'item';

export function TemplateLibraryPanel({
  onNotify,
  initialQuery,
  initialNonce,
}: TemplateLibraryPanelProps) {
  const [tab, setTab] = useState<LibraryTab>('biz');
  const [query, setQuery] = useState<string>(initialQuery ?? '');
  const [selectedId, setSelectedId] = useState<string>(BIZ_TEMPLATES_FULL[0].id);
  const [valuesByTpl, setValuesByTpl] = useState<Record<string, Record<string, string>>>(
    loadTemplateDrafts
  );

  useEffect(() => {
    if (!initialQuery) return;
    setQuery(initialQuery);
    const q = initialQuery.toLowerCase();
    const bizMatch = BIZ_TEMPLATES_FULL.find(
      (t) => t.title.toLowerCase().includes(q) || t.id.toLowerCase() === q
    );
    if (bizMatch) {
      setTab('biz');
      setSelectedId(bizMatch.id);
      return;
    }
    const itemMatch = TEMPLATE_ITEMS_FULL.find(
      (t) => t.title.toLowerCase().includes(q) || t.id.toLowerCase() === q
    );
    if (itemMatch) {
      setTab('item');
      setSelectedId(itemMatch.id);
    }
  }, [initialQuery, initialNonce]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        EXTRA_STORAGE_KEYS.templateDrafts,
        JSON.stringify(valuesByTpl)
      );
    } catch {
      // ignore storage errors
    }
  }, [valuesByTpl]);

  useEffect(() => {
    const onRestore = () => setValuesByTpl(loadTemplateDrafts());
    window.addEventListener(STORAGE_SYNC_EVENT, onRestore);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, onRestore);
  }, []);

  const totalCount = BIZ_TEMPLATES_FULL.length + TEMPLATE_ITEMS_FULL.length;

  const filteredBiz = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BIZ_TEMPLATES_FULL;
    return BIZ_TEMPLATES_FULL.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.purpose.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredItem = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TEMPLATE_ITEMS_FULL;
    return TEMPLATE_ITEMS_FULL.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.module.toLowerCase().includes(q) ||
        t.sourceFile.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
    );
  }, [query]);

  const activeBiz = useMemo(() => {
    if (tab !== 'biz') return null;
    return filteredBiz.find((t) => t.id === selectedId) ?? filteredBiz[0] ?? null;
  }, [tab, filteredBiz, selectedId]);

  const activeItem = useMemo(() => {
    if (tab !== 'item') return null;
    return filteredItem.find((t) => t.id === selectedId) ?? filteredItem[0] ?? null;
  }, [tab, filteredItem, selectedId]);

  const activeTitle = activeBiz?.title ?? activeItem?.title ?? '';
  const activeId = activeBiz?.id ?? activeItem?.id ?? '';
  const activeBody = activeBiz?.body ?? activeItem?.body ?? '';

  const templateVars = useMemo(() => extractTemplateVars(activeBody), [activeBody]);
  const currentValues = useMemo(() => valuesByTpl[activeId] ?? {}, [valuesByTpl, activeId]);
  const renderedBody = useMemo(
    () => renderTemplateBody(activeBody, currentValues),
    [activeBody, currentValues]
  );

  const filledCount = templateVars.filter((v) => currentValues[v]?.trim()).length;

  const handleTabSwitch = (next: LibraryTab) => {
    setTab(next);
    setSelectedId(next === 'biz' ? BIZ_TEMPLATES_FULL[0].id : TEMPLATE_ITEMS_FULL[0].id);
  };

  const handleVarChange = (varName: string, val: string) => {
    if (!activeId) return;
    setValuesByTpl((prev) => ({
      ...prev,
      [activeId]: {
        ...(prev[activeId] ?? {}),
        [varName]: val,
      },
    }));
  };

  const handleResetVars = () => {
    if (!activeId) return;
    setValuesByTpl((prev) => {
      const next = { ...prev };
      delete next[activeId];
      return next;
    });
    onNotify('已清空当前模板变量');
  };

  const handleCopy = async () => {
    if (!renderedBody) return;
    const ok = await copyTextToClipboard(renderedBody);
    if (ok) {
      onNotify(`已复制「${activeTitle}」渲染正文`);
    } else {
      onNotify('复制失败，请手动选中预览区复制');
    }
  };

  const handleDownload = () => {
    if (!renderedBody) return;
    const blob = new Blob([renderedBody], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeId || 'template'}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`已下载 ${activeId || 'template'}.md`);
  };

  return (
    <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              可填变量模板库（{totalCount} 套真实模板）
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/75 tabular-nums">
              经营模板 {BIZ_TEMPLATES_FULL.length} 套 · 知识条目模板 {TEMPLATE_ITEMS_FULL.length} 套 · 自动解析 {'{{变量}}'} 实时渲染并导出 Markdown
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1" role="tablist" aria-label="模板库分类">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'biz'}
              onClick={() => handleTabSwitch('biz')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'biz'
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:bg-slate-200 dark:hover:bg-blue-900/40'
              }`}
            >
              经营模板 ({BIZ_TEMPLATES_FULL.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'item'}
              onClick={() => handleTabSwitch('item')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'item'
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:bg-slate-200 dark:hover:bg-blue-900/40'
              }`}
            >
              知识条目模板 ({TEMPLATE_ITEMS_FULL.length})
            </button>
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索模板标题或分类..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-900/70 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Selectable template list */}
        <div className="lg:col-span-4 max-h-[420px] overflow-y-auto space-y-1.5 pr-1">
          {tab === 'biz' ? (
            filteredBiz.length > 0 ? (
              filteredBiz.map((tpl) => {
                const isSelected = activeBiz?.id === tpl.id;
                const vars = extractTemplateVars(tpl.body);
                const varCount = vars.length;
                const tplFilled = vars.filter((v) => valuesByTpl[tpl.id]?.[v]?.trim()).length;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedId(tpl.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-violet-50 dark:bg-violet-500/20 border-violet-400 text-slate-900 dark:text-white'
                        : 'bg-slate-50/75 dark:bg-slate-900/50 border-slate-200/80 dark:border-blue-400/15 text-slate-700 dark:text-slate-200 hover:border-violet-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] mb-0.5">
                      <span className="font-semibold text-violet-700 dark:text-violet-300">
                        {tpl.category}
                      </span>
                      <span
                        className={`font-mono tabular-nums ${
                          tplFilled > 0
                            ? 'font-bold text-emerald-700 dark:text-emerald-300'
                            : 'text-slate-400 dark:text-blue-200/60'
                        }`}
                      >
                        {tplFilled > 0 ? `已填 ${tplFilled}/${varCount}` : `${varCount} 变量`}
                      </span>
                    </div>
                    <div className="text-xs font-bold truncate">{tpl.title}</div>
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-xs text-slate-500 dark:text-blue-200/70 text-center">
                无匹配经营模板
              </div>
            )
          ) : filteredItem.length > 0 ? (
            filteredItem.map((tpl) => {
              const isSelected = activeItem?.id === tpl.id;
              const vars = extractTemplateVars(tpl.body);
              const tplFilled = vars.filter((v) => valuesByTpl[tpl.id]?.[v]?.trim()).length;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedId(tpl.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-violet-50 dark:bg-violet-500/20 border-violet-400 text-slate-900 dark:text-white'
                      : 'bg-slate-50/75 dark:bg-slate-900/50 border-slate-200/80 dark:border-blue-400/15 text-slate-700 dark:text-slate-200 hover:border-violet-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] mb-0.5">
                    <span className="font-semibold text-violet-700 dark:text-violet-300 truncate">
                      领域 0{tpl.domain} · {tpl.module}
                    </span>
                    <span
                      className={`font-mono shrink-0 tabular-nums ${
                        tplFilled > 0
                          ? 'font-bold text-emerald-700 dark:text-emerald-300'
                          : 'text-slate-400 dark:text-blue-200/60'
                      }`}
                    >
                      {tplFilled > 0 ? `已填 ${tplFilled}/${vars.length}` : vars.length > 0 ? `${vars.length} 变量` : '通用模板'}
                    </span>
                  </div>
                  <div className="text-xs font-bold truncate">{tpl.title}</div>
                </button>
              );
            })
          ) : (
            <div className="p-4 text-xs text-slate-500 dark:text-blue-200/70 text-center">
              无匹配条目模板
            </div>
          )}
        </div>

        {/* Variable editor + live rendered preview */}
        <div className="lg:col-span-8 rounded-xl p-4 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 space-y-3">
          {activeId ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-blue-400/15">
                <div className="min-w-0">
                  <div
                    className="text-[11px] font-medium text-violet-700 dark:text-violet-300"
                    title={activeId}
                  >
                    {activeBiz
                      ? `${activeBiz.category}`
                      : activeItem
                      ? `领域 0${activeItem.domain} · ${activeItem.module}`
                      : '模板详情'}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {activeTitle}
                  </h4>
                  {activeBiz?.purpose && (
                    <p className="text-[11px] text-slate-600 dark:text-blue-200/80 mt-0.5">
                      {activeBiz.purpose}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {templateVars.length > 0 && filledCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetVars}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-200 hover:bg-white dark:hover:bg-white/10"
                    >
                      <RotateCcw className="w-3 h-3" />
                      清空
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-violet-600 hover:bg-violet-500 text-white"
                  >
                    <Copy className="w-3 h-3" />
                    复制正文
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-violet-300 dark:border-violet-400/35 text-violet-700 dark:text-violet-200 hover:bg-violet-50 dark:hover:bg-violet-500/20"
                  >
                    <Download className="w-3 h-3" />
                    下载 Markdown
                  </button>
                </div>
              </div>

              {templateVars.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      动态变量填写（已填 {filledCount}/{templateVars.length}）
                    </span>
                    <span className="text-slate-400 dark:text-blue-200/60">
                      草稿自动保存至本地，实时替换预览
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                    {templateVars.map((v) => (
                      <label key={v} className="block space-y-0.5">
                        <span className="text-[10px] font-mono font-semibold text-slate-600 dark:text-blue-200/80">
                          {v}
                        </span>
                        <input
                          type="text"
                          value={currentValues[v] ?? ''}
                          onChange={(e) => handleVarChange(v, e.target.value)}
                          placeholder={`填入 ${v}`}
                          className="w-full px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-blue-400/25 bg-white dark:bg-slate-950/70 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-violet-500"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  渲染预览
                </div>
                <CodeBlock
                  language="md"
                  wrap
                  code={renderedBody}
                  className="max-h-72 overflow-y-auto rounded-xl border border-slate-800 dark:border-blue-400/20 bg-slate-950"
                />
              </div>

              {(activeBiz?.instructions || activeBiz?.notes) && (
                <div className="text-[11px] text-slate-500 dark:text-blue-200/75 space-y-0.5 pt-1 border-t border-slate-200/70 dark:border-blue-400/15">
                  {activeBiz.instructions && (
                    <p>
                      <strong className="text-slate-700 dark:text-slate-200">用法：</strong>
                      {activeBiz.instructions}
                    </p>
                  )}
                  {activeBiz.notes && (
                    <p>
                      <strong className="text-slate-700 dark:text-slate-200">提示：</strong>
                      {activeBiz.notes}
                    </p>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-blue-200/75">
              请在左侧选择或调整搜索词查看模板。
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
