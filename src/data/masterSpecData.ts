/**
 * 《全栈产品开发与交付全景图 · 知识内容结构体系总纲》独立映射与规格数据
 *
 * 严格约束（Ch. 18）：
 * - 独立文件存储映射关系、决策台账与设计蓝图，不修改也不复制 ALL_ITEMS (431) 正文
 * - 不引用已精简 (PRUNED) 的旧 ID（如 d10-k5，改用 pf-k-growth）
 * - 虚构演练案例「团长订单助手 SaaS」18 项功能状态：已设计演练 11 / 部分设计 5 / 蓝图扩展 2，无一标记为已实现
 */

export interface MainlineSpec {
  id: 'tech' | 'product' | 'business';
  title: string;
  carrier: string;
  coreQuestion: string;
  layerNote: string;
  accent: 'blue' | 'sky' | 'emerald';
}

export const AI_ERA_CORE_QUOTE = 'AI 生成代码的能力，不等于软件交付的能力';

export const AI_ERA_CONTRAST = {
  traditional: ['学语言', '掌握框架', '写程序', '调试测试', '部署上线'],
  aiNative: [
    '理解问题',
    '定义目标与需求',
    '设计系统',
    '准备项目上下文',
    '指挥 AI 规划执行',
    '验证结果',
    '交付发布',
    '监控迭代',
  ],
  conclusion:
    'AI 降低了代码生产门槛，却抬高了需求定义、架构判断、上下文管理、结果验证与风险控制的重要性。',
};

export const THREE_MAINLINES: MainlineSpec[] = [
  {
    id: 'tech',
    title: '技术能力主线',
    carrier: 'Stage 0–9（主体学习路径）',
    coreQuestion: '一个人需要掌握哪些技术能力，才能独立开发完整产品（怎么做）',
    layerNote: '辅以 AI 方法论贯穿层、工具生态支撑层、百科排错与个人进度反馈',
    accent: 'blue',
  },
  {
    id: 'product',
    title: '产品生产主线',
    carrier: '产品生产 19 步 / 76 打卡',
    coreQuestion: '如何从想法走到有人使用、有人付费的单个产品（做对）',
    layerNote: '单个产品的完整生产流程，首页按 10 个核心阶段收纳、抽屉展开 19 步 SOP',
    accent: 'sky',
  },
  {
    id: 'business',
    title: '公司经营主线',
    carrier: '出海经营十系统 / 90 天行动',
    coreQuestion: '产品上线后一人公司如何持续获客、收款与运转（活下去）',
    layerNote: '公司长期管理系统；与 19 步产品流程、90 天计划、社会商业通识分属不同层级',
    accent: 'emerald',
  },
];

export interface CreationFlowStep {
  no: number;
  title: string;
  goal: string;
  output: string;
  entryCondition: string;
  exitGate: string;
  failureSignal: string;
  antiPattern: string;
  rollbackTo?: { stepNo: number; reason: string }[];
  lifecycleStepIds: number[];
  knowledgeIds: string[];
  isGate?: boolean;
  gateNote?: string;
}

export const CREATION_FLOW_10_STEPS: CreationFlowStep[] = [
  {
    no: 1,
    title: '发现问题与机会',
    goal: '用真实用户行为与竞品差评验证痛点，拒绝自嗨伪需求',
    output: '选题卡与访谈记录',
    entryCondition: '明确待观察人群与高频痛点假设',
    exitGate: '至少 3 份基于过往行为证据的记录，并给出继续/调整/放弃结论',
    failureSignal: '用户只说“挺好的”但说不出上次解决该问题花了多少钱或时间',
    antiPattern: '没验证真实付费意愿就直接让 AI 生成原型和登录页',
    lifecycleStepIds: [1],
    knowledgeIds: ['d10-k1', 'pf-k-idea', 'pf-k-interview'],
  },
  {
    no: 2,
    title: '需求分析与产品定义',
    goal: '收敛目标人群、MVP 核心场景、非目标与定价假设',
    output: 'MVP 范围与定价测算',
    entryCondition: '已通过机会验证，存在明确替代方案成本',
    exitGate: '明确首版 1–2 个必杀场景、非目标清单及单客毛利为正',
    failureSignal: 'MVP 清单超过 10 个核心功能，或定价覆盖不了 AI Token 与云成本',
    antiPattern: '怕丢需求什么都想加，导致首版永远发不出去',
    rollbackTo: [{ stepNo: 1, reason: '若核心价值不清晰，退回重新访谈' }],
    lifecycleStepIds: [1, 2],
    knowledgeIds: ['pf-k-competitor', 'pf-k-pricing', 'd10-k3'],
  },
  {
    no: 3,
    title: '规格设计与验收标准',
    goal: '将模糊想法转成输入输出、业务规则、异常分支与可验证验收标准',
    output: '一页可执行 Spec',
    entryCondition: 'MVP 边界与定价假设已收敛',
    exitGate: '每条功能均包含输入/输出、异常态、边界条件与可判定验收标准',
    failureSignal: '出现“体验良好”“智能处理”“适当提示”等无法判定的形容词',
    antiPattern: '只写口头需求或截图，把业务规则留给 AI 自行猜测',
    rollbackTo: [{ stepNo: 2, reason: '若规格膨胀超期，退回裁剪非目标' }],
    lifecycleStepIds: [2, 3],
    knowledgeIds: ['pf-k-prd', 'd4-k3', 'gh-k-spec-three'],
  },
  {
    no: 4,
    title: '系统架构与技术方案',
    goal: '确定五层分工、数据库约束、API 契约、权限隔离与托管/自建选型',
    output: 'ER 模型与 API 契约',
    entryCondition: '可执行 Spec 与核心状态流已锁定',
    exitGate: '明确租户隔离策略、金额/幂等约束、错误码与托管退出路径',
    failureSignal: '敏感金额与权限仅依赖前端控制，或核心表没有唯一约束与索引',
    antiPattern: '一人公司首版过度微服务化，把精力耗死在分布式复杂度上',
    rollbackTo: [{ stepNo: 3, reason: '若契约难以实现，退回修订规格边界' }],
    lifecycleStepIds: [4],
    knowledgeIds: ['pf-k-tech', 'pf-k-data-api', 'd6-k1'],
  },
  {
    no: 5,
    title: '项目上下文与 AI 任务规划',
    goal: '准备 AGENTS.md、规则、验收命令与小步任务切片，避免一把梭',
    output: '上下文四件套与任务单',
    entryCondition: '架构契约与仓库目录规范已确认',
    exitGate: '每个任务切片都能在单次提交内完成，并附带对应的验证命令',
    failureSignal: 'AI 每次修改都要翻遍仓库重猜规范，或单次改动超过 10 个无关文件',
    antiPattern: '用一句“帮我做完整个模块”代替任务切片和上下文约束',
    lifecycleStepIds: [4, 5],
    knowledgeIds: ['u26-k-four-piece', 'u26-k-agents-md', 'gh-k-code-context'],
  },
  {
    no: 6,
    title: 'AI 辅助开发与工程实现',
    goal: '按垂直切片实现前后端与确定性业务逻辑，人工审查每次 diff',
    output: '可运行代码变更',
    entryCondition: '上下文四件套与小步任务单已就绪',
    exitGate: '功能按切片可运行、无硬编码密钥、人工已核查核心 diff',
    failureSignal: '连续两次让 AI 瞎改仍报错，或把算账/状态流转交给大模型自由发挥',
    antiPattern: '只看效果预览不看 diff，盲目接受 AI 生成的大段跨文件重构',
    rollbackTo: [{ stepNo: 5, reason: '若改动失控，回退分支并重新切片' }],
    lifecycleStepIds: [5],
    knowledgeIds: ['pf-k-mvp', 'pf-k-build', 'd6-k5'],
  },
  {
    no: 7,
    title: '测试安全质量验证',
    goal: '验证必须独立于生成：单测、类型、浏览器验收、越权与 AI 黄金集',
    output: '门禁通过报告',
    entryCondition: '垂直切片代码变更已完成人工 diff 初审',
    exitGate: '类型检查、单测、构建、关键路径浏览器验收与权限检查全部通过',
    failureSignal: '只跑了“页面能打开”，未验证空态、报错态、越权和重复提交',
    antiPattern: '让刚生成代码的同一个 AI 自己写测试并自评“没问题”',
    rollbackTo: [
      { stepNo: 3, reason: '规格歧义或漏定义异常分支，退回修 Spec' },
      { stepNo: 6, reason: '实现偏差或安全/测试失败，退回修代码' },
    ],
    lifecycleStepIds: [6],
    knowledgeIds: ['pf-k-test', 'd8-k1', 'gh-k-browser-verify'],
    isGate: true,
    gateNote: '决策门：满足交付标准？否 → 退回第 3 步（修规格）或第 6 步（修实现）；是 → 放行第 8 步',
  },
  {
    no: 8,
    title: '构建部署发布',
    goal: '不可变构建、密钥隔离、HTTPS、先备回滚再放量上线',
    output: '线上版本与回滚路径',
    entryCondition: '第 7 步质量验证门禁全部放行',
    exitGate: '生产健康探针返回 200、环境变量与域名生效、回滚步骤实测可用',
    failureSignal: '线上缺密钥启动失败，或出错后只能临时热修无法回退旧版本',
    antiPattern: '手工上传改过一半的本地代码，不经构建与版本标记直接覆盖线上',
    rollbackTo: [{ stepNo: 7, reason: '若冒烟或迁移失败，回滚并补验证用例' }],
    lifecycleStepIds: [7],
    knowledgeIds: ['pf-k-launch', 'd9-k1', 'd9-k2'],
  },
  {
    no: 9,
    title: '监控运营用户反馈',
    goal: '围绕拨测告警、核心漏斗、成本账本与三级客服收集真实反馈',
    output: '告警与周度数据复盘',
    entryCondition: '版本已在线上服务真实用户流量',
    exitGate: '异常能在用户投诉前触发告警，并记录核心漏斗与单客 Token 成本',
    failureSignal: '服务挂了只能靠用户微信私信才知道，或不知哪一步流失最高',
    antiPattern: '上线即撒手不管，只看注册总数不看激活、留存与单位经济模型',
    lifecycleStepIds: [8, 9],
    knowledgeIds: ['pf-k-analytics', 'pf-k-support', 'ops-k-monitoring'],
  },
  {
    no: 10,
    title: '维护优化持续演进',
    goal: '按留存、毛利与故障复盘决定放大、维持、转向或止损',
    output: '下一轮迭代 Spec',
    entryCondition: '已积累至少一轮完整用户行为漏斗与运维复盘数据',
    exitGate: '每次故障均沉淀防再发规则，下一轮只挑最高 ROI 改进进入第 3 步',
    failureSignal: '只堆新功能不删冗余代码，备份从未演练过能否真正恢复',
    antiPattern: '用忙碌的迭代掩盖产品留存偏低或毛利为负的根本问题',
    rollbackTo: [
      { stepNo: 2, reason: '若核心需求假设证伪，退回调整定义与定价' },
      { stepNo: 3, reason: '新一轮高价值迭代直接进入可执行 Spec' },
    ],
    lifecycleStepIds: [10],
    knowledgeIds: ['pf-k-iterate', 'ops-k-backup-drill', 'ops-k-cost-ledger'],
  },
];

export interface GovernanceWorkflowStep {
  no: number;
  title: string;
  englishLabel: string;
  desc: string;
  input: string;
  output: string;
  gate: string;
  antiPattern: string;
  rollbackTo?: { stepNo: number; reason: string }[];
  knowledgeIds: string[];
}

export const GOVERNANCE_WORKFLOW_STEPS: GovernanceWorkflowStep[] = [
  {
    no: 1,
    title: '澄清需求',
    englishLabel: 'Clarify',
    desc: '把模糊诉求拆成真实问题、目标用户、边界条件与明确的非目标。',
    input: '用户反馈、业务目标或故障现象',
    output: '需求边界与非目标清单',
    gate: '能用一句无歧义的话说清“做完后什么会变好、哪些这次不做”',
    antiPattern: '跳过提问直接让 AI 动手，越高效越快做出错误功能',
    knowledgeIds: ['d4-k2', 'd10-k1', 'pf-k-idea'],
  },
  {
    no: 2,
    title: '编写 Spec',
    englishLabel: 'Spec',
    desc: '写出输入/输出、业务规则、异常分支、权限要求与可判定验收标准。',
    input: '需求边界与非目标清单',
    output: '可执行 Spec 与验收清单',
    gate: '每条验收标准都能被测试或人工操作明确判为通过/不通过',
    antiPattern: '只写“界面美观”“智能识别”等无法验证的空话',
    rollbackTo: [{ stepNo: 1, reason: '发现规则冲突或范围失控，退回澄清' }],
    knowledgeIds: ['d4-k3', 'u26-k-spec-driven', 'gh-k-spec-three'],
  },
  {
    no: 3,
    title: '任务计划',
    englishLabel: 'Plan',
    desc: '按垂直切片拆成小步任务，绑定项目上下文规则与每步验证命令。',
    input: '可执行 Spec 与仓库上下文',
    output: '小步任务单与验证命令',
    gate: '单个任务改动文件可控，且明确完成后跑哪条命令验证',
    antiPattern: '把十几个功能塞进一次超长提示词要求“一把梭”完成',
    rollbackTo: [{ stepNo: 2, reason: '若任务无法拆小或依赖不清，退回补 Spec' }],
    knowledgeIds: ['d4-k5', 'u26-k-agents-md', 'u26-k-four-piece'],
  },
  {
    no: 4,
    title: '小步实现',
    englishLabel: 'Implement',
    desc: '在隔离分支按任务切片实现代码，确定性逻辑不交由大模型发挥。',
    input: '任务单、代码规范与隔离分支',
    output: '最小可回滚代码变更（diff）',
    gate: '变更只触及本次任务范围，无顺手重构无关模块或引入硬编码密钥',
    antiPattern: '在主干直接叠加多轮未验证修改，出错后无法定位与回退',
    rollbackTo: [{ stepNo: 3, reason: '连错两次或范围失控，回退分支重拆任务' }],
    knowledgeIds: ['d2-k8', 'd6-k5', 'gh-k-parallel-review'],
  },
  {
    no: 5,
    title: '独立审查',
    englishLabel: 'Review',
    desc: '人工或独立视角核查 diff，重点盯边界校验、越权、密钥与回归风险。',
    input: '代码 diff 与 Spec 验收标准',
    output: '审查意见与修改结论',
    gate: '核心逻辑、权限校验、错误处理与数据变更全部经人工核验无误',
    antiPattern: '让同一段生成对话自我表扬“代码已完全正确”而不看 diff',
    rollbackTo: [
      { stepNo: 2, reason: '审查发现遗漏业务分支，退回补 Spec' },
      { stepNo: 4, reason: '审查发现实现缺陷或越权风险，退回修代码' },
    ],
    knowledgeIds: ['d4-k6', 'd6-k7', 'gh-k-parallel-review'],
  },
  {
    no: 6,
    title: '门禁交付与观察',
    englishLabel: 'Gate & Observe',
    desc: '执行单测、类型、构建与真实浏览器验收，放行上线后持续盯告警。',
    input: '通过审查的代码变更',
    output: '门禁报告、线上版本与监控记录',
    gate: '自动化门禁全绿 + 核心流程双端验收通过 + 回滚路径与监控就绪',
    antiPattern: '绕过门禁强行合并上线，或上线后无探针与报错监控',
    rollbackTo: [
      { stepNo: 2, reason: '验收结果与预期不符，退回修正验收标准' },
      { stepNo: 4, reason: '测试、类型或构建失败，退回小步修复' },
    ],
    knowledgeIds: ['d8-k1', 'gh-k-browser-verify', 'ops-k-monitoring'],
  },
];

export const GOVERNANCE_SIX_LINKS = GOVERNANCE_WORKFLOW_STEPS.map((s) => s.title);

export interface DomainExtraMeta {
  outcome: string;
  outputs: string[];
  pitfalls: string[];
  boundary: string;
  gapNote?: string;
}

export const DOMAIN_META_EXTRAS: Record<number, DomainExtraMeta> = {
  1: {
    outcome: '理解程序为何能运行、看懂基本代码与报错、独立配环境并理解 AI 代码的运行边界',
    outputs: ['本地开发环境', 'Git 提交与回滚记录', '一次 HTTPS 请求链路图'],
    pitfalls: ['忽视端口/环境变量/权限基础，把密钥误提交到仓库'],
    boundary: '聚焦运行原理与认知地基；不深入 React/FastAPI 框架用法（归领域四）',
    gapNote: '进阶选型边界（CS 基础与 Transformer 直觉）已并入图解手册第 01 章 4.5 节',
  },
  2: {
    outcome: '能把模糊想法转成可执行规格（输入输出、业务规则、状态转换与验收标准）',
    outputs: ['访谈与竞品矩阵', 'MVP 一页 Spec（含非目标）', '定价与毛利测算表'],
    pitfalls: ['需求未定就让 AI 狂写代码，越高效率越快产出错误产品'],
    boundary: '负责“做什么与为什么做”；系统分层与数据库设计归领域三',
  },
  3: {
    outcome: '从“让 AI 做页面”进阶到“让 AI 建可靠、有边界、可演进的软件系统”',
    outputs: ['五层分工架构图', '核心 ER 模型与索引', 'API 契约与幂等方案'],
    pitfalls: ['一人公司早期过度微服务化，或忽略租户隔离与事务一致性'],
    boundary: '负责架构决策与权衡；具体代码语法与框架实现归领域四',
    gapNote: '进阶选型对比（REST / GraphQL / gRPC 与分布式边界）已并入图解手册第 03 章 4.5 节',
  },
  4: {
    outcome: '不以学框架为目标，而是掌握构建完整 Web 产品所需的前后端与数据访问能力',
    outputs: ['响应四状态前端页面', '分层后端 API 服务', '带校验与错误码的数据层'],
    pitfalls: ['前端直连敏感逻辑或仅在前端做金额/权限校验'],
    boundary: '负责工程编码实现；AI 辅助编程工作流归领域五，LLM 产品能力归领域六',
    gapNote: 'NFR 非功能指标与三方平台接入边界已并入第 04 章 4.5 节；商品/客户表设计已入订单助手后端蓝图',
  },
  5: {
    outcome: '学会组织整个 AI 开发系统（Context/Spec/Harness/人机控制），而非只写提示词',
    outputs: ['仓库 AGENTS.md 与规则', '可复用 Skill', '自动化验收命令'],
    pitfalls: ['混淆“AI 编程工具百科”与“长期可迁移的 AI 工程方法”'],
    boundary: '领域五是“用 AI 开发软件”；领域六是“开发核心功能包含 AI 的软件”',
  },
  6: {
    outcome: '能构建带 LLM/RAG/Agent 能力的可靠产品，并管住结构化输出、评测与 Token 成本',
    outputs: ['脱敏 + 结构化调用封装', '私有黄金评测集', '超时降级与配额计量'],
    pitfalls: ['把算账汇总与状态流转交给大模型，或裸传用户手机号'],
    boundary: '负责 AI 应用工程；通用测试与安全红线归领域七',
    gapNote: '黄金评测集规范已并入团长订单助手，数据标注与微调边界已并入图解手册第 06 章 4.5 节',
  },
  7: {
    outcome: '坚持“验证必须独立于生成”，让 AI 写的代码经受测试、安全与治理门禁检验',
    outputs: ['单元与集成测试', '密钥与依赖扫描', '浏览器双端实拍检查'],
    pitfalls: ['让 AI 生成代码、再让同一个 AI 写测试并自评“没问题”'],
    boundary: '聚焦质量、安全与可靠性；服务器部署与商业运营归领域八',
    gapNote: 'SBOM 供应链清单与压测方法边界已并入图解手册第 07 章 4.5 节',
  },
  8: {
    outcome: '能选对托管/自建路径交付上线，并建立监控、备份演练、成本账本与商业闭环',
    outputs: ['CI/CD 发布流', '离线故障 Runbook', '备份恢复记录与月度账本'],
    pitfalls: ['上线即终点：未配置外部拨测、未演练恢复或算不清边际成本'],
    boundary: '下设“持续运营与商业化”子层，承接出海经营十系统商业化部分与经营通识',
  },
};

export interface CapabilityLevelSpec {
  level: 'L1' | 'L2' | 'L3' | 'L4' | 'L5';
  name: string;
  desc: string;
  evidence: string;
  startAdvice: string;
}

export const CAPABILITY_LEVELS: CapabilityLevelSpec[] = [
  {
    level: 'L1',
    name: '理解认知',
    desc: '讲清基本概念、运行原理与用途，看懂报错与权限边界',
    evidence: '概念自述、Stage 0–1 基础核对',
    startAdvice: '从领域一（计算机基础）与领域二（产品思维）起步',
  },
  {
    level: 'L2',
    name: '工具应用',
    desc: '能借助 AI 工具与模板完成单个明确任务（如静态页或表单）',
    evidence: '单任务打卡、基础实践练习',
    startAdvice: '强化领域五（AI 编程工作流）与领域四基础切片',
  },
  {
    level: 'L3',
    name: '独立实现',
    desc: '能独立完成端到端功能模块（含接口校验、异常处理与测试）',
    evidence: '阶段产出、核心业务流实现',
    startAdvice: '重点补齐领域三（后端契约/事务）与领域七（测试验证）',
  },
  {
    level: 'L4',
    name: '系统构建',
    desc: '能设计、构建、验证并上线完整产品系统（含支付/监控/备份）',
    evidence: '19 步关口全通过、可运行上线项目',
    startAdvice: '贯穿领域六（AI 应用）与领域八（交付运维与商业化）',
  },
  {
    level: 'L5',
    name: '工程治理',
    desc: '能持续优化、治理多项目/复杂系统与一人公司自动化经营',
    evidence: '长期成本账本、故障复盘与自动化体系',
    startAdvice: '聚焦 Harness 治理、可观测体系与出海十系统经营闭环',
  },
];

export interface ProjectProgressionItem {
  step: number;
  title: string;
  seedId: string;
  status: '已设计演练' | '部分设计' | '蓝图扩展';
  capabilityTarget: 'L1–L2' | 'L2–L3' | 'L3' | 'L3–L4' | 'L4' | 'L4–L5';
  scope: string;
  deliveryNote: string;
}

export const PROJECT_PROGRESSION: ProjectProgressionItem[] = [
  {
    step: 1,
    title: '静态网站与内容管理系统',
    seedId: 'sc-site',
    status: '部分设计',
    capabilityTarget: 'L1–L2',
    scope: '落地页、响应式布局、内容发布与基础 SEO',
    deliveryNote: '托管静态部署 + HTTPS（演练种子）',
  },
  {
    step: 2,
    title: '用户登录与数据管理 SaaS',
    seedId: 'd6-k3',
    status: '部分设计',
    capabilityTarget: 'L2–L3',
    scope: '认证 vs 授权、会话管理、租户数据隔离与 CRUD',
    deliveryNote: '认证与授权要点已并入第 04 章边界节点与后端错误码契约',
  },
  {
    step: 3,
    title: '订单管理与业务自动化',
    seedId: 'sc-auto',
    status: '已设计演练',
    capabilityTarget: 'L3',
    scope: '接龙解析、草稿确认、整数分算账、幂等建单与导出',
    deliveryNote: '前端规则解析演示器可交互运行，后端落库为蓝图',
  },
  {
    step: 4,
    title: 'AI 知识库与 RAG（智答云）',
    seedId: 'sc-kb',
    status: '已设计演练',
    capabilityTarget: 'L3–L4',
    scope: '企业文档切块、pgvector 混合检索、SSE 流式带出处回答与拒答评测',
    deliveryNote: '已纳入「实战项目 → 智答云」，含前端确定性检索模拟演示',
  },
  {
    step: 5,
    title: 'AI Agent 工作流',
    seedId: 'sc-aitool',
    status: '蓝图扩展',
    capabilityTarget: 'L4',
    scope: '工具调用、HITL 人工确认、降级兜底与成本限流',
    deliveryNote: '挂接成本控制场景 sc-cost 做预算护栏',
  },
  {
    step: 6,
    title: '带支付、权限、监控部署的完整 SaaS',
    seedId: 'sc-paid',
    status: '已设计演练',
    capabilityTarget: 'L4–L5',
    scope: '订阅支付、回调验签幂等、权益配额、告警备份与账本',
    deliveryNote: '对标团长订单助手完整蓝图，非已上线产品',
  },
];

export type CaseFeatureStatus = '已设计演练' | '部分设计' | '蓝图扩展';

export interface CaseFeatureItem {
  id: string;
  name: string;
  module: '用户端' | '业务服务端' | '数据与集成' | '运营管理';
  status: CaseFeatureStatus;
  flowRef: string;
  knowledgeId: string;
  note: string;
}

/** 严格遵循 Ch. 7：已设计演练 11 / 部分设计 5 / 蓝图扩展 2，无一为已实现 */
export const CASE_18_FEATURES: CaseFeatureItem[] = [
  { id: 'f01', name: '注册登录', module: '用户端', status: '已设计演练', flowRef: 'Flow A', knowledgeId: 'd6-k3', note: '认证与会话方案已设计，含 401/403/429 错误契约参考' },
  { id: 'f02', name: '工作台', module: '用户端', status: '已设计演练', flowRef: 'Flow B/C', knowledgeId: 'd5-k4', note: '团期概览与待处理异常行入口' },
  { id: 'f03', name: '订单管理', module: '用户端', status: '已设计演练', flowRef: 'Flow C', knowledgeId: 'd6-k1', note: '列表、检索、草稿确认与修改' },
  { id: 'f04', name: '接龙导入', module: '用户端', status: '已设计演练', flowRef: 'Flow B', knowledgeId: 'q-k-form-validation', note: '本页已提供确定性规则解析演示器' },
  { id: 'f05', name: 'AI 解析', module: '业务服务端', status: '已设计演练', flowRef: 'Flow B', knowledgeId: 'd7-k3', note: '只做结构化抽取，非真实 AI 调用' },
  { id: 'f06', name: '数据校验', module: '业务服务端', status: '已设计演练', flowRef: 'Flow B', knowledgeId: 'mig-k-doc-parse', note: '失败行高亮并交人工修正' },
  { id: 'f07', name: '金额计算', module: '业务服务端', status: '已设计演练', flowRef: 'Flow C', knowledgeId: 'd6-k5', note: '确定性代码执行，整数“分”存储' },
  { id: 'f08', name: '未付款识别', module: '用户端', status: '已设计演练', flowRef: 'Flow C', knowledgeId: 'pf-k-mvp', note: '一键复制/导出未付款清单' },
  { id: 'f09', name: '状态管理', module: '业务服务端', status: '已设计演练', flowRef: 'Flow C', knowledgeId: 'd6-k2', note: '草稿→已确认→已付款→已完成状态机' },
  { id: 'f10', name: '支付订阅', module: '数据与集成', status: '已设计演练', flowRef: 'Flow D', knowledgeId: 'pf-k-payment', note: '验签异步回调、event_id 幂等与配额' },
  { id: 'f11', name: '多用户隔离', module: '数据与集成', status: '已设计演练', flowRef: 'Flow A', knowledgeId: 'mig-k-tenant-isolation', note: '服务端从会话推导 tenant_id' },
  { id: 'f12', name: '文件上传', module: '数据与集成', status: '部分设计', flowRef: 'Flow B', knowledgeId: 'd6-k4', note: 'MIME/大小校验与对象存储路径' },
  { id: 'f13', name: '经营统计', module: '运营管理', status: '部分设计', flowRef: 'Flow E', knowledgeId: 'pf-k-analytics', note: 'SQL 确定性聚合，不交大模型算账' },
  { id: 'f14', name: '经营报表', module: '运营管理', status: '部分设计', flowRef: 'Flow E', knowledgeId: 'd7-k7', note: '脱敏汇总后生成解读周报，覆盖较弱' },
  { id: 'f15', name: '用户通知', module: '运营管理', status: '部分设计', flowRef: 'Flow D', knowledgeId: 'pf-k-support', note: '邮件/消息触达，SMS 与第三方 OAuth 接入边界见第 04 章' },
  { id: 'f16', name: '系统管理后台任务', module: '运营管理', status: '部分设计', flowRef: 'Flow B', knowledgeId: 'mig-k-task-queue', note: '异步解析队列、重试与失败死信' },
  { id: 'f17', name: '商品管理', module: '用户端', status: '蓝图扩展', flowRef: '扩展', knowledgeId: 'd6-k1', note: 'SKU 库与价格模板，建表 SQL 参考已并入订单助手后端蓝图' },
  { id: 'f18', name: '客户管理', module: '用户端', status: '蓝图扩展', flowRef: '扩展', knowledgeId: 'pf-k-support', note: '团员档案与历史订单，建表 SQL 参考已并入订单助手后端蓝图' },
];

export const CASE_BOUNDARY_SUMMARY = {
  mvpThreeThings: [
    '粘贴微信群接龙文本并结构化解析（先存草稿）',
    '表格确认与异常行人工修正编辑',
    '复制 / 导出未付款清单（零自动群发催付）',
  ],
  archDecisions: [
    'Web + 移动浏览器优先（SPA + 后端 API + 关系库 + 模型抽取 + 对象存储），不做小程序起步',
    'AI 只做结构化抽取；算账汇总与状态流转全部交给确定性代码',
    '金额统一整数“分”存储，避免浮点精度误差',
    '商户数据严格按 tenant_id 隔离，服务端从会话推导归属',
  ],
  sampleApis: [
    { method: 'POST', path: '/api/parse', desc: '提交接龙文本并返回草稿行（支持幂等键）' },
    { method: 'PATCH', path: '/api/orders/:id', desc: '人工修正草稿字段与确认状态' },
    { method: 'GET', path: '/api/groups/:id/unpaid', desc: '导出当前团期未付款清单' },
  ],
  nonGoals: ['线上商城', '支付通道本身', '同城配送', '仓库库存', '自动催付发送'],
  acceptanceCriteria: [
    '30 条微信接龙黄金样本抽取准确',
    '服务端重算总额与前端展示完全一致',
    '跨租户数据访问 100% 拦截隔离',
    '配额扣减准确且超限时优雅拦截',
    '导出的未付款/配货清单可正常打开',
    '金额计算零容差（整数分校验）',
    '解析失败/缺号行显式高亮并支持人工修正',
  ],
  flowCoverageStrength: [
    { flow: 'Flow D · 支付订阅', level: '最强', pct: 92 },
    { flow: 'Flow B · 接龙导入', level: '较强', pct: 76 },
    { flow: 'Flow C · 创建订单', level: '较强', pct: 74 },
    { flow: 'Flow A · 用户登录', level: '较弱', pct: 42 },
    { flow: 'Flow E · AI 经营报告', level: '较弱', pct: 38 },
  ],
};

export const ASSET_LOCKED_STATS = {
  total: 431,
  originalTotal: 628,
  prunedTotal: 197,
  byKind: [
    { label: '知识', count: 277 },
    { label: '工具', count: 52 },
    { label: '排错', count: 37 },
    { label: '概念', count: 29 },
    { label: '模板', count: 23 },
    { label: '场景', count: 13 },
  ],
  byLevel: [
    { label: '必备', count: 211 },
    { label: '常用', count: 193 },
    { label: '进阶', count: 24 },
    { label: '选修', count: 3 },
  ],
  isolatedProgressDenominators: [
    { label: '关口 + Stage 清单', count: 162 },
    { label: '产品生产 19 步打卡', count: 76 },
    { label: '出海经营十系统打卡', count: 60 },
    { label: '社会与商业通识', count: 24 },
    { label: '可复制实战示例（8 领域 × 4）', count: 32 },
  ],
  originalContentLayer: '原文层 56 节 / 52 代码示例 / 56 清单 · 经营模板 32 · 工程模板 23',
  reviewDate: '2026-12-21',
  nextReviewDate: '2027-01-21',
};

export const FUSION_DECISIONS = {
  fiveQuestions: ['能力归属', '不可替代性', '时效半衰期', '形态适配', '维护成本'],
  buckets: [
    {
      label: '融入',
      count: 8,
      tone: 'emerald' as const,
      summary: 'Stage 0–9 主体、19 步 SOP、十系统核心方法、Harness 治理、排错与模板规则有机融入八大领域',
    },
    {
      label: '转化',
      count: 12,
      tone: 'blue' as const,
      summary: '工具库→选型判断、场景条目→6 阶实战项目种子、代码片段→32 个正反对比实战示例、自动化→工程节点',
    },
    {
      label: '单独放置',
      count: 4,
      tone: 'amber' as const,
      summary: '经营工作台（空状态不造数）、本地学习进度与收藏、原文纵深阅读、431 速查索引各自隔离',
    },
    {
      label: '舍弃',
      count: 9,
      tone: 'slate' as const,
      summary: '测验题库与复习备份、旧职业矩阵、旧并列结构、已精简工具复活、无向 related 网、固化价格、过期文档口径、死链瑕疵',
    },
  ],
  reconciliation: '结构层 100% 有去向 · 104 融入节点 · 431 逐条对账（628 − 197 = 431，未确证 0）',
};

export interface SpecGapItem {
  id: string;
  tier: 'P0 缺口' | '原理层缺口';
  title: string;
  remedy: string;
  relatedIds: string[];
}

export const P0_AND_PRINCIPLE_GAPS: SpecGapItem[] = [
  { id: 'sp-1', tier: 'P0 缺口', title: '商品 / 客户管理领域知识', remedy: '补充 SKU、客档案、复购与合并规则最小模型', relatedIds: ['d6-k1', 'pf-k-support'] },
  { id: 'sp-2', tier: 'P0 缺口', title: 'OAuth / SMS / CDN 实战', remedy: '补齐第三方登录、短信验证码限流与静态 CDN 策略', relatedIds: ['d6-k3', 'd6-k6'] },
  { id: 'sp-3', tier: 'P0 缺口', title: '表格 / 图表 / 批量操作 UI', remedy: '沉淀多选批处理、分页筛选与导出四状态交互范式', relatedIds: ['d5-k4', 'd5-k5'] },
  { id: 'sp-4', tier: 'P0 缺口', title: '领域解析评测集（黄金样本）', remedy: '沉淀 30 条脱敏接龙样本并接入自动化回归评测', relatedIds: ['gh-k-golden-tasks', 'u26-k-private-eval'] },
  { id: 'sp-5', tier: 'P0 缺口', title: '认证授权完整教学包', remedy: '系统拆解会话、JWT/Cookie、RBAC 与跨租户越权用例', relatedIds: ['d6-k3', 'mig-k-tenant-isolation', 'tr-10'] },
  { id: 'sp-6', tier: 'P0 缺口', title: '端到端流 / API / 表 / 错误分支材料', remedy: '优先补齐登录与 AI 报告的完整错误分支与契约示例', relatedIds: ['mig-k-schema-errors', 'd6-k5'] },
  { id: 'pr-1', tier: '原理层缺口', title: '计算机 / 算法 / Transformer 深度', remedy: '以按需进阶专题挂载，不阻塞首版产品交付主线', relatedIds: ['d7-k1', 'd2-k8'] },
  { id: 'pr-2', tier: '原理层缺口', title: '分布式深度与 GraphQL / RPC 对比', remedy: '补充队列一致性、锁与 REST/RPC/GraphQL 选型表', relatedIds: ['mig-k-task-queue', 'd6-k2'] },
  { id: 'pr-3', tier: '原理层缺口', title: 'SBOM / 性能压测与 AI 数据标注工程', remedy: '作为 L4–L5 工程治理进阶卡片逐步补充', relatedIds: ['gh-k-supply-chain', 'd8-k5'] },
  { id: 'pr-4', tier: '原理层缺口', title: '桌面 / 移动开发与非功能需求汇总', remedy: '集中整理状态机、SLA 与移动端原生能力边界', relatedIds: ['d11-k6', 'd5-k3'] },
];

export const PAY_WEBHOOK_CHECKS = [
  '验签原始请求体（Raw Body），拒绝伪造签名',
  '以支付商 event_id 设数据库唯一约束，重放零重复开通',
  '金额与订单状态在服务端重算校验，绝不信前端回调参数',
  '退款/拒付回调同步回收会员权益并记流水账',
  '异步回调处理失败返回非 2xx 以触发网关安全重试',
  '全球收款优先核对主体资格、MoR 税负代缴与最新官网费率',
];

export const DIRECTED_RELATION_LABELS = [
  { type: '前置依赖', color: 'blue' },
  { type: '组成', color: 'sky' },
  { type: '实现', color: 'emerald' },
  { type: '应用', color: 'amber' },
  { type: '对比', color: 'indigo' },
  { type: '替代', color: 'slate' },
  { type: '风险', color: 'rose' },
] as const;

export const VOLATILE_LAYER_NOTICE = {
  lastReviewed: '2026-12-21',
  nextReview: '2027-01-21',
  message: '价格、支付渠道资格、税负与法规属易变层，请以各平台最新官网条款为准；本页所有推演数字均为假设。',
};

export const NINETY_DAY_OVERVIEW = [
  { phase: 'Day 1–30', title: '验证与 MVP 上线', focus: '完成 10 次访谈、锁定一页 Spec、交付最小可收费切片' },
  { phase: 'Day 31–60', title: '冷启动与首批付费', focus: '打透 1 个主渠道、跑通收款验签回调与退款流程' },
  { phase: 'Day 61–90', title: '复盘留存与自动化', focus: '核算单客毛利、搭建三级客服 FAQ、自动化重复杂活' },
];
