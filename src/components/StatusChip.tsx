import { AlertCircle, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import type { ImplStatusLabel } from '../data/prototypeKnowledgeBridge';

export const IMPL_STATUS_META: Record<
  ImplStatusLabel,
  { light: string; dark: string; icon: typeof CheckCircle2 }
> = {
  已实现: {
    light: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dark: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
    icon: CheckCircle2,
  },
  部分实现: {
    light: 'bg-sky-50 text-sky-800 border-sky-200',
    dark: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
    icon: Clock,
  },
  已设计演练: {
    light: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dark: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/35',
    icon: Sparkles,
  },
  部分设计: {
    light: 'bg-sky-50 text-sky-800 border-sky-200',
    dark: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
    icon: Clock,
  },
  蓝图扩展: {
    light: 'bg-slate-100 text-slate-700 border-slate-200',
    dark: 'bg-slate-700/60 text-slate-200 border-slate-500/40',
    icon: Sparkles,
  },
  待补充: {
    light: 'bg-amber-50 text-amber-800 border-amber-200',
    dark: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
    icon: AlertCircle,
  },
  可选扩展: {
    light: 'bg-slate-100 text-slate-700 border-slate-200',
    dark: 'bg-slate-700/60 text-slate-200 border-slate-500/40',
    icon: Sparkles,
  },
};

const HONEST_STATUS_DISPLAY: Partial<Record<ImplStatusLabel, string>> = {
  已实现: '交互演示',
  部分实现: '局部示例',
  待补充: '图解参考',
};

const HONEST_STATUS_TOOLTIP: Record<ImplStatusLabel, string> = {
  已实现: '可在浏览器端直接交互体验（确定性模拟，非真实生产后端）',
  部分实现: '内置局部交互示例与图解说明，完整实现需服务端支持',
  待补充: '当前提供结构化知识图解与工程参考，未内置可运行后端',
  已设计演练: '虚构案例的完整设计规格、流程蓝图与交互模拟',
  部分设计: '核心链路已完成设计说明，部分子能力为蓝图规划',
  蓝图扩展: '进阶演练规划项，供首版上线后按需扩展',
  可选扩展: '按业务规模按需选修的进阶能力，不阻塞首版交付',
};

export function ImplStatusBadge({
  status,
  isDark,
  compact = false,
  displayLabel,
}: {
  status: ImplStatusLabel;
  isDark: boolean;
  compact?: boolean;
  displayLabel?: string;
}) {
  const meta = IMPL_STATUS_META[status];
  const Icon = meta.icon;
  const label = displayLabel ?? HONEST_STATUS_DISPLAY[status] ?? status;
  return (
    <span
      title={HONEST_STATUS_TOOLTIP[status]}
      className={`inline-flex items-center gap-1 rounded-md border font-semibold whitespace-nowrap shrink-0 ${
        compact ? 'text-[10px] px-1.5 py-0.5' : 'text-[11px] px-2 py-0.5'
      } ${isDark ? meta.dark : meta.light}`}
    >
      <Icon className={compact ? 'w-2.5 h-2.5 shrink-0' : 'w-3 h-3 shrink-0'} />
      <span>{label}</span>
    </span>
  );
}

export const KNOWLEDGE_KIND_LABELS: Record<string, string> = {
  knowledge: '知识',
  tool: '工具',
  concept: '概念',
  scenario: '场景',
  template: '模板',
  trouble: '排错',
};
