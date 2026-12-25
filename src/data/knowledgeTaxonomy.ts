/**
 * 知识体系唯一坐标系映射（Single Source of Truth）
 * - 八大知识领域（01–08）：知识分类主骨架（What：学什么）
 * - 十阶段主线（Stage 0–9）：技术进阶课表（Order：先学什么）
 * - 显式标注「主归属 / 支撑 / 横贯缺口」，不再让三套编号体系在同一视图并列混淆。
 */

import type { LabId } from '../utils/principleLabs.ts';

export type StageMappingRelation = 'primary' | 'support' | 'none';

export interface StageTaxonomyMeta {
  stageNo: number;
  primaryDomains: number[];
  supportDomains: number[];
  recommendedLabId: LabId;
  orderNote?: string;
}

export interface DomainOrthogonalNote {
  domainId: number;
  isCrossCutting: boolean;
  note: string;
}

export const SHORT_DOMAIN_LABELS: Record<number, string> = {
  1: '计算机地基',
  2: '产品与需求',
  3: '架构与建模',
  4: '全栈开发',
  5: 'AI 协作开发',
  6: 'AI 应用工程',
  7: '质量与安全',
  8: '上线与运营',
};

export const CROSS_CUTTING_DOMAIN_IDS = [2, 5] as const;

export const DOMAIN_TO_LAB: Record<number, LabId> = {
  1: 'http-flow',
  2: 'context-gate',
  3: 'tenant-isolation',
  4: 'money-boundary',
  5: 'context-gate',
  6: 'rag-cost',
  7: 'tenant-isolation',
  8: 'idempotency',
};

export const STAGE_TAXONOMY: StageTaxonomyMeta[] = [
  {
    stageNo: 0,
    primaryDomains: [1],
    supportDomains: [5],
    recommendedLabId: 'http-flow',
  },
  {
    stageNo: 1,
    primaryDomains: [1, 4],
    supportDomains: [],
    recommendedLabId: 'http-flow',
  },
  {
    stageNo: 2,
    primaryDomains: [4],
    supportDomains: [2],
    recommendedLabId: 'money-boundary',
  },
  {
    stageNo: 3,
    primaryDomains: [3, 4],
    supportDomains: [7],
    recommendedLabId: 'tenant-isolation',
  },
  {
    stageNo: 4,
    primaryDomains: [3, 4],
    supportDomains: [6],
    recommendedLabId: 'tenant-isolation',
  },
  {
    stageNo: 5,
    primaryDomains: [6],
    supportDomains: [4],
    recommendedLabId: 'rag-cost',
    orderNote: '过渡定位：为 Stage 8 的 RAG 准备数据管线（解析 → 切块 → 入库 → 引用）。',
  },
  {
    stageNo: 6,
    primaryDomains: [8],
    supportDomains: [1],
    recommendedLabId: 'http-flow',
  },
  {
    stageNo: 7,
    primaryDomains: [7],
    supportDomains: [8, 5],
    recommendedLabId: 'context-gate',
    orderNote: '横切实践：实际研发应从 Stage 0 起同步使用 Git 与测试门禁，而非上线后再补。',
  },
  {
    stageNo: 8,
    primaryDomains: [6],
    supportDomains: [5, 7],
    recommendedLabId: 'rag-cost',
  },
  {
    stageNo: 9,
    primaryDomains: [8],
    supportDomains: [7, 2],
    recommendedLabId: 'idempotency',
  },
];

export const DOMAIN_ORTHOGONAL_NOTES: Record<number, DomainOrthogonalNote> = {
  2: {
    domainId: 2,
    isCrossCutting: true,
    note: '无独立技术阶段：产品定义与需求验证贯穿写代码之前与上线迭代之后，主要支撑 Stage 2（界面状态）与 Stage 9（数据迭代）。',
  },
  5: {
    domainId: 5,
    isCrossCutting: true,
    note: '无独立技术阶段：AI 原生开发（用 AI 写软件）是贯穿全流程的协作范式，区别于 Stage 8 的 AI 应用工程（做含 AI 功能的产品）。',
  },
};

export function getStageRelation(domainId: number, stageNo: number): StageMappingRelation {
  const meta = STAGE_TAXONOMY.find((s) => s.stageNo === stageNo);
  if (!meta) return 'none';
  if (meta.primaryDomains.includes(domainId)) return 'primary';
  if (meta.supportDomains.includes(domainId)) return 'support';
  return 'none';
}

export function getStagesForDomain(domainId: number): {
  primary: number[];
  support: number[];
} {
  const primary: number[] = [];
  const support: number[] = [];
  for (const s of STAGE_TAXONOMY) {
    if (s.primaryDomains.includes(domainId)) primary.push(s.stageNo);
    else if (s.supportDomains.includes(domainId)) support.push(s.stageNo);
  }
  return { primary, support };
}

export function getStageMeta(stageNo: number): StageTaxonomyMeta | undefined {
  return STAGE_TAXONOMY.find((s) => s.stageNo === stageNo);
}
