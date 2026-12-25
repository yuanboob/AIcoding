import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Globe, Sliders } from 'lucide-react';
import { PAY_WEBHOOK_CHECKS } from '../../data/masterSpecData';
import { BUSINESS_PILLARS } from '../../data/panoramaData';
import { REAL_KNOWLEDGE_BY_ID, REPO_BIZ_SYSTEMS } from '../../data/realKnowledgeIndex';
import type { SelectedNode } from '../../types/panorama';
import type { BusinessWorkbenchData } from '../../utils/learningSystem';
import { calculateRevenueProjection, formatCurrency } from '../../utils/metrics';
import { BusinessDiagnosisPanel } from '../BusinessDiagnosisPanel';
import { BusinessWorkbench } from '../BusinessWorkbench';

export type BusinessTab = 'sim' | 'systems' | 'workbench';

interface BusinessViewProps {
  isDark: boolean;
  onSelectNode: (node: SelectedNode) => void;
  businessWorkbench: BusinessWorkbenchData;
  onBusinessWorkbenchChange: (next: BusinessWorkbenchData) => void;
  onNotify: (msg: string) => void;
  navTarget?: { tab: BusinessTab; nonce: number };
}

export function BusinessView({
  isDark,
  onSelectNode,
  businessWorkbench,
  onBusinessWorkbenchChange,
  onNotify,
  navTarget,
}: BusinessViewProps) {
  const [activeTab, setActiveTab] = useState<BusinessTab>(navTarget?.tab ?? 'sim');

  useEffect(() => {
    if (navTarget?.tab) {
      setActiveTab(navTarget.tab);
    }
  }, [navTarget?.nonce, navTarget?.tab]);
  const [simUsers, setSimUsers] = useState<number>(2500);
  const [simConversion, setSimConversion] = useState<number>(6);
  const [simArpu, setSimArpu] = useState<number>(49);
  const [simGrowthRate, setSimGrowthRate] = useState<number>(12);
  const [simCostPerUser, setSimCostPerUser] = useState<number>(8);
  const [simFixedCost, setSimFixedCost] = useState<number>(380);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

  const metrics = useMemo(
    () =>
      calculateRevenueProjection({
        mau: simUsers,
        conversionPct: simConversion,
        arpu: simArpu,
        monthlyGrowthPct: simGrowthRate,
        costPerUser: simCostPerUser,
        fixedCost: simFixedCost,
      }),
    [simUsers, simConversion, simArpu, simGrowthRate, simCostPerUser, simFixedCost]
  );

  const activePoint =
    hoveredMonthIdx !== null ? metrics.projection[hoveredMonthIdx] : null;

  return (
    <div className="space-y-4">
      <header className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            商业运营与变现闭环
          </h2>
          <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
            假设推演工具与出海经营体系（所有演示数值均为假设，非真实经营数据）
          </p>
        </div>
        <div
          role="tablist"
          aria-label="商业运营视图切换"
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/75 w-full sm:w-fit"
        >
          {(
            [
              ['sim', '收益推演'],
              ['systems', '十系统与诊断'],
              ['workbench', '经营工作台'],
            ] as const
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`px-3 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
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
      </header>

      {activeTab === 'sim' && (
        <>
      {/* 4 Business pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {BUSINESS_PILLARS.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectNode({ kind: 'business', payload: p })}
              className={`text-left rounded-2xl p-5 border transition-transform hover:-translate-y-0.5 ${
                isDark ? p.darkStyle : p.lightStyle
              }`}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-white/85 dark:bg-white/10">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold">
                {p.title} · {p.subtitle}
              </h3>
              <p className="text-xs opacity-85 mt-1.5 leading-relaxed">{p.metric}</p>
            </button>
          );
        })}
      </div>

      {/* 12-month compounding MRR simulator */}
      <div className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-blue-600 dark:text-sky-400 shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                商业化 MRR / 净利与 12 个月复利推演
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/80">
                假设推演工具（所有人数、价格、转化数字均为假设，非真实经营数据）
              </p>
            </div>
          </div>
          <span
            title="计算口径：(首月 MRR − 单客变动成本×付费人数 − 固定基础成本) ÷ MRR；未含支付渠道费与月流失率"
            className={`text-xs font-bold tabular-nums ${
              metrics.grossMargin >= 70
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            预估净利率：{metrics.grossMargin}%
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="sim-mau" className="text-slate-800 dark:text-slate-100">
                  月活跃免费用户 (MAU)
                </label>
                <span className="font-mono font-bold text-blue-600 dark:text-sky-300 tabular-nums">
                  {simUsers.toLocaleString('zh-CN')} 人
                </span>
              </div>
              <input
                id="sim-mau"
                type="range"
                min={500}
                max={20000}
                step={500}
                value={simUsers}
                onChange={(e) => setSimUsers(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="sim-conv" className="text-slate-800 dark:text-slate-100">
                  付费订阅转化率
                </label>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {simConversion}%
                </span>
              </div>
              <input
                id="sim-conv"
                type="range"
                min={1}
                max={20}
                step={1}
                value={simConversion}
                onChange={(e) => setSimConversion(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="sim-arpu" className="text-slate-800 dark:text-slate-100">
                  客单月费 (ARPU)
                </label>
                <span className="font-mono font-bold text-violet-700 dark:text-violet-300 tabular-nums">
                  ¥{simArpu} / 月
                </span>
              </div>
              <input
                id="sim-arpu"
                type="range"
                min={19}
                max={299}
                step={10}
                value={simArpu}
                onChange={(e) => setSimArpu(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <label htmlFor="sim-growth" className="text-slate-800 dark:text-slate-100">
                    月复利增速
                  </label>
                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-300 tabular-nums">
                    +{simGrowthRate}%
                  </span>
                </div>
                <input
                  id="sim-growth"
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={simGrowthRate}
                  onChange={(e) => setSimGrowthRate(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <label htmlFor="sim-cost" className="text-slate-800 dark:text-slate-100">
                    单客 AI/云成本
                  </label>
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                    ¥{simCostPerUser}
                  </span>
                </div>
                <input
                  id="sim-cost"
                  type="range"
                  min={1}
                  max={40}
                  step={1}
                  value={simCostPerUser}
                  onChange={(e) => setSimCostPerUser(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="sim-fixed" className="text-slate-800 dark:text-slate-100">
                  固定基础成本（服务器 / 域名 / 监控）
                </label>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  ¥{simFixedCost} / 月
                </span>
              </div>
              <input
                id="sim-fixed"
                type="range"
                min={0}
                max={3000}
                step={20}
                value={simFixedCost}
                onChange={(e) => setSimFixedCost(Number(e.target.value))}
                className="w-full accent-slate-600"
              />
              <p className="text-[11px] text-slate-500 dark:text-blue-200/70 mt-1.5 leading-relaxed">
                首月净利 = MRR − 单客成本×付费人数 − 固定成本（当前合计成本 {formatCurrency(metrics.monthlyCost)}）；演示未扣除支付通道费（约 3.9%–5.5%）与月流失率（Churn）。
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-slate-200 dark:border-blue-400/20 pb-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-blue-200/75">付费会员数</div>
                <div className="text-2xl font-bold font-mono mt-0.5 text-slate-900 dark:text-white tabular-nums">
                  {metrics.paidUsers}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-blue-200/75">首月 MRR</div>
                <div className="text-2xl font-bold font-mono mt-0.5 text-blue-700 dark:text-sky-300 tabular-nums">
                  {formatCurrency(metrics.mrr)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-blue-200/75">首月净利润</div>
                <div
                  className={`text-2xl font-bold font-mono mt-0.5 tabular-nums ${
                    metrics.monthlyNetProfit >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formatCurrency(metrics.monthlyNetProfit)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-blue-200/75">12 个月累计营收</div>
                <div className="text-2xl font-bold font-mono mt-0.5 text-amber-700 dark:text-amber-300 tabular-nums">
                  {formatCurrency(metrics.yearTotalRev)}
                </div>
              </div>
            </div>

            <div className="rounded-xl p-4 border border-slate-200 dark:border-blue-400/20 bg-slate-50/80 dark:bg-slate-950/60">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
                <span className="font-bold text-slate-800 dark:text-white">
                  {activePoint
                    ? `${activePoint.month} 预估：营收 ${formatCurrency(activePoint.rev)} · 净利 ${formatCurrency(activePoint.profit)} · 成本 ${formatCurrency(activePoint.cost)}`
                    : '未来 12 个月营收与净利预测（悬停查看单月明细）'}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-blue-200/80">
                    <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
                    月营收
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-blue-200/80">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                    月净利
                  </span>
                </div>
              </div>

              <div className="flex items-end gap-2">
                <div className="hidden sm:flex flex-col justify-between h-32 text-[10px] font-mono text-slate-400 dark:text-slate-500 tabular-nums pr-1 pb-5 shrink-0">
                  <span>{formatCurrency(metrics.maxRev)}</span>
                  <span>{formatCurrency(metrics.maxRev / 2)}</span>
                  <span>¥0</span>
                </div>

                <div
                  className="flex-1 grid grid-cols-12 gap-1.5 items-end h-36"
                  onMouseLeave={() => setHoveredMonthIdx(null)}
                >
                  {metrics.projection.map((item, idx) => {
                    const revH = Math.max(6, Math.round((item.rev / metrics.maxRev) * 100));
                    const profH = Math.max(4, Math.round((item.profit / metrics.maxRev) * 100));
                    const isActive = hoveredMonthIdx === idx;
                    return (
                      <div
                        key={item.month}
                        onMouseEnter={() => setHoveredMonthIdx(idx)}
                        className="flex flex-col items-center h-full justify-end cursor-pointer"
                      >
                        <div className="w-full flex items-end justify-center gap-0.5 h-28">
                          <div
                            style={{ height: `${revH}%` }}
                            className={`w-1/2 rounded-t-sm transition-opacity ${
                              isActive
                                ? 'bg-blue-700 dark:bg-sky-300'
                                : 'bg-blue-600/85 dark:bg-blue-500/85'
                            }`}
                          />
                          <div
                            style={{ height: `${profH}%` }}
                            className={`w-1/2 rounded-t-sm transition-opacity ${
                              isActive
                                ? 'bg-emerald-600 dark:bg-emerald-300'
                                : 'bg-emerald-500/85 dark:bg-emerald-400/80'
                            }`}
                          />
                        </div>
                        <span
                          className={`text-[10px] mt-1.5 tabular-nums ${
                            isActive
                              ? 'font-bold text-slate-900 dark:text-white'
                              : 'text-slate-500 dark:text-blue-200/70'
                          }`}
                        >
                          {item.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      {activeTab === 'systems' && (
        <>
      {/* 10 Overseas Business Systems */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              出海经营十系统（一人公司完整经营闭环）
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/75">
              覆盖市场研究、产品研发、品牌、获客、销售、支付、客服、自动化与财务合规
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {REPO_BIZ_SYSTEMS.map((sys) => (
            <div
              key={sys.id}
              className="rounded-xl p-3.5 border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white shrink-0">
                    {String(sys.no).padStart(2, '0')}
                  </span>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{sys.name}</h4>
                </div>
                <p className="text-[11px] font-semibold text-blue-700 dark:text-sky-300 mb-1">
                  {sys.question}
                </p>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/80">
                  {sys.goal}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15 space-y-1.5">
                <div className="text-[10px] text-slate-500 dark:text-blue-200/70">
                  关联生产步：{sys.productSteps.map((n) => `#${n}`).join(' ')}
                </div>
                <div className="flex flex-wrap gap-x-2 gap-y-1">
                  {sys.itemIds.map((id) => {
                    const label = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
                    return (
                      <button
                        key={id}
                        type="button"
                        title={id}
                        onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                        className="text-[10.5px] font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Global Payment Webhook Checklist */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          全球收款与支付回调关键核对点
        </h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs text-slate-700 dark:text-slate-200">
          {PAY_WEBHOOK_CHECKS.map((item) => (
            <li
              key={item}
              className="flex items-start gap-1.5 p-2.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/70 dark:border-blue-400/15"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 6-Mode Diagnosis, Global Payment Compare & Interactive 90-Day Plan */}
      <BusinessDiagnosisPanel />
        </>
      )}

      {activeTab === 'workbench' && (
        <BusinessWorkbench
          data={businessWorkbench}
          onChange={onBusinessWorkbenchChange}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
