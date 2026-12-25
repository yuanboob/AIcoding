export type PrimaryViewId =
  | 'panorama'
  | 'architecture'
  | 'flows'
  | 'delivery'
  | 'mapping';

export type DomainCategory =
  | 'product'
  | 'frontend'
  | 'backend'
  | 'data'
  | 'ai'
  | 'ops'
  | 'security';

export type ImplStatus = '已实现' | '部分实现' | '待补充' | '可选扩展';
export type RequiredLevel = '核心必备' | '常用' | '进阶' | '选修';
export type RelationType = '核心支撑' | '方法论' | '工具选型' | '模板清单' | '排错手册';

export interface KnowledgeLink {
  knowledgeId: string;
  relationType: RelationType;
  requiredLevel: RequiredLevel;
}

/** 统一详情抽屉 14 个核心字段 + 快捷跳转元数据 */
export interface UnifiedNodeDetail {
  id: string;
  /** 1. 名称 */
  name: string;
  /** 2. 所属阶段 */
  stageLabel: string;
  /** 3. 功能定位 */
  role: string;
  /** 4. 基本原理 */
  principle: string;
  /** 5. 为什么需要 */
  whyNeeded: string;
  /** 6. 具体实现方式 */
  implementation: string;
  /** 7. 关联技术 */
  relatedTech: string[];
  /** 8. 关联知识条目（仅限真实仓库 ID） */
  knowledgeIds: string[];
  /** 9. 实际案例 */
  caseExample: string;
  /** 10. 相关代码或资料 */
  codeOrRefs: string[];
  /** 11. 前置知识 */
  prerequisites: string[];
  /** 12. 后续知识 */
  nextTopics: string[];
  /** 13. 实践任务 */
  practiceTask: string;
  /** 14. 完成标准 */
  acceptanceCriteria: string[];

  // 元数据与快捷动作跳转目标
  domain: DomainCategory;
  implStatus: ImplStatus;
  requiredLevel: RequiredLevel;
  relatedFlowId?: string;
  relatedArchLayerId?: string;
  templateIds?: string[];
  caseBadge?: string;
}

export interface StageTaskItem {
  id: string;
  title: string;
  domain: DomainCategory;
  implStatus: ImplStatus;
  requiredLevel: RequiredLevel;
  output: string;
  knowledgeIds: string[];
  detail: UnifiedNodeDetail;
}

export interface ProductLifecycleStage {
  id: string;
  no: number;
  num: string;
  title: string;
  shortTitle: string;
  phaseGroup: '发现与定义' | '设计与构建' | '质量与交付' | '商业与增长' | '运营与演进';
  domain: DomainCategory;
  implStatus: ImplStatus;
  requiredLevel: RequiredLevel;
  summary: string;
  stepNos: number[];
  guideStageNos: number[];
  bizSystemIds: string[];
  deliverables: string[];
  tasks: StageTaskItem[];
  detail: UnifiedNodeDetail;
}

export interface ArchNode {
  id: string;
  layerId: 'A' | 'B' | 'C' | 'D' | 'E';
  name: string;
  subtitle: string;
  domain: DomainCategory;
  implStatus: ImplStatus;
  requiredLevel: RequiredLevel;
  techStack: string[];
  dependsOn: string[];
  callLabel?: string;
  detail: UnifiedNodeDetail;
}

export interface ArchLayerGroup {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  code: string;
  name: string;
  subtitle: string;
  domain: DomainCategory;
  implStatus: ImplStatus;
  nodes: ArchNode[];
}

export interface FlowParticipant {
  id: string;
  label: string;
  role: DomainCategory;
}

export interface FlowStep {
  id: string;
  no: number;
  title: string;
  from: string;
  to: string;
  protocol: string;
  action: string;
  detail: string;
  errorCase: string;
  domain: DomainCategory;
  knowledgeIds: string[];
}

export interface BusinessFlowCase {
  id: 'login' | 'import' | 'create' | 'payment' | 'ai-report';
  code: 'A' | 'B' | 'C' | 'D' | 'E';
  title: string;
  subtitle: string;
  businessGoal: string;
  implStatus: ImplStatus;
  isBlueprint: boolean;
  participants: FlowParticipant[];
  steps: FlowStep[];
  frontendComponents: string[];
  apiEndpoints: { method: 'GET' | 'POST' | 'PUT'; path: string; desc: string }[];
  backendLogic: string[];
  dbTables: { name: string; keyFields: string }[];
  externalServices: string[];
  errorHandling: string[];
  knowledgeIds: string[];
  acceptanceCriteria: string[];
  detail: UnifiedNodeDetail;
}

export interface DeliveryPipelineStep {
  id: string;
  no: number;
  title: string;
  subtitle: string;
  cmd: string;
  gate: string;
  implStatus: ImplStatus;
  domain: DomainCategory;
  detail: UnifiedNodeDetail;
}

export interface QaMatrixRow {
  id: string;
  dimension: string;
  target: string;
  toolOrMethod: string;
  passRule: string;
  implStatus: ImplStatus;
  requiredLevel: RequiredLevel;
  knowledgeIds: string[];
  detail: UnifiedNodeDetail;
}

export interface OpsItem {
  id: string;
  title: string;
  category: '可观测' | '备份恢复' | '安全加固' | '成本治理' | '故障响应';
  desc: string;
  metricOrRto: string;
  implStatus: ImplStatus;
  requiredLevel: RequiredLevel;
  knowledgeIds: string[];
  detail: UnifiedNodeDetail;
}

export interface DeploymentCompareRow {
  dimension: string;
  baas: string;
  selfHosted: string;
  recommend: 'baas' | 'self' | 'both';
}

export interface CoverageRow {
  id: string;
  stageNo: number;
  stageTitle: string;
  task: string;
  techModule: string;
  domain: DomainCategory;
  requiredLevel: RequiredLevel;
  status: '已映射' | '待补充知识';
  implStatus: ImplStatus;
  knowledgeIds: string[];
  practice: string;
  acceptance: string;
  guideStageNos: number[];
  bizSystemIds: string[];
}

export interface KnowledgeGapItem {
  id: string;
  area: string;
  title: string;
  description: string;
  priority: RequiredLevel;
  suggestion: string;
  relatedIds: string[];
}
