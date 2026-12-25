import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Bot,
  FilePlus2,
  FileText,
  Play,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import {
  ZHIDA_CROSS_TENANT_CHUNKS,
  ZHIDA_QUERY_PRESETS,
  ZHIDA_SAMPLE_CHUNKS,
  ZHIDA_TENANT_PROFILES,
  type ZhidaKbChunk,
} from '../data/zhidaCloudCaseData';
import {
  buildSimulatedRagAnswer,
  ZHIDA_REFUSAL_THRESHOLD,
  type ZhidaSimulatedAnswer,
} from '../utils/zhidaRagSimulator';

interface ZhidaCloudSimulatorProps {
  onNotify: (message: string) => void;
}

export function ZhidaCloudSimulator({ onNotify }: ZhidaCloudSimulatorProps) {
  const inputId = useId();
  const [tenantId, setTenantId] = useState<'demo-corp' | 'tea-shop'>('demo-corp');
  const [threshold, setThreshold] = useState<number>(ZHIDA_REFUSAL_THRESHOLD);
  const [customChunks, setCustomChunks] = useState<ZhidaKbChunk[]>([]);
  const [showAddChunk, setShowAddChunk] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocContent, setNewDocContent] = useState('');

  const [activePreset, setActivePreset] = useState<string>(ZHIDA_QUERY_PRESETS[0].id);
  const [query, setQuery] = useState<string>(ZHIDA_QUERY_PRESETS[0].query);

  const tenantChunks = useMemo<ZhidaKbChunk[]>(() => {
    const base =
      tenantId === 'demo-corp' ? ZHIDA_SAMPLE_CHUNKS : ZHIDA_CROSS_TENANT_CHUNKS;
    const extras = customChunks.filter((c) => c.tenantScope === tenantId);
    return [...base, ...extras];
  }, [tenantId, customChunks]);

  const [result, setResult] = useState<ZhidaSimulatedAnswer>(() =>
    buildSimulatedRagAnswer(ZHIDA_QUERY_PRESETS[0].query, ZHIDA_SAMPLE_CHUNKS, {
      threshold: ZHIDA_REFUSAL_THRESHOLD,
    })
  );
  const [streamedText, setStreamedText] = useState<string>(() => result.answerText);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [activeChunkId, setActiveChunkId] = useState<string | null>(
    () => result.hits[0]?.chunk.id ?? null
  );
  const [queryCount, setQueryCount] = useState<number>(1);
  const [totalTokens, setTotalTokens] = useState<number>(
    () => result.promptTokens + result.completionTokens
  );
  const [feedbackLog, setFeedbackLog] = useState<{ up: number; down: number; last?: string }>({
    up: 0,
    down: 0,
  });
  const [currentFeedback, setCurrentFeedback] = useState<'up' | 'down' | null>(null);
  const [inputError, setInputError] = useState<string>('');
  const streamTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    };
  }, []);

  const runSearch = (
    targetQuery: string,
    chunks: ZhidaKbChunk[],
    nextThreshold: number,
    withStream = true
  ) => {
    if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    const next = buildSimulatedRagAnswer(targetQuery, chunks, { threshold: nextThreshold });
    setResult(next);
    setActiveChunkId(next.hits[0]?.chunk.id ?? next.allScored[0]?.chunk.id ?? null);
    setCurrentFeedback(null);

    if (!withStream) {
      setStreamedText(next.answerText);
      setIsStreaming(false);
      return;
    }

    setStreamedText('');
    setIsStreaming(true);
    setQueryCount((c) => c + 1);
    setTotalTokens((t) => t + next.promptTokens + next.completionTokens);

    let cursor = 0;
    const chunkSize = 6;
    streamTimerRef.current = window.setInterval(() => {
      cursor += chunkSize;
      if (cursor >= next.answerText.length) {
        if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
        setStreamedText(next.answerText);
        setIsStreaming(false);
        onNotify(
          next.refused
            ? `命中拒答阈值（${nextThreshold.toFixed(2)}），未编造任何引用`
            : `SSE 流式问答完成：租户 ${tenantId} 召回 ${next.hits.length} 条依据`
        );
      } else {
        setStreamedText(next.answerText.slice(0, cursor));
      }
    }, 16);
  };

  const handleAsk = (customQuery?: string) => {
    const target = (typeof customQuery === 'string' ? customQuery : query).trim();
    if (!target) {
      setInputError('请输入你想向企业知识库提问的问题');
      return;
    }
    setInputError('');
    runSearch(target, tenantChunks, threshold, true);
  };

  const handleSwitchTenant = (nextTenant: 'demo-corp' | 'tea-shop') => {
    setTenantId(nextTenant);
    const nextChunks = [
      ...(nextTenant === 'demo-corp' ? ZHIDA_SAMPLE_CHUNKS : ZHIDA_CROSS_TENANT_CHUNKS),
      ...customChunks.filter((c) => c.tenantScope === nextTenant),
    ];
    const nextQuery =
      nextTenant === 'tea-shop' ? '加盟费和保证金是多少？' : ZHIDA_QUERY_PRESETS[0].query;
    setQuery(nextQuery);
    setActivePreset(nextTenant === 'demo-corp' ? ZHIDA_QUERY_PRESETS[0].id : '');
    runSearch(nextQuery, nextChunks, threshold, false);
    onNotify(`已切换至隔离租户 tenant_id = ${nextTenant}`);
  };

  const handleThresholdChange = (val: number) => {
    setThreshold(val);
    runSearch(query.trim() || ZHIDA_QUERY_PRESETS[0].query, tenantChunks, val, false);
  };

  const handleAddCustomChunk = () => {
    const title = newDocTitle.trim() || '自定义企业手册.md';
    const content = newDocContent.trim();
    if (content.length < 8) {
      onNotify('请至少输入 8 个字的知识库内容');
      return;
    }
    // Extract simple Chinese/English tokens as deterministic keywords
    const words = Array.from(
      new Set(
        content
          .split(/[\s，。？！、,.?!:：;；()（）]+/)
          .flatMap((seg) => (seg.length >= 2 ? [seg.slice(0, 4), seg.slice(0, 2)] : []))
          .filter(Boolean)
      )
    ).slice(0, 10);

    const newChunk: ZhidaKbChunk = {
      id: `chk-custom-${Date.now()}`,
      docId: `doc-custom-${Date.now()}`,
      docTitle: title,
      section: '自定义切片（仅浏览器内存）',
      page: 1,
      tenantScope: tenantId,
      keywords: words,
      content,
    };
    const updated = [...customChunks, newChunk];
    setCustomChunks(updated);
    setNewDocTitle('');
    setNewDocContent('');
    setShowAddChunk(false);
    const nextTenantChunks = [
      ...(tenantId === 'demo-corp' ? ZHIDA_SAMPLE_CHUNKS : ZHIDA_CROSS_TENANT_CHUNKS),
      ...updated.filter((c) => c.tenantScope === tenantId),
    ];
    runSearch(query, nextTenantChunks, threshold, false);
    onNotify(`已向租户 ${tenantId} 临时知识库追加 1 个切片，可立即提问验证`);
  };

  const handleFeedback = (type: 'up' | 'down') => {
    if (currentFeedback === type) return;
    setCurrentFeedback(type);
    setFeedbackLog((prev) => ({
      up: prev.up + (type === 'up' ? 1 : 0),
      down: prev.down + (type === 'down' ? 1 : 0),
      last:
        type === 'up'
          ? '已标记有效回答（正样本）'
          : '已回流至黄金评测候选池（待脱敏复核）',
    }));
    onNotify(type === 'up' ? '感谢反馈：已计入满意度统计' : '已模拟回流至黄金评测待审池（Flow Z5）');
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-blue-400/20 bg-slate-50/90 dark:bg-slate-900/75 p-4 sm:p-5 transition-colors space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-sky-600 text-white shrink-0">
            <Bot className="w-4 h-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                在线模拟：多租户隔离 · 混合检索 · SSE 流式问答
              </h4>
              <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-200">
                · 前端确定性模拟，非真实 LLM/向量库
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
              可切换企业租户测试数据隔离、实时拖动拒答阈值、追加临时文档切片并观察得分拆解
            </p>
          </div>
        </div>

        {/* Tenant switcher */}
        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80"
          role="group"
          aria-label="切换隔离租户"
        >
          {ZHIDA_TENANT_PROFILES.map((tp) => {
            const active = tenantId === tp.id;
            return (
              <button
                key={tp.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSwitchTenant(tp.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tp.id === 'demo-corp' ? '星辰科技' : '云栖茶坊'}（{tp.id}）
              </button>
            );
          })}
        </div>
      </div>

      {/* Presets + Add chunk button + live threshold control */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-200/70 dark:border-blue-400/15">
        <div className="flex flex-wrap items-center gap-1.5">
          {ZHIDA_QUERY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setActivePreset(preset.id);
                setQuery(preset.query);
                handleAsk(preset.query);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                activePreset === preset.id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-200/70 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-slate-300/70 dark:hover:bg-slate-700'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowAddChunk((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 hover:bg-sky-100 dark:hover:bg-sky-500/25"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>{showAddChunk ? '收起上传' : '追加文档切片'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs tabular-nums">
          <label htmlFor="sim-threshold" className="font-semibold text-slate-700 dark:text-blue-100 whitespace-nowrap">
            拒答阈值
          </label>
          <input
            id="sim-threshold"
            type="range"
            min={0.1}
            max={0.85}
            step={0.02}
            value={threshold}
            onChange={(e) => handleThresholdChange(Number(e.target.value))}
            className="w-24 accent-sky-600"
          />
          <span className="font-mono font-bold text-amber-700 dark:text-amber-300 w-9 text-right">
            {threshold.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Inline custom chunk form */}
      {showAddChunk && (
        <div className="rounded-xl p-3.5 border border-sky-200 dark:border-sky-400/30 bg-white dark:bg-slate-950/75 space-y-2.5 text-xs">
          <div className="font-bold text-slate-900 dark:text-white">
            临时向租户 <span className="font-mono text-sky-600 dark:text-sky-300">{tenantId}</span> 知识库追加 1 个切片（纯浏览器内存）
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={newDocTitle}
              onChange={(e) => setNewDocTitle(e.target.value)}
              placeholder="文档名，如：年假制度.md"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={newDocContent}
              onChange={(e) => setNewDocContent(e.target.value)}
              placeholder="粘贴一段规则，如：入职满1年享受10天带薪年假，可跨年顺延..."
              className="sm:col-span-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddChunk(false)}
              className="px-3 py-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleAddCustomChunk}
              className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold"
            >
              切块入库并检索
            </button>
          </div>
        </div>
      )}

      {/* Question Input Row */}
      <div className="flex flex-col sm:flex-row gap-2">
        <label htmlFor={inputId} className="sr-only">
          向智答云企业知识库提问
        </label>
        <input
          id={inputId}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (inputError) setInputError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAsk();
          }}
          placeholder={
            tenantId === 'tea-shop'
              ? '试问：加盟费和保证金是多少？或尝试问星辰科技的“退款几天到账”验证隔离'
              : '试问：订阅退款几天到账？或尝试问云栖茶坊的“加盟费是多少”验证隔离'
          }
          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/90 px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        <button
          type="button"
          onClick={() => handleAsk()}
          disabled={isStreaming}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
        >
          {isStreaming ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
          {isStreaming ? '流式输出中...' : '模拟流式提问'}
        </button>
      </div>
      {inputError && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{inputError}</p>
      )}

      {/* Split panel: Streaming Answer + Source Chunk Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: SSE Streaming Answer Bubble + Feedback + Token Ledger */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div
            className={`flex-1 rounded-xl border p-4 space-y-3 ${
              result.refused
                ? 'border-amber-300 dark:border-amber-400/35 bg-amber-50/75 dark:bg-amber-500/10'
                : 'border-slate-200 dark:border-blue-400/20 bg-white dark:bg-slate-950/70'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 font-bold ${
                  result.refused
                    ? 'text-amber-800 dark:text-amber-200'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {result.refused ? (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5" />
                    低置信度 · 已触发诚实拒答
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    SSE 流式回复（租户 {tenantId} · 带原文出处）
                  </>
                )}
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-blue-200/75 tabular-nums">
                最高融合分：{result.confidence.toFixed(2)}（阈值 {threshold.toFixed(2)}）
              </span>
            </div>

            <div className="text-xs leading-relaxed whitespace-pre-line text-slate-800 dark:text-slate-100 min-h-[96px]">
              {streamedText}
              {isStreaming && (
                <span className="inline-block w-1.5 h-3.5 ml-0.5 bg-sky-500 animate-pulse align-middle" />
              )}
            </div>

            {result.hits.length > 0 && !result.refused && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70 dark:border-blue-400/15">
                <span className="text-[11px] text-slate-500 dark:text-blue-200/70">引用出处：</span>
                {result.hits.map((hit, idx) => {
                  const selected = activeChunkId === hit.chunk.id;
                  return (
                    <button
                      key={hit.chunk.id}
                      type="button"
                      onClick={() => setActiveChunkId(hit.chunk.id)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors ${
                        selected
                          ? 'bg-sky-600 border-sky-600 text-white'
                          : 'bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-400/30 text-sky-800 dark:text-sky-200 hover:bg-sky-100'
                      }`}
                    >
                      <span className="font-mono">[{idx + 1}]</span>
                      <span className="truncate max-w-[160px]">{hit.chunk.docTitle}</span>
                      <span className="font-mono opacity-80">P{hit.chunk.page}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Answer Feedback Flywheel (Flow Z5) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-blue-400/15 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-blue-200/70">回答反馈：</span>
                <button
                  type="button"
                  onClick={() => handleFeedback('up')}
                  aria-pressed={currentFeedback === 'up'}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border transition-colors ${
                    currentFeedback === 'up'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-200 hover:border-emerald-400'
                  }`}
                >
                  <ThumbsUp className="w-3 h-3" />
                  准确
                </button>
                <button
                  type="button"
                  onClick={() => handleFeedback('down')}
                  aria-pressed={currentFeedback === 'down'}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border transition-colors ${
                    currentFeedback === 'down'
                      ? 'bg-rose-600 border-rose-600 text-white'
                      : 'border-slate-200 dark:border-blue-400/25 text-slate-600 dark:text-blue-200 hover:border-rose-400'
                  }`}
                >
                  <ThumbsDown className="w-3 h-3" />
                  答偏/回流评测
                </button>
              </div>
              <span className="text-slate-500 dark:text-blue-200/70 tabular-nums">
                {feedbackLog.last ?? `点赞 ${feedbackLog.up} · 点踩 ${feedbackLog.down}`}
              </span>
            </div>
          </div>

          {/* Usage & Cost Ledger Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-blue-400/20 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-blue-100">
              <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>模拟配额账本（假设费率）</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-slate-600 dark:text-blue-200/80">
              <span>本轮 {result.promptTokens + result.completionTokens} tokens</span>
              <span>预估 ¥{result.estimatedCostCny.toFixed(5)}</span>
              <span className="text-sky-700 dark:text-sky-300 font-bold">
                会话累计 {queryCount} 次 / {totalTokens} tokens
              </span>
            </div>
          </div>
        </div>

        {/* Right: Enterprise KB Chunks & Full Retrieval Score Breakdown */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950/70 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-white">
              <FileText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              租户 {tenantId} 切片（{tenantChunks.length} 块）
            </span>
            <span className="font-mono text-[10px] text-slate-500 dark:text-blue-200/70">
              BM25 0.62 + 向量 0.38
            </span>
          </div>

          <div className="space-y-2">
            {result.allScored.map((scored) => {
              const { chunk } = scored;
              const cited = result.hits.some((h) => h.chunk.id === chunk.id);
              const isSelected = activeChunkId === chunk.id;
              return (
                <button
                  key={chunk.id}
                  type="button"
                  onClick={() => setActiveChunkId(chunk.id)}
                  className={`w-full text-left p-2.5 rounded-lg border text-[11px] transition-colors space-y-1.5 ${
                    isSelected
                      ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-400 dark:border-sky-400'
                      : cited
                      ? 'bg-emerald-50/60 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-400/30'
                      : 'bg-slate-50/75 dark:bg-slate-900/50 border-slate-200/70 dark:border-blue-400/15'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {chunk.docTitle} · {chunk.section}
                    </span>
                    <span
                      className={`font-mono text-[10px] shrink-0 font-bold tabular-nums ${
                        cited
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-slate-400 dark:text-blue-200/60'
                      }`}
                    >
                      {cited ? '引用' : '过滤'} · {scored.hybridScore.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-blue-200/80 leading-relaxed line-clamp-2">
                    {chunk.content}
                  </p>
                  <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500 dark:text-blue-200/70 tabular-nums">
                    <span>关键词 {scored.keywordScore.toFixed(2)}</span>
                    <span>向量 {scored.vectorScore.toFixed(2)}</span>
                    <div className="flex-1 h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          cited ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-600'
                        }`}
                        style={{ width: `${Math.min(100, Math.round(scored.hybridScore * 100))}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
