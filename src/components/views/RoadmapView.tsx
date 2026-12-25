import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Map as MapIcon,
  Target,
} from 'lucide-react';
import { COVERAGE_ROWS } from '../../data/coverageMatrixData';
import {
  ARCHITECTURE_LAYERS,
  ENGINEERING_GUARDS,
  KNOWLEDGE_DOMAINS,
  ROLE_PATHS,
} from '../../data/panoramaData';
import { REAL_KNOWLEDGE_BY_ID } from '../../data/realKnowledgeIndex';
import type { NavId, SelectedNode } from '../../types/panorama';
import { ImplStatusBadge } from '../StatusChip';

type RoadmapTab = 'matrix' | 'coverage';

interface RoadmapViewProps {
  isDark: boolean;
  onSelectNode: (node: SelectedNode) => void;
  onNavigateTab?: (nav: NavId) => void;
}

export function RoadmapView({ isDark, onSelectNode, onNavigateTab }: RoadmapViewProps) {
  const [activeTab, setActiveTab] = useState<RoadmapTab>('matrix');
  const [selectedRolePath, setSelectedRolePath] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [implFilter, setImplFilter] = useState<string>('all');

  const activeRole = ROLE_PATHS.find((r) => r.id === selectedRolePath) ?? ROLE_PATHS[0];

  const filteredCoverage = useMemo(() => {
    return COVERAGE_ROWS.filter((row) => {
      if (levelFilter !== 'all' && row.requiredLevel !== levelFilter) return false;
      if (implFilter !== 'all' && row.implStatus !== implFilter) return false;
      return true;
    });
  }, [levelFilter, implFilter]);

  return (
    <div className="space-y-4">
      <header className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            知识地图与覆盖核对
          </h2>
          <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5 tabular-nums">
            学习路径矩阵 · {COVERAGE_ROWS.length} 行全生命周期映射核对（全部专题与口径已就近融入各对应模块）
          </p>
        </div>
        <div
          role="tablist"
          aria-label="知识地图视图切换"
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/75 w-full sm:w-fit"
        >
          {(
            [
              ['matrix', '角色与架构矩阵'],
              ['coverage', '生命周期覆盖'],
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

      {activeTab === 'matrix' && (
        <div className="space-y-4">
          <div className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <MapIcon className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    知识领域 × 系统架构映射矩阵
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-blue-200/80">
                  按角色切换重点学习路径，点击矩阵蓝点查看对应架构层或工程保障详情
                </p>
              </div>

              <div
                className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900/70"
                role="group"
                aria-label="选择学习路线角色"
              >
                {ROLE_PATHS.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRolePath(role.id)}
                    aria-pressed={selectedRolePath === role.id}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                      selectedRolePath === role.id
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {role.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 border border-blue-200/80 dark:border-blue-400/25 bg-blue-50/70 dark:bg-blue-500/15 text-blue-900 dark:text-sky-200">
              <Target className="w-4 h-4 shrink-0 text-blue-600 dark:text-sky-300" />
              <span>
                <strong>{activeRole.label}建议：</strong>
                {activeRole.desc}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-blue-50/90 dark:bg-slate-900/80 text-slate-700 dark:text-blue-200">
                    <th className="p-3 text-left rounded-tl-xl font-bold">知识领域</th>
                    {ARCHITECTURE_LAYERS.map((l) => (
                      <th key={l.id} className="p-3 text-center font-bold whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectNode({ kind: 'arch', payload: l })}
                          className="hover:text-blue-600 dark:hover:text-sky-300 hover:underline transition-colors"
                        >
                          {l.name}
                        </button>
                      </th>
                    ))}
                    <th className="p-3 text-center rounded-tr-xl font-bold whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectNode({
                            kind: 'guard',
                            payload: { title: '工程保障体系（全层贯穿）', items: ENGINEERING_GUARDS },
                          })
                        }
                        className="hover:text-blue-600 dark:hover:text-sky-300 hover:underline transition-colors"
                      >
                        工程保障
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-blue-400/15">
                  {KNOWLEDGE_DOMAINS.map((d) => {
                    const isFocused = activeRole.focusDomains.includes(d.id);
                    return (
                      <tr
                        key={d.id}
                        className={`transition-opacity ${
                          isFocused ? 'opacity-100' : 'opacity-35'
                        } hover:bg-blue-50/40 dark:hover:bg-blue-900/25`}
                      >
                        <td className="p-3 font-bold whitespace-nowrap text-slate-900 dark:text-white">
                          <button
                            type="button"
                            onClick={() => onSelectNode({ kind: 'domain', payload: d })}
                            className="hover:text-blue-600 dark:hover:text-sky-300 transition-colors flex items-center gap-2"
                          >
                            <span className="tabular-nums">
                              {d.id}. {d.title}
                            </span>
                            {selectedRolePath !== 'all' && isFocused && (
                              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                                · 必修
                              </span>
                            )}
                          </button>
                        </td>
                        {[...ARCHITECTURE_LAYERS.map((l) => l.id), 'guard' as const].map((colId) => {
                          const active = d.layers.includes(colId);
                          const colLabel =
                            colId === 'guard'
                              ? '工程保障'
                              : ARCHITECTURE_LAYERS.find((al) => al.id === colId)?.name ?? colId;
                          return (
                            <td key={colId} className="p-3 text-center">
                              {active ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (colId === 'guard') {
                                      onSelectNode({
                                        kind: 'guard',
                                        payload: {
                                          title: '工程保障体系（全层贯穿）',
                                          items: ENGINEERING_GUARDS,
                                        },
                                      });
                                    } else {
                                      const layerObj = ARCHITECTURE_LAYERS.find((al) => al.id === colId);
                                      if (layerObj) onSelectNode({ kind: 'arch', payload: layerObj });
                                    }
                                  }}
                                  aria-label={`查看 ${d.title} 关联的 ${colLabel}`}
                                  className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 hover:bg-blue-500 text-white transition-transform hover:scale-110"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="inline-block w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"
                                />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {onNavigateTab && (
            <div className="rounded-xl px-5 py-3.5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-600 dark:text-blue-200/80">
                进阶工程边界、统计口径与参考蓝图已分别收敛到「知识体系」「实战项目」「开发交付」与「商业运营」中。
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('knowledge')}
                className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
              >
                <span>前往知识体系</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'coverage' && (
        <div className="space-y-4">
          <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    产品生命周期知识覆盖矩阵
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-blue-200/75 tabular-nums">
                    全部 {COVERAGE_ROWS.length} 行均已完成映射（当前筛选展示 {filteredCoverage.length} 行）
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  aria-label="筛选必备层级"
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-900/70 text-slate-800 dark:text-slate-100"
                >
                  <option value="all">全部层级</option>
                  <option value="核心必备">核心必备</option>
                  <option value="常用">常用</option>
                  <option value="进阶">进阶</option>
                  <option value="选修">选修</option>
                </select>
                <select
                  aria-label="筛选呈现形态"
                  value={implFilter}
                  onChange={(e) => setImplFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-blue-400/25 bg-slate-50 dark:bg-slate-900/70 text-slate-800 dark:text-slate-100"
                >
                  <option value="all">全部形态</option>
                  <option value="已实现">交互演示</option>
                  <option value="部分实现">局部示例 / 契约</option>
                  <option value="可选扩展">进阶选修</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[760px]">
                <thead>
                  <tr className="bg-blue-50/90 dark:bg-slate-900/80 text-slate-700 dark:text-blue-200">
                    <th className="p-3 text-left font-bold rounded-tl-xl">阶段</th>
                    <th className="p-3 text-left font-bold">核心任务</th>
                    <th className="p-3 text-left font-bold">层级</th>
                    <th className="p-3 text-left font-bold">状态</th>
                    <th className="p-3 text-left font-bold">关联知识</th>
                    <th className="p-3 text-left font-bold rounded-tr-xl">完成标准</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-blue-400/15">
                  {filteredCoverage.map((row) => (
                    <tr key={row.id} className="hover:bg-blue-50/40 dark:hover:bg-blue-900/20">
                      <td className="p-3 font-bold text-slate-900 dark:text-white whitespace-nowrap align-top">
                        {row.stageTitle}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-blue-200/85 align-top">
                        {row.task}
                      </td>
                      <td className="p-3 whitespace-nowrap align-top font-semibold text-slate-700 dark:text-sky-200">
                        {row.requiredLevel}
                      </td>
                      <td className="p-3 align-top">
                        <div className="flex flex-col gap-1 items-start">
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                            {row.status}
                          </span>
                          <ImplStatusBadge status={row.implStatus} isDark={isDark} compact />
                        </div>
                      </td>
                      <td className="p-3 align-top">
                        <div className="flex flex-wrap gap-x-2 gap-y-1 max-w-[240px]">
                          {row.knowledgeIds.map((id) => {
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
                      </td>
                      <td className="p-3 text-slate-600 dark:text-blue-200/80 align-top">
                        {row.acceptance}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {onNavigateTab && (
            <section className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm">
              <div className="text-xs font-bold text-slate-900 dark:text-white mb-2.5">
                原「缺口与口径」内容已按场景直达下列模块
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                {(
                  [
                    ['knowledge', '知识体系', '八章进阶边界/选型表 & 431 统计口径与分母'],
                    ['projects', '实战项目', '后端契约 SQL、集成测试与黄金多模态评测集'],
                    ['delivery', '开发交付', 'K8s / 消息队列 / 多端演进阶梯与触发阈值'],
                    ['business', '商业运营', 'MoR vs 自建跨境税务与多币种对账清单'],
                  ] as const
                ).map(([nav, title, desc]) => (
                  <button
                    key={nav}
                    type="button"
                    onClick={() => onNavigateTab(nav)}
                    className="text-left p-3 rounded-xl border border-slate-200/80 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 hover:border-blue-400 dark:hover:border-sky-400/50 transition-colors space-y-1"
                  >
                    <div className="font-bold text-blue-700 dark:text-sky-300 flex items-center justify-between gap-1">
                      <span>{title}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-blue-200/80 leading-relaxed">
                      {desc}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

