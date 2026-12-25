/**
 * 知识图谱有向关系纯数据层（独立模块，不改动 REAL_KNOWLEDGE_ITEMS 431 锁定库）
 * - DOMAIN_RELATION_EDGES: 八大领域间七类有向关系，如实区分「显式」与「推导」来源
 */

export type DirectedRelationType =
  | '前置依赖'
  | '组成'
  | '实现'
  | '应用'
  | '对比'
  | '替代'
  | '风险';

export interface DomainRelationEdge {
  id: string;
  fromDomain: number;
  toDomain: number;
  type: DirectedRelationType;
  source: '显式' | '推导';
  label: string;
  knowledgeId: string;
}

export const DIRECTED_RELATION_META: Record<
  DirectedRelationType,
  { color: string; darkColor: string; bgClass: string; desc: string }
> = {
  前置依赖: {
    color: '#2563eb',
    darkColor: '#60a5fa',
    bgClass: 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-sky-300 border-blue-200 dark:border-blue-400/30',
    desc: '先理解前者，才能稳定掌握后者',
  },
  组成: {
    color: '#0284c7',
    darkColor: '#38bdf8',
    bgClass: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-400/30',
    desc: '整体架构或工程体系的有机部分',
  },
  实现: {
    color: '#059669',
    darkColor: '#34d399',
    bgClass: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-400/30',
    desc: '将上层规格/架构落为可运行代码',
  },
  应用: {
    color: '#d97706',
    darkColor: '#fbbf24',
    bgClass: 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-400/30',
    desc: '在真实产品或交付场景中调用该能力',
  },
  对比: {
    color: '#4f46e5',
    darkColor: '#818cf8',
    bgClass: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-400/30',
    desc: '选型或方案边界之间的权衡对比',
  },
  替代: {
    color: '#64748b',
    darkColor: '#94a3b8',
    bgClass: 'bg-slate-100 dark:bg-slate-700/50 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-500/40',
    desc: '托管/自建或新旧工程范式的可替代路径',
  },
  风险: {
    color: '#e11d48',
    darkColor: '#fb7185',
    bgClass: 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-400/30',
    desc: '若缺失上游约束或验证将引发的故障/越权风险',
  },
};

export const DOMAIN_RELATION_EDGES: DomainRelationEdge[] = [
  { id: 'e01', fromDomain: 1, toDomain: 3, type: '前置依赖', source: '推导', label: '进程/网络/HTTP 是架构分层地基', knowledgeId: 'd2-k8' },
  { id: 'e02', fromDomain: 1, toDomain: 4, type: '前置依赖', source: '推导', label: '环境与编码基础支撑全栈编码', knowledgeId: 'd1-k1' },
  { id: 'e03', fromDomain: 1, toDomain: 8, type: '前置依赖', source: '推导', label: '端口/DNS/HTTPS 支撑线上部署', knowledgeId: 'd9-k1' },
  { id: 'e04', fromDomain: 2, toDomain: 3, type: '前置依赖', source: '显式', label: '一页 Spec 驱动 ER 与 API 契约', knowledgeId: 'pf-k-prd' },
  { id: 'e05', fromDomain: 2, toDomain: 5, type: '应用', source: '显式', label: '可执行规格交由 AI 智能体切片执行', knowledgeId: 'gh-k-spec-three' },
  { id: 'e06', fromDomain: 3, toDomain: 4, type: '实现', source: '显式', label: '接口契约与数据模型落地为前后端代码', knowledgeId: 'd6-k1' },
  { id: 'e07', fromDomain: 3, toDomain: 7, type: '风险', source: '推导', label: '缺幂等/租户隔离将引发重放与越权', knowledgeId: 'mig-k-tenant-isolation' },
  { id: 'e08', fromDomain: 3, toDomain: 8, type: '对比', source: '显式', label: '托管 BaaS vs 独立云主机架构权衡', knowledgeId: 'tool-20' },
  { id: 'e09', fromDomain: 4, toDomain: 6, type: '组成', source: '推导', label: '前后端流式通道承载 RAG/Agent 界面', knowledgeId: 'd5-k4' },
  { id: 'e10', fromDomain: 4, toDomain: 7, type: '实现', source: '推导', label: '核心业务函数必须配可运行单测', knowledgeId: 'd8-k1' },
  { id: 'e11', fromDomain: 4, toDomain: 8, type: '替代', source: '显式', label: '静态托管可替代早期自建 Nginx 部署', knowledgeId: 'tool-23' },
  { id: 'e12', fromDomain: 5, toDomain: 4, type: '应用', source: '显式', label: 'AI 协作流加速全栈垂直切片实现', knowledgeId: 'gh-k-code-context' },
  { id: 'e13', fromDomain: 5, toDomain: 6, type: '对比', source: '显式', label: '用 AI 开发软件 ≠ 开发 AI 功能产品', knowledgeId: 'd4-k3' },
  { id: 'e14', fromDomain: 5, toDomain: 7, type: '风险', source: '显式', label: 'AI 生成并自评不可信，须独立验证', knowledgeId: 'gh-k-browser-verify' },
  { id: 'e15', fromDomain: 6, toDomain: 7, type: '风险', source: '推导', label: '幻觉/注入/超限成本需评测与护栏', knowledgeId: 'u26-k-private-eval' },
  { id: 'e16', fromDomain: 6, toDomain: 8, type: '应用', source: '推导', label: 'Token 配额计量接入订阅账本', knowledgeId: 'd7-k9' },
  { id: 'e17', fromDomain: 7, toDomain: 8, type: '前置依赖', source: '显式', label: '通过测试/安全门禁后方可放行发布', knowledgeId: 'pf-k-test' },
  { id: 'e18', fromDomain: 8, toDomain: 2, type: '应用', source: '推导', label: '线上监控与客服反馈回流下一轮 Spec', knowledgeId: 'pf-k-analytics' },
  { id: 'e19', fromDomain: 8, toDomain: 3, type: '替代', source: '显式', label: '成长后从 CloudBase/BaaS 迁出至云主机', knowledgeId: 'tool-24' },
  { id: 'e20', fromDomain: 3, toDomain: 4, type: '对比', source: '显式', label: 'REST / RPC / GraphQL 接口契约取舍', knowledgeId: 'd6-k1' },
  { id: 'e21', fromDomain: 2, toDomain: 4, type: '替代', source: '显式', label: '零代码建站验证后迁移至代码 MVP', knowledgeId: 'd3-k2' },
  { id: 'e22', fromDomain: 4, toDomain: 6, type: '替代', source: '显式', label: '模糊规则匹配量级不足时升级向量检索', knowledgeId: 'd7-k3' },
  { id: 'e23', fromDomain: 4, toDomain: 7, type: '风险', source: '显式', label: '支付回调不验签/不幂等引发重放与漏单', knowledgeId: 'tr-6' },
  { id: 'e24', fromDomain: 3, toDomain: 7, type: '风险', source: '显式', label: '只验登录不验归属导致跨租户越权', knowledgeId: 'tr-10' },
  { id: 'e25', fromDomain: 8, toDomain: 7, type: '风险', source: '显式', label: '退款纠纷与权益回收遗漏产生资金漏洞', knowledgeId: 'pf-tr-refund-dispute' },
  { id: 'e26', fromDomain: 6, toDomain: 8, type: '风险', source: '显式', label: 'AI 调用不限额触发账单失控', knowledgeId: 'sc-cost' },
  { id: 'e27', fromDomain: 5, toDomain: 6, type: '替代', source: '显式', label: '纯 Prompt 迭代升级为规格驱动工作流', knowledgeId: 'gh-k-spec-three' },
  { id: 'e28', fromDomain: 6, toDomain: 4, type: '对比', source: '显式', label: 'AI 结构化抽取 vs 确定性代码算账边界', knowledgeId: 'gh-k-golden-tasks' },
  { id: 'e29', fromDomain: 8, toDomain: 2, type: '风险', source: '显式', label: '上线前缺获客验证导致零流量冷启动', knowledgeId: 'pf-tr-no-traffic' },
];
