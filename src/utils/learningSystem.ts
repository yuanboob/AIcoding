export interface CompetitorEntry {
  id: string;
  name: string;
  pricing: string;
  weakness: string;
  createdAt: string;
}

export interface CrmLeadEntry {
  id: string;
  contact: string;
  channel: string;
  status: '线索' | '已沟通' | '试用' | '付费';
  note: string;
}

export interface OpsReportEntry {
  id: string;
  period: string;
  kind: '周报' | '月报';
  summary: string;
  nextAction: string;
}

export interface BusinessWorkbenchData {
  competitors: CompetitorEntry[];
  leads: CrmLeadEntry[];
  reports: OpsReportEntry[];
}

export const EMPTY_BUSINESS_WORKBENCH: BusinessWorkbenchData = {
  competitors: [],
  leads: [],
  reports: [],
};

export function buildAiCollaborationPack(params: {
  title: string;
  subtitle?: string;
  principle?: string;
  implementation?: string;
  acceptanceCriteria?: string[];
  knowledgeIds: string[];
}): string {
  const {
    title,
    subtitle,
    principle = '围绕可验证的产品交付结果拆分任务，确保边界清晰、失败可兜底。',
    implementation = '先确定数据契约与核心逻辑，再实现界面与四状态交互，最后运行测试验证。',
    acceptanceCriteria = ['核心功能按规格跑通且无控制台报错', '补充边界/异常测试并通过类型检查'],
    knowledgeIds,
  } = params;

  const lines = [
    `# AI 协作任务包：${title}`,
    subtitle ? `> 副标题/上下文：${subtitle}` : '',
    '> 说明：本材料为前端生成的结构化提示词协作模板，非真实 AI / LLM 调用。',
    '',
    '## 1. 角色与目标',
    '请作为资深全栈工程师，协助完成当前节点对应的最小可验证交付切片。',
    '',
    '## 2. 核心原理与约束',
    `- 原理：${principle}`,
    `- 落地方案：${implementation}`,
    knowledgeIds.length > 0 ? `- 关联知识索引：${knowledgeIds.join(', ')}` : '',
    '',
    '## 3. 验收标准（完成后逐条核对）',
    ...acceptanceCriteria.map((ac) => `- [ ] ${ac}`),
    '',
    '## 4. 禁止事项',
    '- 禁止跳过输入校验、权限隔离或错误处理',
    '- 禁止编造接口返回值、数据指标或硬编码密钥',
    '- 禁止未经独立测试/类型检查就直接宣称“已实现完成”',
  ];

  return lines.filter((l, idx, arr) => !(l === '' && arr[idx - 1] === '')).join('\n');
}

export const EXTRA_STORAGE_KEYS = {
  projectWorkbench: 'alvibecoding_project_workbench_v1',
  templateDrafts: 'alvibecoding_template_drafts_v1',
  projectTutorials: 'alvibecoding_project_tutorials_v1',
  dailyReview: 'alvibecoding_daily_review_v1',
} as const;

export const STORAGE_SYNC_EVENT = 'alvibecoding:storage-restored';
