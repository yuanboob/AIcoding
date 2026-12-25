import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Columns2,
  Copy,
  Search,
} from 'lucide-react';
import {
  getExamplesForDomain,
  KNOWLEDGE_WORKED_EXAMPLES,
  type KnowledgeWorkedExample,
} from '../data/knowledgeExamplesData';
import { SHORT_DOMAIN_LABELS } from '../data/knowledgeTaxonomy';
import { KNOWLEDGE_DOMAINS } from '../data/panoramaData';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import type { SelectedNode } from '../types/panorama';
import { copyTextToClipboard } from '../utils/clipboard';
import { CodeBlock } from './CodeBlock';

export function CopySnippetButton({
  text,
  label = '复制',
  onNotify,
}: {
  text: string;
  label?: string;
  onNotify?: (msg: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      onNotify?.('已复制示例代码到剪贴板');
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      onNotify?.('复制失败，请手动选中代码复制');
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? '已复制' : label}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-700/80 hover:bg-slate-600 text-slate-100 transition-colors shrink-0"
    >
      {copied ? (
        <>
          <Check className="w-3 h-3 text-emerald-300" />
          <span>已复制</span>
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export function WorkedExampleCard({
  example,
  showDomainTag = false,
  highlighted = false,
  onSelectNode,
  onNotify,
}: {
  example: KnowledgeWorkedExample;
  showDomainTag?: boolean;
  highlighted?: boolean;
  onSelectNode: (node: SelectedNode) => void;
  onNotify?: (msg: string) => void;
}) {
  const [codeTab, setCodeTab] = useState<'good' | 'anti' | 'split'>('good');
  const activeCode = codeTab === 'anti' ? example.antiPatternCode : example.code;

  return (
    <article
      id={`example-${example.id}`}
      className={`rounded-xl border scroll-mt-24 overflow-hidden flex flex-col transition-shadow ${
        highlighted
          ? 'border-blue-500 dark:border-sky-400 ring-2 ring-blue-500/35 dark:ring-sky-400/35 bg-blue-50/35 dark:bg-[#0d2455]'
          : 'border-slate-200/90 dark:border-blue-400/20 bg-white dark:bg-[#0b1d45]/80'
      }`}
    >
      <div className="p-4 sm:p-5 space-y-3.5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-blue-200/75 tabular-nums">
            {showDomainTag && (
              <>
                <span className="font-semibold text-blue-700 dark:text-sky-300">
                  0{example.domainId} {SHORT_DOMAIN_LABELS[example.domainId]}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono uppercase">{example.language}</span>
            <span aria-hidden="true">·</span>
            <span>场景：{example.scenario}</span>
          </div>
          <h5 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
            {example.title}
          </h5>
          <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-blue-100/90">
            {example.what} {example.why}
          </p>
        </div>

        {/* Code vs Anti-pattern Toggle + Desktop Split View */}
        <div className="rounded-xl overflow-hidden bg-slate-900 border border-slate-800 dark:border-blue-400/20">
          <div className="px-3 py-2 bg-slate-800/90 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label={`${example.title} 正反示例切换`}
              className="flex items-center gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'good'}
                onClick={() => setCodeTab('good')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  codeTab === 'good'
                    ? 'bg-emerald-600/25 text-emerald-200 border border-emerald-400/35'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>正确示例</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'anti'}
                onClick={() => setCodeTab('anti')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  codeTab === 'anti'
                    ? 'bg-rose-600/25 text-rose-200 border border-rose-400/35'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <AlertTriangle className="w-3 h-3" />
                <span>反面踩坑</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'split'}
                onClick={() => setCodeTab('split')}
                className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  codeTab === 'split'
                    ? 'bg-blue-600/30 text-sky-200 border border-sky-400/40'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Columns2 className="w-3 h-3" />
                <span>并排对比</span>
              </button>
            </div>
            <CopySnippetButton
              text={activeCode}
              label={codeTab === 'split' ? '复制正确示例' : '复制'}
              onNotify={onNotify}
            />
          </div>

          {codeTab === 'split' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-700/80">
              <div className="min-w-0">
                <div className="px-3.5 py-1.5 bg-rose-950/60 border-b border-rose-500/25 text-[11px] font-semibold text-rose-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span className="truncate">反面踩坑：{example.antiPatternLabel}</span>
                </div>
                <CodeBlock code={example.antiPatternCode} language={example.language} />
              </div>
              <div className="min-w-0">
                <div className="px-3.5 py-1.5 bg-emerald-950/60 border-b border-emerald-500/25 text-[11px] font-semibold text-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span>正确推荐写法</span>
                </div>
                <CodeBlock code={example.code} language={example.language} />
              </div>
            </div>
          ) : (
            <>
              {codeTab === 'anti' && (
                <div className="px-4 py-2 bg-rose-950/60 border-b border-rose-500/25 text-[11.5px] text-rose-200">
                  常见误区：{example.antiPatternLabel}
                </div>
              )}
              <CodeBlock code={activeCode} language={example.language} />
            </>
          )}
        </div>

        {/* Natural numbered practical notes */}
        <ol className="space-y-1 text-xs text-slate-600 dark:text-blue-200/85 pt-0.5">
          {example.steps.map((step, idx) => (
            <li key={step} className="flex items-start gap-2 leading-relaxed">
              <span className="font-mono font-bold text-blue-600 dark:text-sky-300 shrink-0 tabular-nums">
                {idx + 1}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        {/* Readable Chinese knowledge links */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs pt-1 border-t border-slate-100 dark:border-blue-400/10">
          <span className="text-slate-500 dark:text-blue-200/70">延伸条目：</span>
          {example.relatedIds.map((id) => {
            const title = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
            return (
              <button
                key={id}
                type="button"
                title={id}
                onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                className="font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
              >
                {title}
              </button>
            );
          })}
        </div>
      </div>
    </article>
  );
}

interface KnowledgeExamplesGalleryProps {
  mode: 'domain' | 'all';
  domainId?: number;
  highlightedExampleId?: string;
  onSelectNode: (node: SelectedNode) => void;
  onNotify?: (msg: string) => void;
}

export function KnowledgeExamplesGallery({
  mode,
  domainId = 1,
  highlightedExampleId,
  onSelectNode,
  onNotify,
}: KnowledgeExamplesGalleryProps) {
  const [selectedDomain, setSelectedDomain] = useState<number | 'all'>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!highlightedExampleId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`example-${highlightedExampleId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [highlightedExampleId, domainId]);

  const items = useMemo(() => {
    if (mode === 'domain') return getExamplesForDomain(domainId);
    const q = query.trim().toLowerCase();
    return KNOWLEDGE_WORKED_EXAMPLES.filter((ex) => {
      if (selectedDomain !== 'all' && ex.domainId !== selectedDomain) return false;
      if (!q) return true;
      return (
        ex.title.toLowerCase().includes(q) ||
        ex.scenario.toLowerCase().includes(q) ||
        ex.what.toLowerCase().includes(q) ||
        ex.why.toLowerCase().includes(q) ||
        ex.code.toLowerCase().includes(q) ||
        ex.language.toLowerCase().includes(q)
      );
    });
  }, [mode, domainId, selectedDomain, query]);

  if (mode === 'domain') {
    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-blue-700 dark:text-sky-300 tabular-nums">
            本章实战示例 · 共 {items.length} 个（支持正反并排对比与一键复制）
          </div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            看懂真实代码与配置长什么样
          </h4>
        </div>
        <div className="space-y-4">
          {items.map((ex) => (
            <WorkedExampleCard
              key={ex.id}
              example={ex}
              highlighted={highlightedExampleId === ex.id}
              onSelectNode={onSelectNode}
              onNotify={onNotify}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="32 实战示例库"
      className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-5"
    >
      <div className="space-y-1">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          8 大领域 · 32 个可复制实战示例
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-blue-200/80 leading-relaxed">
          覆盖高频开发、排查、安全、AI 与上线场景，每个示例均附「正确示例 / 反面踩坑对比」与落地步骤。
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索示例标题、场景、SQL、Docker、SSE、RAG、幂等..."
            className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-blue-400/25 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <span className="text-xs text-slate-500 dark:text-blue-200/75 tabular-nums shrink-0">
          显示 {items.length} / {KNOWLEDGE_WORKED_EXAMPLES.length} 个示例
        </span>
      </div>

      <div
        role="group"
        aria-label="按领域筛选实战示例"
        className="flex flex-wrap gap-1.5"
      >
        <button
          type="button"
          aria-pressed={selectedDomain === 'all'}
          onClick={() => setSelectedDomain('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
            selectedDomain === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          全部 32
        </button>
        {KNOWLEDGE_DOMAINS.map((dom) => {
          const active = selectedDomain === dom.id;
          return (
            <button
              key={dom.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedDomain(dom.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              0{dom.id} {SHORT_DOMAIN_LABELS[dom.id]}
            </button>
          );
        })}
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500 dark:text-blue-200/75">
          未找到匹配的示例，请放宽关键词或切换领域筛选。
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((ex) => (
            <WorkedExampleCard
              key={ex.id}
              example={ex}
              showDomainTag
              onSelectNode={onSelectNode}
              onNotify={onNotify}
            />
          ))}
        </div>
      )}
    </section>
  );
}
