import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Globe,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import type { SelectedNode } from '../types/panorama';
import {
  INITIAL_WEBHOOK_SCENARIO,
  PRINCIPLE_LABS,
  RAG_PRESET_QUERIES,
  SAMPLE_TENANT_ORDERS,
  TASK_ROUTING_CASES,
  calculateMoneyComparison,
  evaluateContextAndGate,
  simulateHttpRequest,
  simulateRagThreshold,
  simulateTenantQuery,
  simulateWebhookIdempotency,
  type LabId,
  type RagPresetQuery,
  type TenantPolicy,
  type WebhookEventItem,
} from '../utils/principleLabs';
import { CodeBlock } from './CodeBlock';

interface PrincipleLabsPanelProps {
  isDark: boolean;
  activeLabId: LabId;
  onSelectLab: (id: LabId) => void;
  onSelectNode: (node: SelectedNode) => void;
  allowedLabIds?: LabId[];
  heading?: string;
  subtitle?: string;
}

export function StatusLabel({
  tone,
  text,
}: {
  tone: 'ok' | 'warn' | 'error' | 'info';
  text: string;
}) {
  if (tone === 'ok') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{text}</span>
      </span>
    );
  }
  if (tone === 'warn') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>{text}</span>
      </span>
    );
  }
  if (tone === 'error') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{text}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-sky-300">
      <Sparkles className="w-3.5 h-3.5 shrink-0" />
      <span>{text}</span>
    </span>
  );
}

export function KnowledgeIdLinks({
  ids,
  onSelectNode,
}: {
  ids: string[];
  onSelectNode: (node: SelectedNode) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-blue-200/75">
      <span>关联知识点</span>
      {ids.map((id) => (
        <button
          key={id}
          type="button"
          title={id}
          onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
          className="text-xs font-medium text-blue-700 dark:text-sky-300 hover:underline max-w-[240px] truncate"
        >
          {REAL_KNOWLEDGE_BY_ID[id]?.title ?? id}
        </button>
      ))}
    </div>
  );
}

export function PrincipleLabsPanel({
  isDark,
  activeLabId,
  onSelectLab,
  onSelectNode,
  allowedLabIds,
  heading = '交互式原理实验室',
  subtitle = '通过调节真实参数与异常开关，直观观察系统因果变化与工程边界',
}: PrincipleLabsPanelProps) {
  const visibleLabs = useMemo(
    () =>
      allowedLabIds && allowedLabIds.length > 0
        ? PRINCIPLE_LABS.filter((l) => allowedLabIds.includes(l.id))
        : PRINCIPLE_LABS,
    [allowedLabIds]
  );

  const activeMeta = useMemo(
    () => visibleLabs.find((l) => l.id === activeLabId) ?? visibleLabs[0],
    [visibleLabs, activeLabId]
  );

  return (
    <section
      aria-label={heading}
      className="rounded-2xl bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm overflow-hidden"
    >
      {/* Clean segmented selector strip */}
      <div className="border-b border-slate-200/80 dark:border-blue-400/15 px-5 sm:px-6 pt-5 pb-3 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              {heading}
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
              {subtitle}
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-blue-200/70 tabular-nums">
            共 {visibleLabs.length} 套确定性模拟沙盒 · 无随机造数
          </span>
        </div>

        <div
          role="tablist"
          aria-label="切换原理演示实验"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {visibleLabs.map((lab, idx) => {
            const active = lab.id === activeMeta.id;
            return (
              <button
                key={lab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectLab(lab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-blue-200 hover:bg-slate-100 dark:hover:bg-blue-900/40'
                }`}
              >
                0{idx + 1}. {lab.shortTitle}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active lab title & linked real IDs */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-200/70 dark:border-blue-400/15 bg-slate-50/70 dark:bg-slate-950/35 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs text-slate-500 dark:text-blue-200/75 tabular-nums">
            映射领域 {activeMeta.domainIds.map((d) => `0${d}`).join(' / ')}
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            {activeMeta.title}
          </h4>
          <p className="text-xs text-slate-600 dark:text-blue-200/80 max-w-3xl leading-relaxed">
            {activeMeta.principleSummary}
          </p>
        </div>
        <KnowledgeIdLinks ids={activeMeta.knowledgeIds} onSelectNode={onSelectNode} />
      </div>

      {/* Active lab two-zone sandbox body */}
      <div className="p-5 sm:p-6">
        {activeMeta.id === 'http-flow' && <HttpFlowLab isDark={isDark} />}
        {activeMeta.id === 'idempotency' && <IdempotencyLab />}
        {activeMeta.id === 'tenant-isolation' && <TenantIsolationLab />}
        {activeMeta.id === 'money-boundary' && (
          <MoneyBoundaryLab onSelectNode={onSelectNode} />
        )}
        {activeMeta.id === 'context-gate' && <ContextGateLab isDark={isDark} />}
        {activeMeta.id === 'rag-cost' && <RagCostLab isDark={isDark} />}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab 1: HTTPS Request & Layered Flow                                        */
/* -------------------------------------------------------------------------- */

function HttpFlowLab({ isDark }: { isDark: boolean }) {
  const [tlsEnabled, setTlsEnabled] = useState(true);
  const [cacheHit, setCacheHit] = useState(false);
  const [authState, setAuthState] = useState<'valid' | 'expired' | 'missing'>('valid');
  const [dbLatencyMs, setDbLatencyMs] = useState(85);
  const [selectedHopIdx, setSelectedHopIdx] = useState(2);

  const result = useMemo(
    () => simulateHttpRequest({ tlsEnabled, cacheHit, authState, dbLatencyMs }),
    [tlsEnabled, cacheHit, authState, dbLatencyMs]
  );

  const selectedHop = result.hops[selectedHopIdx] ?? result.hops[0];
  const statusTone =
    result.httpStatus === 200 || result.httpStatus === 304
      ? tlsEnabled
        ? 'ok'
        : 'warn'
      : 'error';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage (~62%) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/75 dark:border-blue-400/15">
          <div className="flex items-center gap-3">
            <StatusLabel tone={statusTone} text={result.statusText} />
            <span className="text-xs text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-xs text-slate-700 dark:text-blue-100 tabular-nums">
              总耗时 {result.totalMs} ms
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-blue-200/70">
            点击任意节点查看该层处理详情
          </span>
        </div>

        {/* Pure SVG 6-node horizontal pipeline */}
        <div className="overflow-x-auto pb-1">
          <svg
            viewBox="0 0 760 150"
            className="w-full min-w-[600px] h-auto block select-none"
            role="img"
            aria-label="HTTPS 请求六节点分层流转图"
          >
            {result.hops.map((hop, idx) => {
              const x = 12 + idx * 124;
              const isSelected = idx === selectedHopIdx;
              const fill =
                hop.status === 'ok'
                  ? isDark
                    ? '#0f2f57'
                    : '#f0f9ff'
                  : hop.status === 'warn'
                  ? isDark
                    ? '#3b2c12'
                    : '#fffbeb'
                  : hop.status === 'error'
                  ? isDark
                    ? '#431a26'
                    : '#fff1f2'
                  : isDark
                  ? '#111d36'
                  : '#f8fafc';
              const stroke =
                hop.status === 'ok'
                  ? '#0284c7'
                  : hop.status === 'warn'
                  ? '#d97706'
                  : hop.status === 'error'
                  ? '#e11d48'
                  : isDark
                  ? '#334155'
                  : '#cbd5e1';

              return (
                <g key={hop.id}>
                  {idx < result.hops.length - 1 && (
                    <line
                      x1={x + 106}
                      y1={64}
                      x2={x + 124}
                      y2={64}
                      stroke={hop.status === 'error' || hop.status === 'skip' ? '#94a3b8' : '#0284c7'}
                      strokeWidth={hop.status === 'error' || hop.status === 'skip' ? 1.5 : 2}
                      strokeDasharray={hop.status === 'skip' || hop.status === 'error' ? '4 4' : undefined}
                    />
                  )}
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={`${hop.name}：${hop.latencyMs}ms`}
                    onClick={() => setSelectedHopIdx(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedHopIdx(idx);
                      }
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect
                      x={x}
                      y={22}
                      width={106}
                      height={84}
                      rx={10}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSelected ? 2.6 : 1.4}
                    />
                    <text
                      x={x + 53}
                      y={46}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill={isDark ? '#93c5fd' : '#475569'}
                    >
                      0{idx + 1}
                    </text>
                    <text
                      x={x + 53}
                      y={66}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={isDark ? '#f8fafc' : '#0f172a'}
                    >
                      {hop.name}
                    </text>
                    <text
                      x={x + 53}
                      y={88}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                      fill={
                        hop.status === 'error'
                          ? isDark
                            ? '#fda4af'
                            : '#be123c'
                          : hop.status === 'warn'
                          ? isDark
                            ? '#fcd34d'
                            : '#b45309'
                          : isDark
                          ? '#7dd3fc'
                          : '#0369a1'
                      }
                    >
                      {hop.status === 'skip' ? '跳过' : `${hop.latencyMs} ms`}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected hop callout & latency breakdown bar */}
        <div className="space-y-3 pt-1">
          <div className="flex items-start justify-between gap-3 py-3 border-y border-slate-200/75 dark:border-blue-400/15 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">
                {selectedHop.name} · {selectedHop.role}
              </div>
              <p className="text-slate-600 dark:text-blue-200/85 leading-relaxed">
                {selectedHop.detail}
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-700 dark:text-sky-200 tabular-nums shrink-0">
              {selectedHop.latencyMs} ms
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-blue-100">
              响应头与耗时占比
            </div>
            <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-900/70">
              {result.hops.map((h) => {
                if (h.latencyMs <= 0 || result.totalMs <= 0) return null;
                const pct = (h.latencyMs / result.totalMs) * 100;
                const barCls =
                  h.status === 'error'
                    ? 'bg-rose-500'
                    : h.status === 'warn'
                    ? 'bg-amber-500'
                    : 'bg-sky-500';
                return (
                  <div
                    key={`bar-${h.id}`}
                    title={`${h.name}: ${h.latencyMs}ms`}
                    className={`${barCls} h-full border-r border-white/60 dark:border-slate-950/60 transition-all`}
                    style={{ width: `${pct}%` }}
                  />
                );
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pt-1 text-xs">
              {result.headers.map((hd) => (
                <div
                  key={hd.key}
                  className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-blue-400/10"
                >
                  <span className="font-mono text-slate-500 dark:text-blue-200/70">
                    {hd.key}
                  </span>
                  <span className="font-mono text-slate-800 dark:text-slate-100 truncate">
                    {hd.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Control Deck (~38%) */}
      <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:dark:border-blue-400/15 lg:pl-6 space-y-5">
        <div className="space-y-4">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                启用 HTTPS / TLS 加密
              </div>
              <div className="text-xs text-slate-500 dark:text-blue-200/70">
                关闭后观察明文传输风险
              </div>
            </div>
            <input
              type="checkbox"
              checked={tlsEnabled}
              onChange={(e) => setTlsEnabled(e.target.checked)}
              className="w-4 h-4 accent-blue-600"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Redis 缓存命中
              </div>
              <div className="text-xs text-slate-500 dark:text-blue-200/70">
                命中后短路数据库慢查询
              </div>
            </div>
            <input
              type="checkbox"
              checked={cacheHit}
              onChange={(e) => setCacheHit(e.target.checked)}
              className="w-4 h-4 accent-blue-600"
            />
          </label>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              请求身份凭证状态
            </div>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="凭证状态">
              {(
                [
                  ['valid', '有效令牌'],
                  ['expired', '已过期'],
                  ['missing', '未携带'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={authState === id}
                  onClick={() => setAuthState(id)}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    authState === id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-blue-200 hover:bg-slate-200 dark:hover:bg-blue-900/40'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="http-db-latency" className="font-bold text-slate-900 dark:text-white">
                数据库查询耗时
              </label>
              <span className="font-mono font-semibold text-blue-700 dark:text-sky-300 tabular-nums">
                {dbLatencyMs} ms（超时线 1800 ms）
              </span>
            </div>
            <input
              id="http-db-latency"
              type="range"
              min={20}
              max={2400}
              step={20}
              value={dbLatencyMs}
              onChange={(e) => setDbLatencyMs(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>20 ms（走索引）</span>
              <span>800 ms（慢查）</span>
              <span>2400 ms（超时）</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            核心原理解读
          </div>
          <p className="text-xs text-slate-600 dark:text-blue-100/85 leading-relaxed">
            {result.conclusion}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab 2: Webhook Signature & Idempotency                                     */
/* -------------------------------------------------------------------------- */

function IdempotencyLab() {
  const [checkSignature, setCheckSignature] = useState(true);
  const [enforceIdempotency, setEnforceIdempotency] = useState(true);
  const [events, setEvents] = useState<WebhookEventItem[]>(INITIAL_WEBHOOK_SCENARIO);

  const result = useMemo(
    () => simulateWebhookIdempotency(events, { checkSignature, enforceIdempotency }),
    [events, checkSignature, enforceIdempotency]
  );

  const pushRetry = () => {
    setEvents((prev) => [
      ...prev,
      {
        seq: prev.length + 1,
        eventId: 'evt_pay_9001',
        amountCents: 9900,
        signatureValid: true,
        label: '模拟网关超时再次重发（同 event_id）',
      },
    ]);
  };

  const pushForged = () => {
    setEvents((prev) => [
      ...prev,
      {
        seq: prev.length + 1,
        eventId: `evt_fake_${prev.length + 700}`,
        amountCents: 50000,
        signatureValid: false,
        label: '模拟伪造签名回调（篡改金额）',
      },
    ]);
  };

  const formatYuan = (cents: number) => `¥${(cents / 100).toFixed(2)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        {/* Live balance comparison strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-slate-200/80 dark:border-blue-400/15">
          <div>
            <div className="text-xs text-slate-500 dark:text-blue-200/75">真实应收账本</div>
            <div className="text-xl font-bold font-mono text-slate-900 dark:text-white tabular-nums mt-0.5">
              {formatYuan(result.expectedCents)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-blue-200/75">当前实际入账</div>
            <div
              className={`text-xl font-bold font-mono tabular-nums mt-0.5 ${
                result.anomaly === 'NONE'
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-rose-700 dark:text-rose-300'
              }`}
            >
              {formatYuan(result.balanceCents)}
            </div>
          </div>
          <div className="flex flex-col justify-center">
            {result.anomaly === 'NONE' ? (
              <StatusLabel tone="ok" text="账实一致 · 无重复无伪造" />
            ) : result.anomaly === 'DOUBLE_CREDIT' ? (
              <StatusLabel tone="error" text="异常：同一订单重复入账" />
            ) : result.anomaly === 'FORGED_CREDIT' ? (
              <StatusLabel tone="error" text="异常：伪造回调污染账本" />
            ) : (
              <StatusLabel tone="error" text="严重资损：重复 + 伪造同时入账" />
            )}
          </div>
        </div>

        {/* Event processing ledger */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-blue-400/20 text-slate-500 dark:text-blue-200/75 text-left">
                <th className="py-2 pr-3 font-semibold">#</th>
                <th className="py-2 pr-3 font-semibold">event_id / 场景</th>
                <th className="py-2 pr-3 font-semibold">金额</th>
                <th className="py-2 pr-3 font-semibold">响应</th>
                <th className="py-2 font-semibold">处理结果与原因</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-blue-400/10">
              {result.results.map((row) => (
                <tr key={row.seq}>
                  <td className="py-2.5 pr-3 font-mono text-slate-400 tabular-nums">
                    {row.seq}
                  </td>
                  <td className="py-2.5 pr-3">
                    <div className="font-mono text-slate-900 dark:text-white font-semibold">
                      {row.eventId}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-blue-200/75">
                      {row.label}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-800 dark:text-blue-100">
                    {formatYuan(row.amountCents)}
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">
                    <span
                      className={
                        row.httpCode === 401
                          ? 'text-rose-700 dark:text-rose-300 font-semibold'
                          : 'text-slate-700 dark:text-sky-200'
                      }
                    >
                      {row.httpCode}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {row.action === 'CREDITED'
                        ? row.signatureValid && row.httpCode === 200 && result.anomaly !== 'NONE' && row.reason.includes('重复')
                          ? '重复入账（危险）'
                          : row.signatureValid
                          ? '已写入账本'
                          : '伪造入账（危险）'
                        : row.action === 'DUPLICATE_IGNORED'
                        ? '已安全忽略'
                        : '已验签拦截'}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-blue-200/75 mt-0.5">
                      {row.reason}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:dark:border-blue-400/15 lg:pl-6 space-y-5">
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            服务端防线开关
          </div>
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                HMAC 回调签名校验
              </div>
              <div className="text-xs text-slate-500 dark:text-blue-200/70">
                验证请求确实来自支付网关
              </div>
            </div>
            <input
              type="checkbox"
              checked={checkSignature}
              onChange={(e) => setCheckSignature(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-blue-600"
            />
          </label>
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                数据库 unique(event_id) 幂等
              </div>
              <div className="text-xs text-slate-500 dark:text-blue-200/70">
                重复推送返回 200 但不重复加钱
              </div>
            </div>
            <input
              type="checkbox"
              checked={enforceIdempotency}
              onChange={(e) => setEnforceIdempotency(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-blue-600"
            />
          </label>
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            追加模拟事件
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={pushRetry}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-900/70 text-slate-800 dark:text-blue-100 hover:bg-slate-200 dark:hover:bg-blue-900/40"
            >
              <Play className="w-3.5 h-3.5" />
              模拟网络重发 evt_pay_9001
            </button>
            <button
              type="button"
              onClick={pushForged}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-900/70 text-slate-800 dark:text-blue-100 hover:bg-slate-200 dark:hover:bg-blue-900/40"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              模拟伪造 ¥500.00 回调
            </button>
            <button
              type="button"
              onClick={() => setEvents(INITIAL_WEBHOOK_SCENARIO)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 dark:text-blue-200/75 hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重置事件队列
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab 3: Multi-Tenant Isolation                                              */
/* -------------------------------------------------------------------------- */

export function TenantIsolationLab() {
  const [sessionTenant, setSessionTenant] = useState<'A' | 'B' | null>('A');
  const [requestedTenantParam, setRequestedTenantParam] = useState<'A' | 'B'>('B');
  const [policy, setPolicy] = useState<TenantPolicy>('auth-only');

  const result = useMemo(
    () => simulateTenantQuery({ sessionTenant, requestedTenantParam, policy }),
    [sessionTenant, requestedTenantParam, policy]
  );

  const verdictTone =
    result.verdict === 'SAFE' || result.verdict === 'BLOCKED_401' || result.verdict === 'BLOCKED_403'
      ? 'ok'
      : 'error';

  const verdictLabel =
    result.verdict === 'SAFE'
      ? '隔离安全'
      : result.verdict === 'BLOCKED_401'
      ? '已拦截（401 未登录）'
      : result.verdict === 'BLOCKED_403'
      ? '已拦截（403 越权拒绝）'
      : result.verdict === 'UNAUTH_LEAK'
      ? '严重风险：未登录泄漏'
      : `严重越权：泄漏 ${result.leakedRows.length} 条他人订单`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-blue-400/15">
          <StatusLabel tone={verdictTone} text={verdictLabel} />
          <span className="font-mono text-xs text-slate-500 dark:text-blue-200/75">
            GET /api/orders?tenant_id={requestedTenantParam}
          </span>
        </div>

        <CodeBlock
          language="sql"
          code={result.sql}
          className="rounded-xl bg-slate-900 !px-4 !py-3 !text-xs"
        />

        {/* Full database view vs returned rows */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-blue-100">
            <Database className="w-3.5 h-3.5 text-blue-600 dark:text-sky-300" />
            <span>数据库 orders 表（6 条样本行，高亮本次被返回的行）</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-blue-400/20 text-slate-500 dark:text-blue-200/75 text-left">
                  <th className="py-2 pr-3 font-semibold">订单号</th>
                  <th className="py-2 pr-3 font-semibold">归属租户</th>
                  <th className="py-2 pr-3 font-semibold">客户</th>
                  <th className="py-2 pr-3 font-semibold">金额</th>
                  <th className="py-2 font-semibold">本次查询状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-blue-400/10">
                {SAMPLE_TENANT_ORDERS.map((row) => {
                  const returned = result.returnedRows.some((r) => r.id === row.id);
                  const leaked = result.leakedRows.some((r) => r.id === row.id);
                  return (
                    <tr
                      key={row.id}
                      className={
                        leaked
                          ? 'bg-rose-50/90 dark:bg-rose-500/15'
                          : returned
                          ? 'bg-emerald-50/70 dark:bg-emerald-500/10'
                          : ''
                      }
                    >
                      <td className="py-2 pr-3 font-mono font-semibold text-slate-900 dark:text-white">
                        {row.id}
                      </td>
                      <td className="py-2 pr-3 text-slate-700 dark:text-blue-100">
                        租户 {row.tenantId} · {row.tenantName}
                      </td>
                      <td className="py-2 pr-3 text-slate-600 dark:text-blue-200/80">
                        {row.customer}
                      </td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-slate-800 dark:text-blue-100">
                        ¥{row.amountYuan}
                      </td>
                      <td className="py-2 text-xs font-semibold">
                        {leaked ? (
                          <span className="text-rose-700 dark:text-rose-300">越权泄漏</span>
                        ) : returned ? (
                          <span className="text-emerald-700 dark:text-emerald-300">合法返回</span>
                        ) : (
                          <span className="text-slate-400 dark:text-blue-200/50">已隔离</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:dark:border-blue-400/15 lg:pl-6 space-y-5">
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            1. 服务端已验签的登录身份
          </div>
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="登录身份">
            {(
              [
                ['A', '租户 A'],
                ['B', '租户 B'],
                [null, '未登录'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={String(id)}
                type="button"
                aria-pressed={sessionTenant === id}
                onClick={() => setSessionTenant(id)}
                className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  sessionTenant === id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-blue-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            2. 客户端请求参数（模拟抓包篡改）
          </div>
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="请求参数">
            {(['A', 'B'] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={requestedTenantParam === t}
                onClick={() => setRequestedTenantParam(t)}
                className={`py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                  requestedTenantParam === t
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-blue-200'
                }`}
              >
                ?tenant_id={t}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            3. 后端隔离策略
          </div>
          <div className="flex flex-col gap-1.5" role="group" aria-label="隔离策略">
            {(
              [
                ['frontend-only', '错误：仅前端隐藏按钮'],
                ['auth-only', '常见漏洞：只验登录不验归属'],
                ['server-rls', '正确：服务端会话推导 + RLS'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={policy === id}
                onClick={() => setPolicy(id)}
                className={`text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  policy === id
                    ? id === 'server-rls'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-blue-100'
                }`}
              >
                {id === 'server-rls' ? (
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-1.5">
          <div className="text-xs font-bold text-slate-900 dark:text-white">因果分析</div>
          <p className="text-xs text-slate-600 dark:text-blue-100/85 leading-relaxed">
            {result.explanation}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab 4: Float vs Integer Cents & AI vs Code Boundary                        */
/* -------------------------------------------------------------------------- */

function MoneyBoundaryLab({ onSelectNode }: { onSelectNode: (node: SelectedNode) => void }) {
  const [unitPriceYuan, setUnitPriceYuan] = useState(0.1);
  const [qty, setQty] = useState(3);
  const [discountPct, setDiscountPct] = useState(0);
  const [batchOrders, setBatchOrders] = useState(1000);
  const [activeCaseId, setActiveCaseId] = useState(TASK_ROUTING_CASES[0].id);

  const money = useMemo(
    () => calculateMoneyComparison({ unitPriceYuan, qty, discountPct, batchOrders }),
    [unitPriceYuan, qty, discountPct, batchOrders]
  );
  const activeCase =
    TASK_ROUTING_CASES.find((c) => c.id === activeCaseId) ?? TASK_ROUTING_CASES[0];

  return (
    <div className="space-y-6">
      {/* Top half: Real IEEE-754 float vs integer cents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-blue-400/15">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              实时算账对比（浏览器真实 JS 运算）
            </span>
            {money.hasPrecisionArtifact ? (
              <StatusLabel tone="warn" text="检测到 IEEE-754 浮点精度漂移" />
            ) : (
              <StatusLabel tone="ok" text="当前参数未显现尾数，可试 0.1×3 或 19.9×3" />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/55 border border-slate-200/80 dark:border-blue-400/20 space-y-2">
              <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                浮点数直接计算（元）
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white break-all tabular-nums">
                单笔：{money.floatSingleStr}
              </div>
              <div className="font-mono text-xs text-slate-600 dark:text-blue-200/80 break-all tabular-nums">
                {batchOrders} 笔累计：{money.floatBatchStr}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-400/25 space-y-2">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                整数「分」确定性计算
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                单笔：{money.centsSingle} 分（¥{(money.centsSingle / 100).toFixed(2)}）
              </div>
              <div className="font-mono text-xs text-slate-700 dark:text-emerald-100/85 tabular-nums">
                {batchOrders} 笔累计：{money.centsBatch} 分（¥{(money.centsBatch / 100).toFixed(2)}）
              </div>
            </div>
          </div>

          {/* Preset triggers */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-blue-200/70">典型精度陷阱：</span>
            {(
              [
                ['0.1 × 3', 0.1, 3, 0],
                ['19.9 × 3', 19.9, 3, 0],
                ['29.99 × 7（9 折）', 29.99, 7, 10],
              ] as const
            ).map(([label, p, q, d]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setUnitPriceYuan(p);
                  setQty(q);
                  setDiscountPct(d);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-blue-100 hover:bg-blue-100 dark:hover:bg-blue-900/40 font-mono text-[11px]"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:dark:border-blue-400/15 lg:pl-6 space-y-3.5 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between">
              <label htmlFor="money-price" className="font-semibold text-slate-800 dark:text-white">
                单价（元）
              </label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-sky-300">
                ¥{unitPriceYuan}
              </span>
            </div>
            <input
              id="money-price"
              type="number"
              min={0.01}
              step={0.01}
              value={unitPriceYuan}
              onChange={(e) => setUnitPriceYuan(Math.max(0.01, Number(e.target.value) || 0.01))}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-white dark:bg-slate-950/60 font-mono text-slate-900 dark:text-white"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <label htmlFor="money-qty" className="font-semibold text-slate-800 dark:text-white">
                购买数量
              </label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-sky-300">
                {qty} 件
              </span>
            </div>
            <input
              id="money-qty"
              type="range"
              min={1}
              max={20}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <label htmlFor="money-discount" className="font-semibold text-slate-800 dark:text-white">
                折扣减免
              </label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-sky-300">
                -{discountPct}%
              </span>
            </div>
            <input
              id="money-discount"
              type="range"
              min={0}
              max={50}
              step={5}
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <label htmlFor="money-batch" className="font-semibold text-slate-800 dark:text-white">
                批量订单数
              </label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-sky-300">
                {batchOrders} 笔
              </span>
            </div>
            <input
              id="money-batch"
              type="range"
              min={10}
              max={10000}
              step={10}
              value={batchOrders}
              onChange={(e) => setBatchOrders(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Bottom half: AI vs Deterministic Code Routing */}
      <div className="pt-5 border-t border-slate-200/80 dark:border-blue-400/15 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            任务路由演示：哪些交给 AI 理解，哪些必须交给确定性代码？
          </div>
          <span className="text-xs text-slate-500 dark:text-blue-200/70">
            点击业务任务查看合理归属与常见反模式
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-5 divide-y divide-slate-200/75 dark:divide-blue-400/15 border-y border-slate-200/75 dark:border-blue-400/15">
            {TASK_ROUTING_CASES.map((c) => {
              const active = c.id === activeCase.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCaseId(c.id)}
                  className={`w-full text-left py-2.5 px-3 transition-colors flex items-center justify-between gap-2 text-xs ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-900 dark:text-white font-semibold'
                      : 'text-slate-700 dark:text-blue-100 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                  }`}
                >
                  <span className="truncate">{c.title}</span>
                  <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-blue-600 dark:text-sky-300' : 'opacity-35'}`} />
                </button>
              );
            })}
          </div>

          <div className="md:col-span-7 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {activeCase.route === 'llm' ? (
                <Globe className="w-4 h-4 text-violet-600 dark:text-violet-300 shrink-0" />
              ) : activeCase.route === 'code' ? (
                <Cpu className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0" />
              ) : (
                <Sparkles className="w-4 h-4 text-blue-600 dark:text-sky-300 shrink-0" />
              )}
              <span className="font-bold text-slate-900 dark:text-white">
                归属：{activeCase.routeLabel}
              </span>
            </div>
            <p className="font-mono text-[11px] text-slate-600 dark:text-blue-200/80 bg-slate-50 dark:bg-slate-900/60 px-3 py-2 rounded-lg">
              输入示例：{activeCase.inputExample}
            </p>
            <p className="text-slate-700 dark:text-blue-100 leading-relaxed">
              <strong className="text-slate-900 dark:text-white">为什么这样分工：</strong>
              {activeCase.why}
            </p>
            <p className="text-rose-700 dark:text-rose-300 leading-relaxed">
              <strong>典型反模式：</strong>
              {activeCase.antiPattern}
            </p>
            <KnowledgeIdLinks ids={activeCase.knowledgeIds} onSelectNode={onSelectNode} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab 5: Context 4-Piece & Step 7 Verification Gate                          */
/* -------------------------------------------------------------------------- */

function ContextGateLab({ isDark }: { isDark: boolean }) {
  const [context, setContext] = useState({
    spec: true,
    agentsMd: true,
    schema: true,
    verifyCmd: false,
  });
  const [gates, setGates] = useState({
    typecheck: true,
    unitTests: true,
    authCheck: false,
    dualDevice: true,
  });

  const result = useMemo(
    () => evaluateContextAndGate({ context, gates }),
    [context, gates]
  );

  const flowColor =
    result.routeTarget === 'RELEASE_READY'
      ? '#059669'
      : result.routeTarget === 'BACK_TO_STEP_3_SPEC'
      ? '#d97706'
      : '#e11d48';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        {/* Visual SVG Decision Gate Flow */}
        <div className="overflow-x-auto pb-1">
          <svg
            viewBox="0 0 640 200"
            className="w-full min-w-[520px] h-auto block select-none"
            role="img"
            aria-label="第 7 步独立验证决策门流向图"
          >
            {/* Nodes */}
            <rect x="20" y="34" width="130" height="58" rx="10" fill={isDark ? '#122a5c' : '#f1f5f9'} stroke={result.routeTarget === 'BACK_TO_STEP_3_SPEC' ? '#d97706' : isDark ? '#60a5fa' : '#94a3b8'} strokeWidth={result.routeTarget === 'BACK_TO_STEP_3_SPEC' ? 2.5 : 1.4} />
            <text x="85" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill={isDark ? '#f8fafc' : '#0f172a'}>第 03 步</text>
            <text x="85" y="76" textAnchor="middle" fontSize="11" fill={isDark ? '#bfdbfe' : '#475569'}>规格与数据契约</text>

            <rect x="190" y="34" width="130" height="58" rx="10" fill={isDark ? '#122a5c' : '#f1f5f9'} stroke={result.routeTarget === 'BACK_TO_STEP_6_CODE' ? '#e11d48' : isDark ? '#60a5fa' : '#94a3b8'} strokeWidth={result.routeTarget === 'BACK_TO_STEP_6_CODE' ? 2.5 : 1.4} />
            <text x="255" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill={isDark ? '#f8fafc' : '#0f172a'}>第 06 步</text>
            <text x="255" y="76" textAnchor="middle" fontSize="11" fill={isDark ? '#bfdbfe' : '#475569'}>AI 辅助实现</text>

            <polygon points="415,18 485,63 415,108 345,63" fill={result.gatePassed ? (isDark ? '#064e3b' : '#ecfdf5') : (isDark ? '#451a03' : '#fffbeb')} stroke={flowColor} strokeWidth="2.4" />
            <text x="415" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill={isDark ? '#f8fafc' : '#0f172a'}>第 07 步</text>
            <text x="415" y="75" textAnchor="middle" fontSize="10" fill={isDark ? '#fde68a' : '#92400e'}>{result.gateReadyCount}/4 验证</text>

            <rect x="515" y="34" width="105" height="58" rx="10" fill={result.gatePassed ? (isDark ? '#064e3b' : '#ecfdf5') : (isDark ? '#111d36' : '#f8fafc')} stroke={result.gatePassed ? '#059669' : isDark ? '#334155' : '#cbd5e1'} strokeWidth={result.gatePassed ? 2.4 : 1.2} />
            <text x="567" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill={isDark ? '#f8fafc' : '#0f172a'}>第 08 步</text>
            <text x="567" y="76" textAnchor="middle" fontSize="11" fill={result.gatePassed ? (isDark ? '#6ee7b7' : '#047857') : (isDark ? '#94a3b8' : '#64748b')}>构建发布</text>

            {/* Forward arrows */}
            <line x1="150" y1="63" x2="188" y2="63" stroke="#64748b" strokeWidth="1.8" />
            <line x1="320" y1="63" x2="344" y2="63" stroke="#64748b" strokeWidth="1.8" />
            <line x1="486" y1="63" x2="513" y2="63" stroke={result.gatePassed ? '#059669' : '#94a3b8'} strokeWidth={result.gatePassed ? 2.5 : 1.4} strokeDasharray={result.gatePassed ? undefined : '4 4'} />

            {/* Return loop to Step 6 */}
            <path d="M 415 108 L 415 138 L 255 138 L 255 94" fill="none" stroke={result.routeTarget === 'BACK_TO_STEP_6_CODE' ? '#e11d48' : isDark ? '#334155' : '#cbd5e1'} strokeWidth={result.routeTarget === 'BACK_TO_STEP_6_CODE' ? 2.5 : 1.2} strokeDasharray={result.routeTarget === 'BACK_TO_STEP_6_CODE' ? undefined : '4 4'} />
            <text x="335" y="132" textAnchor="middle" fontSize="10" fontWeight="600" fill={result.routeTarget === 'BACK_TO_STEP_6_CODE' ? (isDark ? '#fda4af' : '#be123c') : (isDark ? '#64748b' : '#94a3b8')}>规格清晰 → 退回修代码</text>

            {/* Return loop to Step 3 */}
            <path d="M 415 108 L 415 174 L 85 174 L 85 94" fill="none" stroke={result.routeTarget === 'BACK_TO_STEP_3_SPEC' ? '#d97706' : isDark ? '#334155' : '#cbd5e1'} strokeWidth={result.routeTarget === 'BACK_TO_STEP_3_SPEC' ? 2.5 : 1.2} strokeDasharray={result.routeTarget === 'BACK_TO_STEP_3_SPEC' ? undefined : '4 4'} />
            <text x="250" y="168" textAnchor="middle" fontSize="10" fontWeight="600" fill={result.routeTarget === 'BACK_TO_STEP_3_SPEC' ? (isDark ? '#fcd34d' : '#b45309') : (isDark ? '#64748b' : '#94a3b8')}>规格缺失 → 退回补 Spec</text>
          </svg>
        </div>

        <div className="pt-3 border-t border-slate-200/80 dark:border-blue-400/15 space-y-2">
          <StatusLabel
            tone={result.gatePassed ? 'ok' : result.routeTarget === 'BACK_TO_STEP_3_SPEC' ? 'warn' : 'error'}
            text={result.routeLabel}
          />
          <p className="text-xs text-slate-600 dark:text-blue-100/85 leading-relaxed">
            {result.routeReason}
          </p>
          {result.activeRisks.length > 0 && (
            <ul className="space-y-1 pt-1 text-xs text-amber-800 dark:text-amber-200 list-disc list-inside">
              {result.activeRisks.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:dark:border-blue-400/15 lg:pl-6 space-y-5 text-xs">
        <div className="space-y-2.5">
          <div className="font-bold text-slate-900 dark:text-white tabular-nums">
            上游上下文四件套（已就绪 {result.contextReadyCount}/4）
          </div>
          {(
            [
              ['spec', '目标与非目标 Spec'],
              ['agentsMd', '目录规范 AGENTS.md'],
              ['schema', '数据结构与 API 契约'],
              ['verifyCmd', '可执行验收命令'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-slate-700 dark:text-blue-100">{label}</span>
              <input
                type="checkbox"
                checked={context[key]}
                onChange={(e) => setContext((p) => ({ ...p, [key]: e.target.checked }))}
                className="w-4 h-4 accent-blue-600"
              />
            </label>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-2.5">
          <div className="font-bold text-slate-900 dark:text-white tabular-nums">
            第 07 步独立验证门（通过 {result.gateReadyCount}/4）
          </div>
          {(
            [
              ['typecheck', '静态类型与构建检查'],
              ['unitTests', '核心逻辑单元测试'],
              ['authCheck', '越权与边界安全检查'],
              ['dualDevice', '桌面 + 移动端实机核对'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-slate-700 dark:text-blue-100">{label}</span>
              <input
                type="checkbox"
                checked={gates[key]}
                onChange={(e) => setGates((p) => ({ ...p, [key]: e.target.checked }))}
                className="w-4 h-4 accent-emerald-600"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab 6: RAG Threshold, Abstention & Token Cost                              */
/* -------------------------------------------------------------------------- */

export function RagCostLab({ isDark }: { isDark: boolean }) {
  const [queryId, setQueryId] = useState<RagPresetQuery['id']>('refund-exact');
  const [threshold, setThreshold] = useState(0.62);
  const [topK, setTopK] = useState(3);
  const [monthlyCalls, setMonthlyCalls] = useState(10000);

  const result = useMemo(
    () => simulateRagThreshold({ queryId, threshold, topK, monthlyCalls }),
    [queryId, threshold, topK, monthlyCalls]
  );

  const outcomeTone =
    result.outcome === 'GROUNDED' || result.outcome === 'ABSTAIN_SAFE'
      ? 'ok'
      : result.outcome === 'MISSED_RECALL'
      ? 'warn'
      : 'error';

  const thresholdX = Math.round(80 + threshold * 440);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-blue-400/15">
          <StatusLabel tone={outcomeTone} text={result.outcomeLabel} />
          <span className="font-mono text-xs text-slate-600 dark:text-blue-200 tabular-nums">
            命中 {result.citedChunks.length} 片 · 单次 {result.inputTokens} tokens
          </span>
        </div>

        <p className="text-xs font-medium text-slate-700 dark:text-blue-100">
          测试提问：{result.query.question}
        </p>

        {/* Pure SVG Coordinate Bar Chart with live threshold line */}
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 560 220"
            className="w-full min-w-[480px] h-auto block select-none"
            role="img"
            aria-label="RAG 候选切片相似度与拒答阈值对比图"
          >
            {/* Axis grid */}
            {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
              const x = 80 + tick * 440;
              return (
                <g key={tick}>
                  <line x1={x} y1={24} x2={x} y2={184} stroke={isDark ? 'rgba(148,163,184,0.18)' : 'rgba(15,23,42,0.08)'} />
                  <text x={x} y={202} textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill={isDark ? '#94a3b8' : '#64748b'}>
                    {tick.toFixed(2)}
                  </text>
                </g>
              );
            })}

            {/* Bars */}
            {result.annotatedChunks.map((chunk, idx) => {
              const y = 32 + idx * 30;
              const width = Math.max(4, chunk.score * 440);
              const barColor =
                chunk.status === 'cited'
                  ? chunk.isTrueSupport
                    ? '#059669'
                    : '#d97706'
                  : isDark
                  ? '#334155'
                  : '#cbd5e1';

              return (
                <g key={chunk.id}>
                  <text x={70} y={y + 15} textAnchor="end" fontSize="11" fontWeight="600" fill={isDark ? '#e2e8f0' : '#0f172a'}>
                    {chunk.id}
                  </text>
                  <rect x={80} y={y} width={width} height={20} rx={4} fill={barColor} opacity={chunk.inTopK ? 0.92 : 0.45} />
                  <text x={80 + width + 6} y={y + 14} fontSize="10" fontFamily="JetBrains Mono, monospace" fill={isDark ? '#e2e8f0' : '#334155'}>
                    {chunk.score.toFixed(2)} {chunk.status === 'cited' ? '引用' : chunk.status === 'dropped_topk' ? '超出TopK' : '过滤'}
                  </text>
                </g>
              );
            })}

            {/* Threshold vertical line */}
            <line
              x1={thresholdX}
              y1={16}
              x2={thresholdX}
              y2={188}
              stroke="#e11d48"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <text x={thresholdX} y={12} textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#e11d48">
              阈值 {threshold.toFixed(2)}
            </text>
          </svg>
        </div>

        <p className="text-xs text-slate-600 dark:text-blue-200/85 leading-relaxed pt-1">
          {result.outcomeDetail}
        </p>

        {/* Chunk details list */}
        <div className="divide-y divide-slate-100 dark:divide-blue-400/10 border-t border-slate-200/75 dark:border-blue-400/15 text-xs">
          {result.annotatedChunks.map((c) => (
            <div key={c.id} className="py-2 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="font-mono font-bold text-slate-900 dark:text-white mr-1.5">
                  {c.id}
                </span>
                <span className="text-slate-500 dark:text-blue-200/70 mr-1.5">
                  {c.source}
                </span>
                <span className="text-slate-700 dark:text-blue-100">{c.excerpt}</span>
              </div>
              <span className="font-mono text-[11px] shrink-0 tabular-nums text-slate-500 dark:text-blue-200/75">
                {c.score.toFixed(2)} · {c.tokens}t
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:dark:border-blue-400/15 lg:pl-6 space-y-5 text-xs">
        <div className="space-y-2">
          <div className="font-bold text-slate-900 dark:text-white">选择提问场景</div>
          <div className="flex flex-col gap-1.5" role="group" aria-label="RAG 场景">
            {RAG_PRESET_QUERIES.map((q) => (
              <button
                key={q.id}
                type="button"
                aria-pressed={queryId === q.id}
                onClick={() => setQueryId(q.id)}
                className={`text-left px-3 py-2 rounded-lg font-semibold transition-colors ${
                  queryId === q.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-blue-100 hover:bg-slate-200 dark:hover:bg-blue-900/40'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between">
            <label htmlFor="rag-threshold" className="font-bold text-slate-900 dark:text-white">
              相似度拒答阈值
            </label>
            <span className="font-mono font-semibold text-rose-600 dark:text-rose-300 tabular-nums">
              {threshold.toFixed(2)}
            </span>
          </div>
          <input
            id="rag-threshold"
            type="range"
            min={0.2}
            max={0.95}
            step={0.01}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full accent-rose-600"
          />
          <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
            <span>0.20（易幻觉）</span>
            <span>0.60（平衡）</span>
            <span>0.95（严苛）</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between">
            <label htmlFor="rag-topk" className="font-bold text-slate-900 dark:text-white">
              最大召回切片数（Top-K）
            </label>
            <span className="font-mono font-semibold text-blue-700 dark:text-sky-300 tabular-nums">
              {topK} 片
            </span>
          </div>
          <input
            id="rag-topk"
            type="range"
            min={1}
            max={5}
            step={1}
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between">
            <label htmlFor="rag-calls" className="font-bold text-slate-900 dark:text-white">
              月度问答调用量
            </label>
            <span className="font-mono font-semibold text-blue-700 dark:text-sky-300 tabular-nums">
              {monthlyCalls.toLocaleString()} 次/月
            </span>
          </div>
          <input
            id="rag-calls"
            type="range"
            min={1000}
            max={100000}
            step={1000}
            value={monthlyCalls}
            onChange={(e) => setMonthlyCalls(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-1.5 tabular-nums">
          <div className="font-bold text-slate-900 dark:text-white">
            输入成本估算（按 $0.0025 / 1K input tokens 示范）
          </div>
          <div className="flex justify-between text-slate-600 dark:text-blue-200/80">
            <span>单次输入 Token</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {result.inputTokens} tokens
            </span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-blue-200/80">
            <span>月度输入总量</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {(result.monthlyInputTokens / 1000000).toFixed(2)} M
            </span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-blue-200/80">
            <span>月度输入费用</span>
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
              ${result.monthlyCostUsd.toFixed(2)} / 月
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
