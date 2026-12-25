/**
 * Lightweight precomputed summary constants used by App Hero / Footer / PanoramaView
 * so the initial bundle stays slim without eagerly importing full data files.
 * Verified strictly against live source arrays in src/utils/panoramaSummary.test.ts.
 */
export const PANORAMA_ASSET_COUNTS = {
  realKnowledge: 431,
  originalSections: 107,
  workedExamples: 32,
  errorClinic: 16,
  templatesTotal: 55,
  terminalCommands: 69,
  projectTutorials: 8,
  projectTutorialSteps: 54,
  dailyQuiz: 24,
} as const;

export const DOMAIN_ITEM_COUNTS: Record<number, number> = {
  1: 34,
  2: 36,
  3: 12,
  4: 49,
  5: 108,
  6: 37,
  7: 39,
  8: 116,
};

export const CREATION_STEP_KNOWLEDGE_TITLES: Record<string, string> = {
  'd10-k1': '选题与需求验证',
  'pf-k-idea': '产品生产流程 1/19 · 灵感与需求发现',
  'pf-k-interview': '产品生产流程 2/19 · 用户访谈与验证',
  'pf-k-competitor': '产品生产流程 3/19 · 竞品与定位',
  'pf-k-pricing': '产品生产流程 4/19 · 价值主张与定价',
  'd10-k3': '定价与变现模式',
  'pf-k-prd': '产品生产流程 5/19 · PRD / Spec 规格',
  'd4-k3': '规格文档（SPEC）',
  'gh-k-spec-three': 'Spec 三选一实操：Spec Kit / OpenSpec / BMAD 与小修豁免',
  'pf-k-tech': '产品生产流程 7/19 · 技术选型与架构',
  'pf-k-data-api': '产品生产流程 8/19 · 数据模型与 API',
  'd6-k1': 'API 与 REST',
  'u26-k-four-piece': '四件套总览：AGENTS.md + Skills + Spec + MCP 2026',
  'u26-k-agents-md': 'AGENTS.md：跨工具项目指令标准',
  'gh-k-code-context': '代码上下文选型：结构索引、外部文档与同仓计时自验',
  'pf-k-mvp': '产品生产流程 9/19 · 原型与 MVP',
  'pf-k-build': '产品生产流程 10/19 · 开发任务拆分与 Agent 协作',
  'd6-k5': '支付回调与幂等',
  'pf-k-test': '产品生产流程 11/19 · 测试与验收',
  'd8-k1': '测试分层',
  'gh-k-browser-verify': '浏览器验证闭环：让 Agent 看见真实页面再说改好了',
  'pf-k-launch': '产品生产流程 12/19 · 部署与上线',
  'd9-k1': '环境：本地 / 测试 / 生产',
  'd9-k2': '部署方式选型',
  'pf-k-analytics': '产品生产流程 15/19 · 数据分析与漏斗',
  'pf-k-support': '产品生产流程 17/19 · 客服、退款与口碑',
  'ops-k-monitoring': '监控告警：可用性、资源、错误与到期',
  'pf-k-iterate': '产品生产流程 16/19 · 迭代路线与版本管理',
  'ops-k-backup-drill': '备份与恢复演练：快照不等于备份',
  'ops-k-cost-ledger': '服务器成本账：带宽、流量、快照与出口',
};
