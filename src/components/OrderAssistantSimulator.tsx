import { useMemo, useState, useId } from 'react';
import {
  Bot,
  CheckCircle2,
  Copy,
  Package,
  Play,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  INITIAL_PARSED_ORDERS,
  ORDER_PRESETS,
} from '../data/panoramaData';
import type { OrderPreset, ParsedOrder } from '../types/panorama';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  aggregateSkuSummary,
  formatPickingListText,
  parseRawOrders,
} from '../utils/orderParser';

interface OrderAssistantSimulatorProps {
  onNotify: (message: string) => void;
}

export function OrderAssistantSimulator({ onNotify }: OrderAssistantSimulatorProps) {
  const textareaId = useId();
  const [activePreset, setActivePreset] = useState<string>(ORDER_PRESETS[0].id);
  const [rawText, setRawText] = useState<string>(ORDER_PRESETS[0].text);
  const [parsedOrders, setParsedOrders] = useState<ParsedOrder[]>(INITIAL_PARSED_ORDERS);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [inputError, setInputError] = useState<string>('');
  const [submittedKeys, setSubmittedKeys] = useState<Record<string, number>>({});
  const [idempotencyNotice, setIdempotencyNotice] = useState<{
    key: string;
    reused: boolean;
    count: number;
  } | null>(null);

  const currentBatchKey = useMemo(() => {
    const normalized = rawText.trim();
    let hash = 0;
    for (let i = 0; i < normalized.length; i += 1) {
      hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
    }
    return `idem-${hash.toString(16).padStart(8, '0')}`;
  }, [rawText]);

  const handleSimulateSubmit = () => {
    if (parsedOrders.length === 0) {
      onNotify('请先解析出至少一笔订单');
      return;
    }
    const prevCount = submittedKeys[currentBatchKey] ?? 0;
    const nextCount = prevCount + 1;
    setSubmittedKeys((prev) => ({ ...prev, [currentBatchKey]: nextCount }));
    const reused = prevCount > 0;
    setIdempotencyNotice({
      key: currentBatchKey,
      reused,
      count: parsedOrders.length,
    });
    onNotify(
      reused
        ? `已命中幂等键 ${currentBatchKey} · 零重复建单`
        : `模拟写入草稿批次 ${currentBatchKey}（${parsedOrders.length} 笔）`
    );
  };

  const handleRunParse = (customText?: string) => {
    const targetText = typeof customText === 'string' ? customText : rawText;
    if (!targetText.trim()) {
      setInputError('请先粘贴至少一行群接龙订单文本');
      return;
    }
    setInputError('');
    setIsParsing(true);
    window.setTimeout(() => {
      const results = parseRawOrders(targetText);
      setParsedOrders(results);
      setIsParsing(false);
      setIdempotencyNotice(null);
      onNotify(`解析完成：共识别 ${results.length} 笔订单`);
    }, 280);
  };

  const handleSelectPreset = (preset: OrderPreset) => {
    setActivePreset(preset.id);
    setRawText(preset.text);
    setInputError('');
    setIdempotencyNotice(null);
    handleRunParse(preset.text);
  };

  const handleQuickFixPhone = (orderId: string) => {
    setParsedOrders((prev) =>
      prev.map((row) =>
        row.id === orderId
          ? { ...row, phone: '138****6688', status: '已校验' }
          : row
      )
    );
    onNotify(`已从团员档案补全 ${orderId} 联系方式`);
  };

  const skuSummary = useMemo(() => aggregateSkuSummary(parsedOrders), [parsedOrders]);
  const totalRevenue = useMemo(
    () => parsedOrders.reduce((acc, cur) => acc + cur.amount, 0),
    [parsedOrders]
  );
  const flaggedCount = useMemo(
    () => parsedOrders.filter((o) => o.status !== '已校验').length,
    [parsedOrders]
  );

  const handleCopyPickingList = async () => {
    const text = formatPickingListText(parsedOrders, skuSummary);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      onNotify('已复制供应商 SKU 采购单到剪贴板');
    } else {
      onNotify('采购单已生成，可直接使用下方汇总清单');
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-blue-400/20 bg-slate-50/90 dark:bg-slate-900/75 p-4 sm:p-5 transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white shrink-0">
            <Bot className="w-4 h-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                在线模拟：群接龙订单结构化解析工作流
              </h4>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-400/30">
                前端确定性规则模拟 · 非真实 AI 调用
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
              串联导入订单 · 结构化提取 · 异常行高亮修复 · 幂等重复提交演示
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div
            className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/90"
            role="group"
            aria-label="切换示例场景"
          >
            {ORDER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activePreset === preset.id
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleRunParse()}
            disabled={isParsing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-xs whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
          >
            {isParsing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            {isParsing ? '解析中...' : '运行解析'}
          </button>

          <button
            type="button"
            onClick={handleSimulateSubmit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-300 dark:border-emerald-400/40 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 whitespace-nowrap shrink-0 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            模拟重复提交（幂等演示）
          </button>
        </div>
      </div>

      {idempotencyNotice && (
        <div
          role="status"
          className={`mb-4 px-3 py-2 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
            idempotencyNotice.reused
              ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-400/35 text-emerald-900 dark:text-emerald-200'
              : 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-400/30 text-blue-900 dark:text-sky-200'
          }`}
        >
          <span className="font-semibold">
            {idempotencyNotice.reused
              ? '已命中幂等键 · 零重复建单（返回初次草稿批次结果）'
              : `首次提交已写入内存草稿批次（共 ${idempotencyNotice.count} 笔）——再次点击将演示幂等拦截`}
          </span>
          <span className="font-mono text-[11px] opacity-85">
            Idempotency-Key: {idempotencyNotice.key}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="flex flex-col">
          <label
            htmlFor={textareaId}
            className="text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-200"
          >
            1. 粘贴微信群接龙文本（支持自由编辑）
          </label>
          <textarea
            id={textareaId}
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              if (inputError) setInputError('');
            }}
            rows={5}
            placeholder="例如：1. 张敏 13800138001 红富士苹果 2箱"
            className={`w-full rounded-xl border p-3 text-xs leading-relaxed font-mono transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-950/90 text-slate-800 dark:text-slate-100 ${
              inputError
                ? 'border-rose-400 dark:border-rose-500'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          />
          {inputError && (
            <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {inputError}
            </p>
          )}

          <div className="mt-3 rounded-xl border border-slate-200 dark:border-blue-400/20 bg-white dark:bg-slate-950/70 p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  供应商采购汇总单
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyPickingList}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-cyan-300 hover:bg-blue-100 dark:hover:bg-blue-500/30 whitespace-nowrap shrink-0 transition-colors"
              >
                <Copy className="w-3 h-3" />
                复制配货单
              </button>
            </div>
            {skuSummary.length > 0 ? (
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                {skuSummary.map((sku) => (
                  <span key={sku.name} className="inline-flex items-baseline gap-1 tabular-nums">
                    <span className="font-medium">{sku.name}</span>
                    <span className="font-mono font-bold text-blue-600 dark:text-cyan-300">
                      ×{sku.qty}
                      {sku.unit}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">·</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      ¥{sku.subtotal}
                    </span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">暂无汇总商品</p>
            )}
          </div>
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              2. 结构化订单与异常校验
              {flaggedCount > 0 && (
                <span className="ml-2 text-amber-600 dark:text-amber-400 font-bold tabular-nums">
                  {flaggedCount} 条待补全手机号
                </span>
              )}
            </span>
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              本团预计营收：¥{totalRevenue.toLocaleString('zh-CN')}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950/70 overflow-hidden flex-1">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-3 py-2 font-semibold">团员</th>
                    <th className="px-3 py-2 font-semibold">标准化商品</th>
                    <th className="px-3 py-2 font-semibold text-right">金额</th>
                    <th className="px-3 py-2 font-semibold text-right">校验状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                  {parsedOrders.map((row) => (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        row.status !== '已校验'
                          ? 'bg-amber-50/75 dark:bg-amber-500/10 hover:bg-amber-100/70 dark:hover:bg-amber-500/15'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-900/50'
                      }`}
                    >
                      <td className="px-3 py-2.5 font-medium whitespace-nowrap">
                        <div className="text-slate-900 dark:text-white">{row.user}</div>
                        <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                          {row.phone}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        {row.skus.map((s) => `${s.name}×${s.qty}`).join(' + ')}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-right text-blue-700 dark:text-cyan-300 tabular-nums">
                        ¥{row.amount}
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        {row.status === '已校验' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            已校验
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickFixPhone(row.id)}
                            aria-label={`一键补全 ${row.id} ${row.user} 手机号`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white transition-colors"
                          >
                            <Wrench className="w-3 h-3" />
                            一键补全
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
