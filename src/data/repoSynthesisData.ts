/**
 * 从 AIVibeCode1 仓库（只读提取与对账）有机融合的核心补充数据层：
 * - CORE_CONTRASTS：四大核心认知对照卡（domain5/6、工具/编程、生成/交付、托管/自主云）
 * - GAP_REFINED_NODES：7 个 P0/P1 新增提炼补写节点（明确标注非原条目，仅锚定真实 431 ID）
 * - DECISION_QUESTIONS / INTEGRATION_LEDGER / FUSION_COMPLETION / FUSION_BATCHES：融合决策台账（33 项）
 * - LEARNING_GOALS：首次使用引导 5 大目标
 * - PROJECT_WORKBENCH_DEFS：六大递进实战项目完整引导定义（规格/决策/任务/验收证据/复盘）
 * - EXAM_STAGE_DOMAINS / EXAM_ITEM_DOMAINS：72 题 → 八大领域结业测评组卷映射
 */

export interface CognitiveContrast {
  id: string;
  title: string;
  leftTitle: string;
  leftDesc: string;
  rightTitle: string;
  rightDesc: string;
  relatedIds: string[];
}

export const CORE_CONTRASTS: CognitiveContrast[] = [
  {
    id: 'ai-dev-vs-product',
    title: '用 AI 开发 ≠ 开发含 AI 的产品',
    leftTitle: '领域五 · AI 原生开发',
    leftDesc: '让 AI 参与软件开发：上下文工程、规格驱动、Harness、多智能体与人机协同。产出是软件本身。',
    rightTitle: '领域六 · AI 应用工程',
    rightDesc: '把 AI 作为产品核心功能：RAG、Agent 应用、评测集、成本控制与注入防护。产出是智能功能。',
    relatedIds: ['gh-k-spec-three', 'd7-k3'],
  },
  {
    id: 'tool-vs-engineering',
    title: 'AI 工具知识 ≠ AI 编程知识',
    leftTitle: '工具知识（易变层）',
    leftDesc: '13 类工具分散挂到其支撑的方法节点下，标注复核日期（2026-12-21），价格与额度以官网为准。',
    rightTitle: '编程知识（长期体系）',
    rightDesc: '原理、规格、架构、验证等长期能力归八大领域，底层工具更替不影响体系骨架。',
    relatedIds: ['tool-20', 'd4-k3'],
  },
  {
    id: 'gen-vs-delivery',
    title: 'AI 生成能力 ≠ 软件交付能力',
    leftTitle: '生成',
    leftDesc: 'AI 快速产出代码与界面，原型门槛被大幅降低，但自生成、自测试、自判断不可信。',
    rightTitle: '交付（领域七独立验证）',
    rightDesc: '需求定义、架构判断、独立验收、越权测试与风险控制决定能否稳定交付给真实用户。',
    relatedIds: ['gh-k-browser-verify', 'pf-k-test'],
  },
  {
    id: 'managed-vs-vps',
    title: '托管部署 vs 自主云基础设施',
    leftTitle: '托管式（BaaS / 平台）',
    leftDesc: 'Supabase / CloudBase / 静态托管：免运维、快速上线，受平台条款与按量计价约束。',
    rightTitle: '自主云基础设施',
    rightDesc: '云服务器 + Docker + 反向代理：数据自控、成本可预期，但安全、备份与故障恢复全自理。',
    relatedIds: ['tool-23', 'tool-24'],
  },
];

export const GAP_REFINED_SOURCE_LABEL = '新增提炼 · 体系内知识+通用工程实践（非原条目）';

export interface GapRefinedNode {
  key: string;
  title: string;
  domainNo: number;
  form: '知识' | '方法' | '经营';
  ability: 'L3' | 'L4';
  status: '部分映射' | '可选扩展';
  knowledgeIds: string[];
  summary: string;
  principle: string;
  implementation: string;
  acceptance: string[];
  pitfall: string;
}

export const GAP_REFINED_NODES: GapRefinedNode[] = [
  {
    key: 'gap-goods-customer',
    title: '商品与客户管理（案例蓝图补写）',
    domainNo: 4,
    form: '知识',
    ability: 'L3',
    status: '部分映射',
    knowledgeIds: ['d6-k2', 'pf-k-data-api', 'd5-k3'],
    summary:
      '补齐团长订单助手的商品/客户两项蓝图功能为可执行设计：商品（名称/规格/单价/上下架）与客户（昵称/脱敏联系方式/累计订单）的数据模型、归属隔离与订单快照原则。',
    principle:
      '订单行必须保存商品名与单价快照：商品改价或下架不能改写历史订单金额；客户以团长工作区为归属边界，跨团长不可见。',
    implementation:
      'products(id, workspace_id, name, spec, price_cents, status)；customers(id, workspace_id, nickname, phone_masked)；order_items 保存 product_name_snapshot 与 price_cents_snapshot。导入匹配不上进待确认队列，不自动猜价。',
    acceptance: [
      '商品改价/下架后历史订单金额与报表不变（快照验证）',
      'A 团长查不到 B 团长的商品与客户（越权实测）',
    ],
    pitfall: '订单行只存 product_id 不存快照导致历史金额漂移；客户按昵称全局唯一导致跨团长串数据。',
  },
  {
    key: 'gap-oauth-sms-cdn',
    title: 'OAuth / 短信验证码 / CDN 接入',
    domainNo: 4,
    form: '知识',
    ability: 'L3',
    status: '部分映射',
    knowledgeIds: ['d6-k3', 'q-k-notifications', 'concept-36', 'tool-43'],
    summary:
      '第三方身份与触达的接入判断：OAuth 授权码流程、短信验证码的防刷与成本、CDN 缓存策略与回源；平台规则与价格为易变层，只留判断框架。',
    principle:
      'OAuth 是授权委托：授权码+PKCE、state 防 CSRF、回调地址白名单、token 只存服务端；短信是付费资源必须先限流后发送；CDN 只缓存公开静态资源。',
    implementation:
      'OAuth 最小 scope + refresh 轮换；短信配置图形验证前置 + 同号分钟/日频控 + 邮件降级；CDN 静态长缓存哈希、HTML 短缓存、带身份 API 禁共享缓存；邮件配 SPF/DKIM/DMARC。',
    acceptance: [
      '伪造 state 的回调被拒绝（CSRF 实测）',
      '同号 1 分钟内第 2 条短信被频控拦截且留痕',
      'CDN 上带 Cookie 的响应不进入共享缓存',
    ],
    pitfall: 'access token 放前端 localStorage；短信无频控被刷爆账单；CDN 缓存登录态页面导致串号。',
  },
  {
    key: 'gap-table-chart-ui',
    title: '数据表格 / 筛选 / 批量操作 / 图表报表 UI',
    domainNo: 4,
    form: '方法',
    ability: 'L3',
    status: '部分映射',
    knowledgeIds: ['d5-k3', 'd5-k4', 'pf-k-analytics'],
    summary:
      '运营型产品核心界面模式：服务端分页/排序/筛选、批量操作安全边界、图表口径标注与空/加载/错误四状态。',
    principle:
      '表格状态进 URL 可分享回退；批量操作必须二次确认+影响行数预览+留痕；图表必须标注时间范围与统计口径。',
    implementation:
      '服务端分页契约（page/pageSize/total/sort/filter 白名单）；批量导出走后台任务；趋势用折线、构成用堆叠、金额轴从 0 起；移动端表格转卡片列表。',
    acceptance: [
      '筛选条件刷新页面不丢失（URL 状态）',
      '批量操作前能看到影响行数且操作后有日志',
      '图表标注统计口径，空数据有明确引导状态',
    ],
    pitfall: '前端拉全量数据分页导致卡顿崩溃；批量删除无确认无日志；截断纵轴夸大波动。',
  },
  {
    key: 'gap-parse-eval-set',
    title: '解析评测集设计（golden 样本）',
    domainNo: 6,
    form: '方法',
    ability: 'L4',
    status: '部分映射',
    knowledgeIds: ['gh-k-golden-tasks', 'd7-k7', 'd7-k3'],
    summary:
      '为 AI 订单解析建 golden 评测集：样本采集脱敏、标注规范、字段级指标（商品/数量/金额/客户）、CI 回归门禁与失败样本回流。',
    principle:
      '没有评测集就没有解析质量：每次改 prompt/模型/规则先跑评测集；金额字段零容忍，必须与确定性计算复核。',
    implementation:
      '分层覆盖标准格式/口语缩写/多商品一行/改单取消/金额歧义/恶意注入；昵称与手机号脱敏；双人复核期望 JSON；统计字段 precision/recall、整单正确率、金额错误率（单独红线）。',
    acceptance: [
      '评测集覆盖六类格式分层且样本全部脱敏',
      '改 prompt 前后有可比较指标报告，金额错误率单独成行',
    ],
    pitfall: '只用自造标准格式自测；用整单正确率掩盖金额错误；真实手机号未脱敏入库。',
  },
  {
    key: 'gap-auth-teaching',
    title: '认证与授权教学包（Session / Token 选型）',
    domainNo: 7,
    form: '知识',
    ability: 'L3',
    status: '部分映射',
    knowledgeIds: ['d6-k3', 'd6-k7', 'tr-10'],
    summary:
      '认证（你是谁）与授权（你能做什么）成套讲解：Session 与 Token 取舍、RBAC 权限矩阵、越权防护与审计日志。',
    principle:
      '认证只解决身份，授权必须在服务端逐接口校验资源归属；前端藏按钮不是权限。Session 易撤销，Token 易扩展但撤销难。',
    implementation:
      '同域 Web 优先服务端 Session + HttpOnly Cookie；多端 API 用短期 access token + refresh 轮换；角色×资源归属双重校验；登录/改权/批量操作审计留痕。',
    acceptance: [
      '未登录 / 越权 / 跨工作区三类请求均被服务端拒绝',
      '权限矩阵每格有对应自动化测试',
    ],
    pitfall: '只验登录不验归属；Token 永不过期；密码找回可枚举账号。',
  },
  {
    key: 'gap-report-metrics',
    title: '经营报表口径与通知触达规则',
    domainNo: 8,
    form: '经营',
    ability: 'L3',
    status: '部分映射',
    knowledgeIds: ['pf-k-analytics', 'pf-k-support', 'q-k-notifications'],
    summary:
      '报表先定口径再做图表：营收/退款/未付款的统计定义、时间归属与三方对账；通知分级、频控与退订规则。',
    principle:
      '同一指标全产品唯一定义；通知是打扰预算：交易类必达，运营类限频可退订。',
    implementation:
      '口径表字段：指标名/定义/时间归属/排除项/对账方式；日报/周报走后台任务且失败告警；退信/拒收记录并降级渠道。',
    acceptance: [
      '报表营收与支付流水对账差异为 0（或有解释行）',
      '退订后运营通知停止，交易通知不受影响',
    ],
    pitfall: '营收含未付款订单虚增；退款不冲减；全量推送导致用户拉黑。',
  },
  {
    key: 'gap-async-queue-boundary',
    title: '异步队列选型与 AI 适用边界（案例）',
    domainNo: 6,
    form: '方法',
    ability: 'L4',
    status: '可选扩展',
    knowledgeIds: ['d6-k6', 'd7-k3', 'sc-cost'],
    summary:
      '何时需要队列、队列升级阶梯，以及向量/RAG 在订单案例中的适用边界：确定性业务不用 AI，语义检索才用向量。',
    principle:
      '先问任务是否可重试、需削峰、长耗时；金额计算/状态判定用确定性代码，文本理解/语义匹配才用模型。',
    implementation:
      '队列阶梯：进程内异步 → 数据库任务表轮询 → 专用队列；任务含幂等键、退避重试、死信处理。订单查账走结构化条件查询，知识库问答才上完整 RAG。',
    acceptance: [
      '同一任务重复投递不产生重复订单',
      '金额与状态判定代码中无模型调用（边界可审计）',
    ],
    pitfall: '第一天就上消息队列 + 向量库过度设计；让模型算金额定状态。',
  },
];

export type LedgerDisposition = '融入' | '转化' | '单独放置' | '舍弃';

export interface DecisionQuestion {
  name: string;
  ask: string;
}

export const DECISION_QUESTIONS: DecisionQuestion[] = [
  { name: '能力归属', ask: '它训练的是八大领域中的哪一项工程能力？' },
  { name: '不可替代性', ask: '抽掉它会损失什么判断力，还是只是重复？' },
  { name: '时效半衰期', ask: '属于长期原理（年）、方法（季）、工具（月）还是易变价格（周）？' },
  { name: '形态适配', ask: '该以知识节点、模板、测验、工具还是案例呈现？' },
  { name: '维护成本', ask: '保留后需要多少持续复核成本，会不会产生双口径？' },
];

export interface LedgerEntry {
  content: string;
  disposition: LedgerDisposition;
  destination: string;
  reason: string;
}

export const INTEGRATION_LEDGER: LedgerEntry[] = [
  // 融入 (8)
  { content: 'Stage 0–9 的 goal/output/checklist/selfTest/aiHow', disposition: '融入', destination: '拆入八大领域节点', reason: '学习路径骨架，产出即能力证据' },
  { content: '19 步 SOP 全字段', disposition: '融入', destination: '10 步全景下钻', reason: '实战顺序与关口不可替代' },
  { content: '十系统 stageNos/productSteps 互链', disposition: '融入', destination: '领域二/八，字段转关系', reason: '现成的三方映射，价值高' },
  { content: 'gh-* Harness 35 条', disposition: '融入', destination: '领域五', reason: '体系最前沿、最不可替代的部分' },
  { content: 'ops-* 运维条目与 Runbook 模板', disposition: '融入', destination: '领域八', reason: '真实运维判断，半衰期长' },
  { content: '团长订单助手演练案例', disposition: '融入', destination: '实战项目贯穿案例', reason: '唯一完整演练，诚实标注虚构' },
  { content: '治理六环节/三门禁/内容门禁先例', disposition: '融入', destination: '流程纪律 + 领域七教学', reason: '自身实践即教材' },
  { content: '时效四层/canonical/复核日期', disposition: '融入', destination: '节点元数据徽标', reason: '防过期误导机制本身有价值' },
  // 转化 (12)
  { content: '431 条条目正文', disposition: '转化', destination: '节点下挂条目索引（ID/标题/等级/主领域），正文提炼', reason: '复制即双份维护、双口径；索引保证可追溯' },
  { content: '概念条目 29', disposition: '转化', destination: '节点「概念」字段', reason: '概念脱离节点无意义' },
  { content: '排错 37', disposition: '转化', destination: '节点「错误」字段 + 领域七风险边', reason: '排错的价值在触发场景里' },
  { content: '模板 23 + 经营模板 32', disposition: '转化', destination: '模板全文与变量填充库', reason: '模板服务于具体交付任务' },
  { content: '场景 13', disposition: '转化', destination: '实战项目入口节点', reason: '场景是递进项目的种子' },
  { content: '工具 52', disposition: '转化', destination: '方法节点实现载体 + 复核队列', reason: '工具易变，选型判断长青' },
  { content: '通识八主题 32 条', disposition: '转化', destination: '按能力拆入领域二/五/七/八', reason: '通识的价值在应用处' },
  { content: '72 道测验', disposition: '转化', destination: '已精简移除，转为 32 个正反对比示例与报错诊所', reason: '当前版本专注直观学习与示例掌握' },
  { content: '入学诊断', disposition: '转化', destination: '已精简移除，转为八章直达导航与报错反查', reason: '降低入门门槛，按需即查即学' },
  { content: '搜索同义词表（254 组）', disposition: '转化', destination: '全局搜索别名索引', reason: '检索工具而非独立知识' },
  { content: '自动化工作流 auto-*', disposition: '转化', destination: '领域五/八的工作流节点', reason: '流程定义有价值，平台细节易变' },
  { content: '代码实验室/示例', disposition: '转化', destination: '模拟器与 32 个正反对比实战示例', reason: '示例服务于验证与理解' },
  // 单独放置 (4)
  { content: '经营工作台（竞品/CRM/周报月报）', disposition: '单独放置', destination: '商业运营视图工具区', reason: '用户经营数据工具，与静态知识分离' },
  { content: '阅读进度与本地收藏清单', disposition: '单独放置', destination: '浏览器本地轻量状态', reason: '零账号开箱即用' },
  { content: '原文三包 original/deep/p1（107 节）', disposition: '单独放置', destination: '原文与纵深阅读索引', reason: '历史文献与纵深阅读，避免强拆双口径' },
  { content: '百科速查/工具库索引', disposition: '单独放置', destination: '全局搜索与筛选视角', reason: '检索方式，不是组织方式' },
  // 舍弃 (9)
  { content: '职业矩阵', disposition: '舍弃', destination: '已舍弃（不留僵尸入口）', reason: '与一人公司主线弱相关，避免稀释定位' },
  { content: '生命周期八步/十二领域等旧结构', disposition: '舍弃', destination: '已舍弃，仅吸收映射关系', reason: '已被 Stage + 八领域取代，避免双口径' },
  { content: 'PRUNED 精简登记的 197 条', disposition: '舍弃', destination: '已舍弃，保留 successor 防死链', reason: '原体系已判定重复/过时' },
  { content: '条目 related 无向相关网原样呈现', disposition: '舍弃', destination: '已舍弃，转为七类有向关系', reason: '无类型弱相关会误导学习路径' },
  { content: '工具价格/平台规则具体数字固化', disposition: '舍弃', destination: '已舍弃，仅留判断与复核日期', reason: '半衰期以周计，固化即误导' },
  { content: '过期部署记录与旧口径', disposition: '舍弃', destination: '已舍弃', reason: '与现行版本不符，防止事实冲突' },
  { content: '重复 ID/自引用/死引用数据瑕疵', disposition: '舍弃', destination: '融合时清洗，不继承', reason: '数据瑕疵不是内容' },
  { content: '旧诊断维度与推荐规则', disposition: '舍弃', destination: '已舍弃，聚焦体系化图解呈现', reason: '减少多余门槛' },
  { content: '选修条目凑数呈现权重', disposition: '舍弃', destination: '降为节点附注', reason: '目录权重优先给主线核心内容' },
];

export const FUSION_COMPLETION = [
  { layer: '结构层', status: '已完成', detail: '子系统级 100% 有明确去向：融入 8 / 转化 12 / 单独放置 4 / 舍弃 9 均有记录。' },
  { layer: '节点层', status: '已完成', detail: '已补齐 7 个 P0/P1 新增提炼节点，标注来源并仅锚定经审计的真实知识 ID。' },
  { layer: '条目层', status: '已完成', detail: '431 条逐条唯一主领域归属可审计（628 − 197 = 431，未确证 0 条）。' },
  { layer: '功能层', status: '已完成', detail: '模板 32+23、八领域双图解手册+32 实战示例、报错诊所与六项目工作台均已落地。' },
];

export const FUSION_BATCHES: { no: number; title: string; status: '已完成' }[] = [
  { no: 1, title: '431 条逐条主领域索引（可审计清单）', status: '已完成' },
  { no: 2, title: '模板挂节点 + 32+23 全文与变量填充', status: '已完成' },
  { no: 3, title: '八领域双图解手册（交互流程 + 机制图解）+ 32 实战示例', status: '已完成' },
  { no: 4, title: '自动化工作流节点化 + 7 个 P0/P1 补写提炼节点', status: '已完成' },
  { no: 5, title: '经营工作台（竞品 / CRM / 周报 / 月报）与决策台账', status: '已完成' },
  { no: 6, title: '原文三包 107 小节索引 + 六大递进实战项目工作台', status: '已完成' },
];

export interface ProjectWorkbenchTask {
  title: string;
  step: number;
  knowledgeIds: string[];
}

export interface ProjectWorkbenchDef {
  no: number;
  name: string;
  domains: string;
  statusLabel: string;
  goal: string;
  specTemplate: string;
  decisions: { q: string; options: string; hint: string }[];
  tasks: ProjectWorkbenchTask[];
  evidence: string[];
  retroPrompts: string[];
}

export const PROJECT_WORKBENCH_DEFS: ProjectWorkbenchDef[] = [
  {
    no: 1,
    name: '静态网站与内容管理系统',
    domains: '领域一 / 二 / 四',
    statusLabel: '演练规划',
    goal: '跑通创造流程最小闭环：一个能公开访问的静态站 + 内容管理（Markdown 或轻量 CMS），从选题、规格、页面、部署到域名 HTTPS 全程留痕。',
    specTemplate:
      '产品名：\n目标读者与核心价值（一句话）：\n页面清单（首页/列表/详情/关于）：\n内容模型（标题/摘要/正文/标签/发布时间）：\n非目标（明确不做）：\n验收：手机与桌面可读、HTTPS 可访问、内容更新流程可复现',
    decisions: [
      { q: '内容存放：仓库 Markdown 还是 CMS 数据库？', options: 'Markdown+Git / 轻量 CMS / BaaS 表', hint: '更新频率低选 Markdown，版本即备份；多人编辑才上 CMS' },
      { q: '部署：静态托管还是自管服务器？', options: '静态托管 / 云服务器', hint: '静态站优先托管（免运维），自管只为练运维时选' },
      { q: '是否需要评论/订阅等动态功能？', options: '纯静态 / 第三方嵌入 / 自建后端', hint: '动态功能会把项目升级为全栈，先明确非目标' },
    ],
    tasks: [
      { title: '选题与读者验证：写一页选题卡并访谈 3 位目标读者', step: 1, knowledgeIds: ['pf-k-idea', 'pf-k-interview'] },
      { title: '写规格：页面清单、内容模型、非目标、验收标准', step: 2, knowledgeIds: ['pf-k-prd', 'd4-k3'] },
      { title: '信息架构与页面原型（移动优先）', step: 3, knowledgeIds: ['pf-k-ux', 'd5-k3'] },
      { title: '技术选型一页纸：框架、内容存放、部署方式与退出路径', step: 4, knowledgeIds: ['pf-k-tech', 'tool-23'] },
      { title: '实现站点：列表/详情/搜索或标签、四状态齐全', step: 5, knowledgeIds: ['pf-k-mvp', 'd5-k4'] },
      { title: '质量检查：链接有效性、移动溢出、无障碍基础', step: 6, knowledgeIds: ['pf-k-test', 'd8-k2'] },
      { title: '部署上线：域名、HTTPS、内容更新流程演练', step: 7, knowledgeIds: ['pf-k-launch', 'd9-k1'] },
    ],
    evidence: [
      '公开 URL 可访问且 HTTPS 证书有效',
      '新增一篇内容从编辑到上线全程可复现（记录步骤与耗时）',
      '手机宽度无横向溢出（截图证据）',
    ],
    retroPrompts: [
      '哪一步最耗时？是知识缺口还是工具问题？',
      '规格里哪条验收标准写得不可判定？如何改写？',
      '如果重做，内容存放与部署会换吗？为什么？',
    ],
  },
  {
    no: 2,
    name: '用户登录与数据管理 SaaS',
    domains: '领域四 / 七',
    statusLabel: '演练规划',
    goal: '带登录、权限与多租户隔离的数据管理 SaaS：注册登录、工作区、CRUD、越权防护与审计，验收核心是 A 不能读 B。',
    specTemplate:
      '产品名与目标用户：\n核心实体与归属（谁拥有、谁可见）：\n角色与权限矩阵（角色×操作）：\n认证方式（Session/Token/OAuth）：\n非目标：\n验收：越权实测通过、密码找回防枚举、审计日志可查',
    decisions: [
      { q: '认证：服务端 Session 还是 Token？', options: 'Session+HttpOnly Cookie / 短期 Token+Refresh / BaaS Auth', hint: '同域 Web 优先 Session 可撤销；多端选 Token 并设计轮换' },
      { q: '多租户隔离：共享表+归属字段还是独立库？', options: 'workspace_id 归属字段 / Schema 隔离 / 独立数据库', hint: '单人产品先归属字段+逐接口校验，量级到了再升级' },
      { q: '后端：BaaS 还是自建 API？', options: 'BaaS / 自建（FastAPI / Node）', hint: '权限规则复杂或要练后端选自建；BaaS 也要自己设计权限并实测' },
    ],
    tasks: [
      { title: '需求与权限矩阵：角色、实体归属、操作清单', step: 2, knowledgeIds: ['pf-k-prd', 'd6-k3'] },
      { title: '数据模型与 API 契约（含错误码矩阵）', step: 4, knowledgeIds: ['pf-k-data-api', 'd6-k1'] },
      { title: '实现注册/登录/找回与会话管理', step: 5, knowledgeIds: ['d6-k3', 'd6-k7'] },
      { title: '实现核心 CRUD + 列表筛选分页（服务端）', step: 5, knowledgeIds: ['pf-k-build', 'd5-k4'] },
      { title: '越权实测：普通账号改 ID 读他人数据必须被拒', step: 6, knowledgeIds: ['tr-10', 'mig-k-tenant-isolation'] },
      { title: '部署与备份：环境分离、数据库备份恢复演练', step: 7, knowledgeIds: ['pf-k-launch', 'd8-k6'] },
    ],
    evidence: [
      '越权实测报告（A 读 B 被拒的请求与响应）',
      '权限矩阵每格有对应测试或实测记录',
      '备份恢复到新实例并校验数据完整',
    ],
    retroPrompts: [
      '权限校验漏过哪一层？如何用测试防复发？',
      'Session/Token 选型现在看对吗？撤销路径演练过吗？',
      '哪条 API 契约在实现时被迫修改？规格为何没预见？',
    ],
  },
  {
    no: 3,
    name: '订单管理与业务自动化系统',
    domains: '领域二 / 四 / 五 / 六 / 七',
    statusLabel: '已设计（演练）',
    goal: '团长订单助手演练落地：接龙文本导入→AI 结构化解析→人工确认→金额计算→未付款名单，确定性逻辑与 AI 边界清晰。',
    specTemplate:
      '目标团长画像与痛点：\n导入格式（接龙文本样例脱敏）：\n解析字段与校验规则（商品/数量/金额/客户）：\n状态机（待确认/已确认/已付款/取消）：\n非目标：\n验收：golden 评测达标、金额零容忍复核、未付款名单准确',
    decisions: [
      { q: '解析：规则、AI 抽取还是混合？', options: '纯规则 / AI 抽取+规则复核 / AI 全包', hint: '推荐混合：AI 抽取、确定性代码算账定状态' },
      { q: '商品匹配：文本猜价还是商品主数据？', options: '商品库匹配+待确认队列 / 文本价格为准', hint: '价格以商品库为准，匹配不上人工确认，不自动猜价' },
      { q: '导入任务：同步还是后台队列？', options: '同步处理 / 数据库任务表 / 专用队列', hint: '先同步或任务表，量级与重试需求到了再升级队列' },
    ],
    tasks: [
      { title: '访谈与竞品：团长真实接龙格式与痛点排序', step: 1, knowledgeIds: ['pf-k-interview', 'pf-k-competitor'] },
      { title: '规格：字段、状态机、金额校验与异常边界', step: 2, knowledgeIds: ['pf-k-prd', 'd4-k3'] },
      { title: '数据模型：商品/客户/订单/订单行快照', step: 4, knowledgeIds: ['d6-k2', 'pf-k-data-api'] },
      { title: '导入与解析管线：脱敏样本、结构化输出、人工确认队列', step: 5, knowledgeIds: ['d7-k3', 'd6-k6'] },
      { title: '金额计算与未付款识别（确定性代码）', step: 5, knowledgeIds: ['pf-k-build', 'd5-k4'] },
      { title: 'golden 评测集与回归门禁', step: 6, knowledgeIds: ['gh-k-golden-tasks', 'd7-k7'] },
      { title: '部署上线与催付通知限频', step: 7, knowledgeIds: ['pf-k-launch', 'q-k-notifications'] },
    ],
    evidence: [
      'golden 评测报告（字段级指标，金额错误率单独成行）',
      '商品改价后历史订单金额不变（快照验证）',
      '未付款名单与订单数据对账一致',
    ],
    retroPrompts: [
      '解析错误主要来自哪类格式？样本池补了吗？',
      'AI 与确定性逻辑的边界划对了吗？',
      '人工确认队列的通过率说明什么？',
    ],
  },
  {
    no: 4,
    name: 'AI 知识库与 RAG 应用',
    domains: '领域六',
    statusLabel: '演练规划',
    goal: 'AI 知识库与 RAG 应用：文档解析、切块、混合检索、引用溯源与评测，权限隔离先于检索，成本可控。',
    specTemplate:
      '知识来源与更新方式：\n用户与权限边界（谁能查什么）：\n切块与检索策略（向量/关键词/混合）：\n引用与拒答规则（无依据时怎么办）：\n成本上限（单次/月度）：\n验收：评测集召回与引用准确率、越权检索为 0',
    decisions: [
      { q: '检索：纯向量、纯关键词还是混合+重排？', options: '向量 / BM25 / 混合+重排', hint: '专有名词与编号靠关键词，语义靠向量，生产常用混合' },
      { q: '权限隔离：检索前过滤还是检索后过滤？', options: '入库带归属+检索前过滤 / 检索后过滤', hint: '必须检索前过滤，检索后过滤会泄露存在性与片段' },
      { q: '向量存储：pgvector 还是专用向量库？', options: 'pgvector / 专用向量库 / BaaS', hint: '已有 Postgres 先 pgvector，减少一套运维' },
    ],
    tasks: [
      { title: '规格：知识来源、权限边界、引用与拒答规则', step: 2, knowledgeIds: ['pf-k-prd', 'd7-k3'] },
      { title: '数据管线：解析、清洗、切块、Embedding 入库', step: 5, knowledgeIds: ['d7-k1', 'd7-k2'] },
      { title: '混合检索与重排，引用片段可溯源', step: 5, knowledgeIds: ['d7-k3', 'pf-k-build'] },
      { title: '评测集：召回率、引用准确率、拒答正确率', step: 6, knowledgeIds: ['u26-k-private-eval', 'gh-k-golden-tasks'] },
      { title: '成本与限额：单次成本账、缓存、降级路径', step: 6, knowledgeIds: ['sc-cost', 'd9-k4'] },
      { title: '部署与知识更新流程（增量索引）', step: 7, knowledgeIds: ['pf-k-launch', 'd9-k1'] },
    ],
    evidence: [
      '评测报告（召回/引用/拒答三指标）',
      '越权检索实测：无权限文档片段零泄露',
      '单次问答成本账与月度上限告警',
    ],
    retroPrompts: [
      '切块策略对召回的影响有数据吗？',
      '拒答规则误拒/漏拒各多少？',
      '知识更新后旧索引如何失效？',
    ],
  },
  {
    no: 5,
    name: 'AI Agent 工作流系统',
    domains: '领域五 / 六',
    statusLabel: '演练规划',
    goal: 'AI Agent 工作流系统：多智能体分工、工具调用、刹车与授权、人机协同控制，危险动作永远人工批准。',
    specTemplate:
      '工作流目标与触发条件：\n角色分工（规划/执行/审查）：\n工具清单与权限分级（只读/可写/危险）：\n人工关口（哪些动作必须批准）：\n预算与步数上限：\n验收：轨迹可回放、越权工具调用被拒、失败可恢复',
    decisions: [
      { q: '编排：单 Agent+工具还是多智能体？', options: '单 Agent / 多智能体分工', hint: '先单 Agent 跑通，多智能体只在分工收益明确时引入' },
      { q: '上下文：全量历史还是摘要+检索？', options: '全量 / 摘要压缩 / 检索注入', hint: '长任务必须压缩与检索，否则成本与漂移失控' },
      { q: '授权模型：白名单工具还是逐次审批？', options: '只读白名单自动 / 可写逐次审批 / 全自动', hint: '危险动作逐次审批是底线，全自动只限只读' },
    ],
    tasks: [
      { title: '规格：角色、工具权限分级、人工关口、预算上限', step: 2, knowledgeIds: ['pf-k-prd', 'gh-k-spec-three'] },
      { title: '上下文工程：规则文件、任务拆解、状态管理', step: 4, knowledgeIds: ['gh-k-code-context', 'pf-k-tech'] },
      { title: '实现工具调用与轨迹记录（可回放）', step: 5, knowledgeIds: ['d7-k7', 'pf-k-build'] },
      { title: '刹车与授权：危险动作拦截、步数/预算上限', step: 6, knowledgeIds: ['d8-k5', 'd9-k5'] },
      { title: '评测：golden tasks 成功率与失败分类', step: 6, knowledgeIds: ['gh-k-golden-tasks', 'gh-k-browser-verify'] },
      { title: '上线运行：监控、告警、人工接管路径', step: 7, knowledgeIds: ['pf-k-launch', 'd8-k7'] },
    ],
    evidence: [
      '一次完整运行轨迹可回放（每步工具与参数）',
      '危险动作被拦截等待授权的实测记录',
      'golden tasks 成功率报告与失败分类',
    ],
    retroPrompts: [
      'Agent 最常见的失败模式是什么？护栏补在哪？',
      '多智能体分工的收益有数据支撑吗？',
      '预算上限触发过吗？降级路径对吗？',
    ],
  },
  {
    no: 6,
    name: '带支付、权限、监控的完整 SaaS',
    domains: '八领域综合',
    statusLabel: '演练规划',
    goal: '完整 SaaS：支付订阅、权限体系、监控告警、双部署方案与持续运营，把前五个项目的能力合成可收费产品。',
    specTemplate:
      '产品与定价（套餐/权益矩阵）：\n支付与订阅（渠道/回调/退款/权益回收）：\n权限与多租户：\n部署方案（托管/自管双方案与切换条件）：\n运营指标与告警：\n验收：付款到权益全链路、回滚演练、成本账',
    decisions: [
      { q: '收费模式：订阅、买断还是用量？', options: '订阅 / 买断+维护 / 用量计费', hint: '与成本结构匹配：有持续模型/服务器成本优先订阅或用量' },
      { q: '支付渠道：国内支付、海外 MoR 还是双通道？', options: '微信/支付宝 / MoR / 双通道', hint: '看目标用户与合规，回调验签幂等是共同底线' },
      { q: '部署：托管优先还是自管优先？', options: '托管 / 自管 / 双方案', hint: '先托管验证收入，自管方案写好切换条件与演练' },
    ],
    tasks: [
      { title: '定价与权益矩阵、收款路径决策', step: 2, knowledgeIds: ['pf-k-pricing', 'pf-k-payment'] },
      { title: '支付集成：下单、回调验签幂等、权益开通与回收', step: 5, knowledgeIds: ['pf-k-payment', 'tr-6'] },
      { title: '权限与多租户全量实测', step: 6, knowledgeIds: ['mig-k-tenant-isolation', 'tr-10'] },
      { title: '监控告警、备份恢复、版本回滚演练', step: 7, knowledgeIds: ['d8-k6', 'd8-k7'] },
      { title: '增长与数据：埋点、漏斗、报表口径', step: 8, knowledgeIds: ['pf-k-growth', 'pf-k-analytics'] },
      { title: '运营迭代：客服分级、退款流程、月度成本账', step: 9, knowledgeIds: ['pf-k-support', 'pf-tr-refund-dispute'] },
      { title: '规模化/关停决策复盘', step: 10, knowledgeIds: ['d9-k4', 'd10-k3'] },
    ],
    evidence: [
      '付款→回调→权益开通全链路演练（含重复回调）',
      '版本回滚演练记录（数据兼容验证）',
      '月度成本账与单用户成本、预算告警',
    ],
    retroPrompts: [
      '单位经济成立吗？哪项成本最不可控？',
      '双部署方案切换条件触发过吗？',
      '继续、转向还是关停？依据是什么数据？',
    ],
  },
];

export function buildProjectAiPackMarkdown(def: ProjectWorkbenchDef, specDraft: string): string {
  const lines = [
    `# AI 任务包 · 实战项目 ${def.no}「${def.name}」`,
    '',
    '> 用途：粘贴给任意 AI 编程智能体执行。由全景图按规格驱动 + 上下文工程生成，属于提示材料生成，非真实 AI 调用结果。未完成部分为演练规划。',
    '',
    '## 1. 规格（做什么）',
    `- 项目目标：${def.goal}`,
    `- 覆盖领域：${def.domains}`,
    '',
    '### 我的规格草稿',
    specDraft.trim()
      ? specDraft.trim()
      : '（尚未填写——请先依据下方模板逐项澄清需求，再开始修改代码）',
    '',
    '### 规格模板',
    def.specTemplate,
    '',
    '## 2. 上下文（分步任务与知识锚）',
    ...def.tasks.map(
      (t, i) =>
        `${i + 1}. [全景第 ${t.step} 步] ${t.title}（真实条目锚点：${t.knowledgeIds.join('、')}）`
    ),
    '',
    '## 3. 架构决策（先决策后编码）',
    ...def.decisions.map((d) => `- ${d.q} 选项：${d.options}。提示：${d.hint}`),
    '',
    '## 4. 工程约束',
    '- 按任务顺序小步推进；规格不明确处先提问，不要猜测。',
    '- 金额以分（整数）存储与计算；权限在服务端逐接口校验；密钥仅走环境变量。',
    '- AI 只做文本理解与抽取，确定性算账/状态机/权益开通由代码实现并测试。',
    '- 删除数据、外发、付款、生产配置变更等危险动作必须停下来等待人工授权。',
    '',
    '## 5. 验收证据（逐条自证）',
    ...def.evidence.map((e) => `- [ ] ${e}`),
    '- [ ] 验证证据可独立复核（测试输出 / 截图 / 日志 / 对账记录）',
    '',
    '## 6. 禁止事项',
    '- 禁止把演练/假设数据写成真实营收或用户数据；禁止编造知识条目 ID。',
    '- 禁止跳过质量门直接发布；禁止 AI 自生成、自测试、自判断即宣称合格。',
    '',
    '## 7. 交付格式',
    '1. 决策记录  2. 变更清单  3. 验收逐条证据  4. 复盘要点与未解决风险',
  ];
  return lines.join('\n');
}

// 72 题 → 八大领域结业测评映射（对齐 AIVibeCode1/server/src/actions.ts）
export const EXAM_STAGE_DOMAINS: Record<number, number[]> = {
  0: [1, 5],
  1: [4, 1],
  2: [4, 3],
  3: [4, 3, 7],
  4: [4, 3, 6],
  5: [6],
  6: [8],
  7: [7, 5],
  8: [6, 5],
  9: [8, 7],
};

export const EXAM_ITEM_DOMAINS: Record<string, number[]> = {
  'mig-sc-spec-guardrail': [2, 5],
  'mig-sc-state-machine': [2, 4],
  'mig-sc-rag-isolation': [6, 7],
  'mig-sc-agent-react': [5, 6],
};

export const EXAM_SIZE = 10;
export const EXAM_PASS_RATIO = 0.7;
