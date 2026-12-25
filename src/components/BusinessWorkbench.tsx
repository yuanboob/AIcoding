import { useState } from 'react';
import { Briefcase, Plus, Trash2 } from 'lucide-react';
import type {
  BusinessWorkbenchData,
  CrmLeadEntry,
} from '../utils/learningSystem';

interface BusinessWorkbenchProps {
  data: BusinessWorkbenchData;
  onChange: (next: BusinessWorkbenchData) => void;
  onNotify: (msg: string) => void;
}

const LEAD_STATUSES: CrmLeadEntry['status'][] = ['线索', '已沟通', '试用', '付费'];

export function BusinessWorkbench({ data, onChange, onNotify }: BusinessWorkbenchProps) {
  const [tab, setTab] = useState<'competitors' | 'leads' | 'reports'>('competitors');

  const [compName, setCompName] = useState('');
  const [compPrice, setCompPrice] = useState('');
  const [compWeakness, setCompWeakness] = useState('');

  const [leadContact, setLeadContact] = useState('');
  const [leadChannel, setLeadChannel] = useState('');
  const [leadNote, setLeadNote] = useState('');

  const [repPeriod, setRepPeriod] = useState('');
  const [repKind, setRepKind] = useState<'周报' | '月报'>('周报');
  const [repSummary, setRepSummary] = useState('');
  const [repNext, setRepNext] = useState('');

  const addCompetitor = () => {
    if (!compName.trim()) return;
    onChange({
      ...data,
      competitors: [
        {
          id: `comp-${Date.now()}`,
          name: compName.trim(),
          pricing: compPrice.trim() || '待调研',
          weakness: compWeakness.trim() || '待补充差评痛点',
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...data.competitors,
      ],
    });
    setCompName('');
    setCompPrice('');
    setCompWeakness('');
    onNotify('已添加竞品记录（本地保存）');
  };

  const addLead = () => {
    if (!leadContact.trim()) return;
    onChange({
      ...data,
      leads: [
        {
          id: `lead-${Date.now()}`,
          contact: leadContact.trim(),
          channel: leadChannel.trim() || '直接触达',
          status: '线索',
          note: leadNote.trim(),
        },
        ...data.leads,
      ],
    });
    setLeadContact('');
    setLeadChannel('');
    setLeadNote('');
    onNotify('已添加客户线索（本地保存）');
  };

  const cycleLeadStatus = (id: string) => {
    onChange({
      ...data,
      leads: data.leads.map((lead) => {
        if (lead.id !== id) return lead;
        const nextIdx = (LEAD_STATUSES.indexOf(lead.status) + 1) % LEAD_STATUSES.length;
        return { ...lead, status: LEAD_STATUSES[nextIdx] };
      }),
    });
  };

  const addReport = () => {
    if (!repPeriod.trim() || !repSummary.trim()) return;
    onChange({
      ...data,
      reports: [
        {
          id: `rep-${Date.now()}`,
          period: repPeriod.trim(),
          kind: repKind,
          summary: repSummary.trim(),
          nextAction: repNext.trim() || '下期继续验证',
        },
        ...data.reports,
      ],
    });
    setRepPeriod('');
    setRepSummary('');
    setRepNext('');
    onNotify(`已保存${repKind}（本地保存）`);
  };

  return (
    <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              一人公司经营工作台（竞品 / 线索 CRM / 周月报）
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/75">
              单独放置的用户数据工具：浏览器本地持久化，初始严格为空、不预填虚构数据
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="经营工作台模块">
          {(
            [
              ['competitors', `竞品 (${data.competitors.length})`],
              ['leads', `客户 CRM (${data.leads.length})`],
              ['reports', `周月报 (${data.reports.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'competitors' && (
        <div className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addCompetitor();
            }}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <input
              aria-label="竞品名称"
              value={compName}
              onChange={(e) => setCompName(e.target.value)}
              placeholder="竞品名称"
              className="sm:col-span-3 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              aria-label="竞品定价策略"
              value={compPrice}
              onChange={(e) => setCompPrice(e.target.value)}
              placeholder="定价策略（如 ¥49/月）"
              className="sm:col-span-3 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              aria-label="竞品核心槽点或差评痛点"
              value={compWeakness}
              onChange={(e) => setCompWeakness(e.target.value)}
              placeholder="核心槽点 / 差评痛点"
              className="sm:col-span-4 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              添加
            </button>
          </form>
          {data.competitors.length === 0 ? (
            <p className="py-6 text-center text-xs rounded-xl border border-dashed border-slate-300 dark:border-blue-400/25 text-slate-500 dark:text-blue-200/75">
              暂无竞品记录，请先录入你正在验证的目标市场真实竞品。
            </p>
          ) : (
            <div className="space-y-2">
              {data.competitors.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {c.name}{' '}
                      <span className="font-mono font-normal text-blue-600 dark:text-sky-300 ml-1">
                        {c.pricing}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-blue-200/80 mt-0.5">
                      痛点：{c.weakness} · {c.createdAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`删除竞品 ${c.name}`}
                    onClick={() =>
                      onChange({
                        ...data,
                        competitors: data.competitors.filter((item) => item.id !== c.id),
                      })
                    }
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'leads' && (
        <div className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addLead();
            }}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <input
              aria-label="客户称呼或商家名"
              value={leadContact}
              onChange={(e) => setLeadContact(e.target.value)}
              placeholder="客户称呼 / 商家名"
              className="sm:col-span-3 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              aria-label="客户来源渠道"
              value={leadChannel}
              onChange={(e) => setLeadChannel(e.target.value)}
              placeholder="来源渠道（如 小红书）"
              className="sm:col-span-3 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              aria-label="客户需求备注"
              value={leadNote}
              onChange={(e) => setLeadNote(e.target.value)}
              placeholder="需求备注"
              className="sm:col-span-4 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              录入
            </button>
          </form>
          {data.leads.length === 0 ? (
            <p className="py-6 text-center text-xs rounded-xl border border-dashed border-slate-300 dark:border-blue-400/25 text-slate-500 dark:text-blue-200/75">
              暂无潜在客户线索。点击状态标签可按「线索 → 已沟通 → 试用 → 付费」流转。
            </p>
          ) : (
            <div className="space-y-2">
              {data.leads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-3 rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{lead.contact}</span>
                      <span className="text-[10px] text-slate-500 dark:text-blue-200/70">
                        {lead.channel}
                      </span>
                    </div>
                    {lead.note && (
                      <p className="text-[11px] text-slate-600 dark:text-blue-200/80 mt-0.5">
                        {lead.note}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => cycleLeadStatus(lead.id)}
                      className="px-2 py-1 rounded-md text-[10px] font-bold bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-sky-300"
                    >
                      {lead.status}
                    </button>
                    <button
                      type="button"
                      aria-label={`删除线索 ${lead.contact}`}
                      onClick={() =>
                        onChange({
                          ...data,
                          leads: data.leads.filter((item) => item.id !== lead.id),
                        })
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addReport();
            }}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <select
              aria-label="报告类型"
              value={repKind}
              onChange={(e) => setRepKind(e.target.value as '周报' | '月报')}
              className="sm:col-span-2 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="周报">周报</option>
              <option value="月报">月报</option>
            </select>
            <input
              aria-label="报告周期"
              value={repPeriod}
              onChange={(e) => setRepPeriod(e.target.value)}
              placeholder="周期（如 2026-W52）"
              className="sm:col-span-2 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              aria-label="核心进展与关键数字"
              value={repSummary}
              onChange={(e) => setRepSummary(e.target.value)}
              placeholder="核心进展与关键数字"
              className="sm:col-span-3 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              aria-label="下期最重要一件事"
              value={repNext}
              onChange={(e) => setRepNext(e.target.value)}
              placeholder="下期最重要一件事"
              className="sm:col-span-3 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              保存
            </button>
          </form>
          {data.reports.length === 0 ? (
            <p className="py-6 text-center text-xs rounded-xl border border-dashed border-slate-300 dark:border-blue-400/25 text-slate-500 dark:text-blue-200/75">
              暂无经营复盘记录，建议每周记录一次获客、转化、成本与下一周重点。
            </p>
          ) : (
            <div className="space-y-2">
              {data.reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-3 rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {rep.kind} · {rep.period}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-blue-200/80">{rep.summary}</p>
                    <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                      下一步：{rep.nextAction}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`删除${rep.kind} ${rep.period}`}
                    onClick={() =>
                      onChange({
                        ...data,
                        reports: data.reports.filter((item) => item.id !== rep.id),
                      })
                    }
                    className="p-1.5 text-slate-400 hover:text-rose-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
