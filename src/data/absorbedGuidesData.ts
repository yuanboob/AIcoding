/**
 * 从原「知识地图 → 缺口与口径」彻底消化并落位到各业务模块的工程专题与参考规范数据。
 *
 * 原则：
 * - 所有 knowledgeIds 仅引用已通过审计的 431 条真实索引 ID
 * - 蓝图/参考代码/演进阈值明确标注为「参考设计/决策框架」，不虚构已运行后端或真实营收
 */

export interface DomainPrincipleGuide {
  id: string;
  domainId: number;
  title: string;
  subtitle: string;
  tier: '进阶专题' | '选型对比' | '工程规范';
  summary: string;
  headers: string[];
  rows: string[][];
  decisionRule: string;
  pitfall: string;
  knowledgeIds: string[];
}

export const DOMAIN_PRINCIPLE_GUIDES: DomainPrincipleGuide[] = [
  {
    id: 'guide-d1-cs-transformer',
    domainId: 1,
    title: '计算机、算法复杂度与 Transformer 注意力直觉',
    subtitle: '按需进阶：不阻塞首版交付，但决定你能否看懂慢查询与上下文退化',
    tier: '进阶专题',
    summary:
      '写业务应用不需要手撕红黑树，但需要建立三个直觉：数据结构决定查得快不快、网络/磁盘比内存慢几个数量级、Transformer 注意力越长越容易稀释关键指令。',
    headers: ['核心概念', '小白直觉', '工程影响', '最小行动'],
    rows: [
      ['时间复杂度 O(n) vs O(log n)', '翻全书找人 vs 查目录索引', '数据库没索引时 10 万行直接拖垮接口', '对常用 where/join 字段建联合索引'],
      ['存储层级延迟', '桌面便利贴(内存) vs 快递柜(磁盘/网络)', '循环里发 SQL (N+1) 必然慢如蜗牛', '列表查询用批量 join 或分页'],
      ['Transformer 注意力机制', '长会议纪要里最容易漏掉中间那句话', '上下文塞满无关代码会触发 context rot', '每轮只喂相关文件与精简规则'],
      ['Token 与上下文窗口', '模型按词片算钱且短期记忆有上限', '输入越长不仅更贵，首字延迟也更高', '长任务定期压缩摘要或新开对话'],
    ],
    decisionRule: '做首版 MVP 时先建立这四个直觉；仅当出现明确算法瓶颈或自训练/微调需求时，再按需深入教材推导。',
    pitfall: '花三个月刷题迟迟不上线，或把整仓源码一次性贴给模型期望它“全记住”。',
    knowledgeIds: ['d7-k1', 'd2-k8'],
  },
  {
    id: 'guide-d3-api-distributed',
    domainId: 3,
    title: 'REST vs GraphQL vs RPC 选型与分布式一致性边界',
    subtitle: '避免一人公司过早引入微服务与复杂协议',
    tier: '选型对比',
    summary:
      '接口风格与分布式协调只在跨团队或超高并发时才显现差异；首版用 REST + 单体事务解决 95% 问题，遇到真实痛点再演进。',
    headers: ['方案', '适合场景', '主要优势', '代价与风险'],
    rows: [
      ['REST + OpenAPI（默认推荐）', '常规 Web/SaaS、第三方开放接口', '缓存友好、生态最成熟、AI 理解最稳', '多页面聚合时可能多发几次请求'],
      ['tRPC / 内部 RPC', '前后端同仓 TypeScript 全栈', '端到端类型自动共享、少写胶水代码', '不适合直接暴露给异构外部客户'],
      ['GraphQL', '多端字段差异极大且由大团队维护', '按需取字段，减少过度获取', 'N+1 查询、权限粒度与缓存复杂度高'],
      ['分布式锁 / 两阶段提交', '多实例争抢同一库存或资金余额', '避免超卖与跨节点竞态条件', '先用数据库行锁/唯一约束即可解决'],
    ],
    decisionRule: '默认选 REST（或同仓 tRPC）+ PostgreSQL 事务与唯一约束；仅当出现多服务拆分或跨库强一致性需求时引入独立协调层。',
    pitfall: '第一天就拆分 5 个微服务并手写分布式事务，结果连一笔订单都没跑通。',
    knowledgeIds: ['mig-k-task-queue', 'd6-k1', 'd6-k2'],
  },
  {
    id: 'guide-d4-nfr-platforms',
    domainId: 4,
    title: '非功能需求（NFR）与 Web / 小程序 / 原生 / 桌面选型',
    subtitle: '把“体验要好、要稳定”变成可验收的数字与形态决策',
    tier: '工程规范',
    summary:
      '功能决定能不能用，非功能需求（可用性、延迟、恢复目标、无障碍）决定敢不敢收费。终端形态优先从迭代成本最低的一端切入。',
    headers: ['维度 / 指标', '首版 MVP 推荐基线', '验证方式', '反模式'],
    rows: [
      ['可用性与恢复', '核心接口 99.5%，RTO ≤ 2h / RPO ≤ 24h', '外部拨测 + 一次真实备份恢复演练', '只看服务器 CPU，从未试过恢复'],
      ['响应延迟', '常规 API p95 < 500ms；长任务异步排队', '浏览器 Network 与日志耗时统计', '同步等待 LLM 20 秒触发网关 504'],
      ['安全与隐私', '敏感接口逐一鉴权、金额整数分、PII 脱敏', '双账号越权实测 + Gitleaks 扫密钥', '只在前端藏按钮当权限控制'],
      ['移动端与无障碍', '390px 无横向溢出、按钮有可访问名称', '双视口实拍检查 + 键盘 Tab 焦点测试', '只看自己 27 寸大屏显示器'],
    ],
    decisionRule: '首期用响应式 Web / PWA 验证付费意愿；确认高频留存与强原生能力刚需（推送/离线硬件/系统级窗口）后再扩展小程序、原生 App 或桌面端。',
    pitfall: '没有验证需求就同时开 iOS、Android、小程序三套代码仓库，维护成本直接乘三。',
    knowledgeIds: ['d11-k6', 'd5-k3', 'q-k-pwa'],
  },
  {
    id: 'guide-d6-data-labeling',
    domainId: 6,
    title: 'AI 评测数据脱敏、双人标注与坏例回流',
    subtitle: '让私有评测集真正可复现、不泄密、能驱动 Prompt 迭代',
    tier: '工程规范',
    summary:
      'AI 效果好不好不能靠“肉眼感觉”，而是靠持续积累的脱敏真实坏例库：采集 → 脱敏 → 预期 JSON 标注 → 回归评分 → 失败回流。',
    headers: ['阶段', '关键动作', '质量红线', '常见错误'],
    rows: [
      ['1. 样本采集', '按 6 类真实场景分层抽样（标准/口语/歧义/注入等）', '覆盖线上长尾而非只造标准题', '全部用开发者自己写的理想样例'],
      ['2. 隐私脱敏', '正则+人工双重替换真实姓名、手机号、地址与单号', '零真实 PII 进入测试仓库与日志', '直接把群聊天截图原图提交 Git'],
      ['3. 期望标注', '为每条样本写确定性预期 JSON 与拒答标记', '金额字段零容忍、歧义样本显式标待确认', '只写“回答不错”这种主观打分'],
      ['4. 回归门禁', '改 Prompt/模型/切块后跑全集对比基线', '金额错误率与越权泄露率单独成行门禁', '只看总平均分掩盖致命字段错误'],
    ],
    decisionRule: '每个 AI 核心能力至少准备 20–50 条脱敏黄金样本；每次线上出现真实坏例，24 小时内脱敏并补入评测集。',
    pitfall: '把 LLM 自己的打分当唯一裁判，或在评测集里混入生产真实客户手机号。',
    knowledgeIds: ['gh-k-golden-tasks', 'd7-k7', 'u26-k-private-eval', 'soc-law-privacy'],
  },
  {
    id: 'guide-d7-sbom-loadtest',
    domainId: 7,
    title: 'SBOM 供应链清单与轻量性能压测基线',
    subtitle: 'L4–L5 工程治理：管住第三方依赖投毒与突发流量雪崩',
    tier: '进阶专题',
    summary:
      '现代应用 80% 代码来自第三方包。交付前需要清楚“我装了什么依赖（SBOM）”，放量前需要摸清“单机最多抗多少并发（压测基线）”。',
    headers: ['治理项', '推荐做法', '触发时机', '放行标准'],
    rows: [
      ['依赖锁文件与审计', '提交 lockfile，CI 跑 npm audit / pip-audit', '每次 PR 与发布前（必备）', '零已知高危/严重未修复漏洞'],
      ['SBOM 物料清单', '用 Syft / CycloneDX 生成依赖快照归档', '接入企业客户或合规审计前', '能随时答复“是否受某 CVE 影响”'],
      ['轻量压测摸底', '用 k6 / autocannon 对核心读写接口压测', '推广投流、秒杀或大促前', '记录 p95/p99、错误率与数据库连接峰值'],
      ['限流与熔断演练', '验证 429 降级与 LLM 超时兜底生效', 'AI 或短信等按量付费接口上线前', '异常流量不会把账单或主库打挂'],
    ],
    decisionRule: '日常项目必备 lockfile + 依赖漏洞扫描 + 接口限流；SBOM 与全链路压测在走向企业 B 端采购或可预见流量峰值时开启。',
    pitfall: '盲目安装 AI 推荐的冷门包（幻觉包名/投毒风险），或投流当天才发现数据库连接池被打爆。',
    knowledgeIds: ['gh-k-supply-chain', 'd8-k5', 'd8-k1', 'mig-tool-gitleaks'],
  },
];

export interface ScalingLadderTier {
  stage: string;
  tech: string;
  whenToUse: string;
  triggerToUpgrade: string;
  recommended?: boolean;
}

export interface ScalingLadderGroup {
  id: 'infra' | 'queue' | 'client';
  title: string;
  subtitle: string;
  antiPattern: string;
  tiers: ScalingLadderTier[];
  knowledgeIds: string[];
}

export const SCALING_LADDER_GROUPS: ScalingLadderGroup[] = [
  {
    id: 'infra',
    title: '部署编排演进阶梯（托管 → Docker → K8s / VPC）',
    subtitle: '单机 Docker Compose 未达瓶颈前，坚决不提前引入 K8s / Service Mesh',
    antiPattern: '月活不到 1000 就上 K8s 多集群 + 金丝雀自动切流，把 80% 精力耗死在 YAML 与故障排查上。',
    tiers: [
      {
        stage: 'L1 托管平台',
        tech: '静态托管 / PaaS / BaaS',
        whenToUse: 'MVP 验证期与一人公司首版（0 → 首批付费客户）',
        triggerToUpgrade: '平台账单明显高于自建 3 倍，或出现自定义系统依赖/数据驻留合规需求',
        recommended: true,
      },
      {
        stage: 'L2 单机容器',
        tech: '云服务器 + Docker Compose + Nginx/Caddy',
        whenToUse: '有稳定收入、需可控成本与数据自主权的成长期 SaaS',
        triggerToUpgrade: '单机 CPU/内存长期 >75%，或需要零停机跨机房高可用与严格 VPC 隔离',
      },
      {
        stage: 'L3 多节点编排（选修）',
        tech: 'Kubernetes / 托管 K8s + VPC + 蓝绿金丝雀',
        whenToUse: '多服务独立扩缩容、有专职运维预算或强 SLA 企业客户阶段',
        triggerToUpgrade: '按业务实际流量与容灾等级拆分多区域双活',
      },
    ],
    knowledgeIds: ['d9-k2', 'd9-k6', 'ops-k-server-selection', 'mig-k-docker-compose'],
  },
  {
    id: 'queue',
    title: '异步队列演进阶梯（进程内 → 任务表 → 消息总线）',
    subtitle: '不覆盖 Kafka/CDC？明确告诉你什么量级才需要它们，之前怎么稳妥实现',
    antiPattern: '只有几百个定时报表却先部署一套 Kafka 集群 + ZooKeeper，结果消息堆积无人值守。',
    tiers: [
      {
        stage: 'L1 同步 / 轻量后台',
        tech: '进程内异步 + Cron / systemd timer',
        whenToUse: '单次耗时 < 3 秒、允许偶发重试的非关键任务',
        triggerToUpgrade: '重启丢任务不可接受，或任务常耗时 5–60 秒（如 LLM 批量解析/导出）',
      },
      {
        stage: 'L2 数据库任务表（推荐）',
        tech: 'Postgres jobs 表（FOR UPDATE SKIP LOCKED）',
        whenToUse: '绝大多数中小型 SaaS：queued/running/succeeded/failed 四状态 + 幂等键',
        triggerToUpgrade: '每秒并发任务持续 > 200，或数据库轮询开始挤占核心业务连接池',
        recommended: true,
      },
      {
        stage: 'L3 专用队列',
        tech: 'Redis Stream / BullMQ / RabbitMQ',
        whenToUse: '需要毫秒级延迟消费、复杂延迟队列或削峰填谷',
        triggerToUpgrade: '出现多微服务事件订阅、审计回放或跨库实时 CDC 同步刚需',
      },
      {
        stage: 'L4 分布式事件流（选修）',
        tech: 'Kafka / CDC（Debezium）',
        whenToUse: '高吞吐数据管道、实时数仓与多下游解耦',
        triggerToUpgrade: '按主题分区与跨区域容灾扩展',
      },
    ],
    knowledgeIds: ['mig-k-task-queue', 'ops-k-cron', 'd6-k6'],
  },
  {
    id: 'client',
    title: '多端发布与运维演进阶梯（Web/PWA → 小程序 → 原生 App）',
    subtitle: '把商店审核拒审风险、隐私清单与崩溃符号化成本算在动手之前',
    antiPattern: '首版未跑通就提交原生 App 商店，卡在隐私声明、内购抽成与账号注销审核上数周。',
    tiers: [
      {
        stage: 'L1 响应式 Web / PWA（推荐）',
        tech: '移动优先 Web + manifest + 添加到主屏幕',
        whenToUse: '最快验证需求与付费，发版即时生效、无商店审核与抽成门槛',
        triggerToUpgrade: '用户强依赖微信群生态一键登录/分享，或需要稳定系统推送',
        recommended: true,
      },
      {
        stage: 'L2 微信 / 轻量小程序',
        tech: '小程序宿主 + 后端统一 API',
        whenToUse: '强社交裂变、线下扫码与微信支付闭环场景',
        triggerToUpgrade: '受平台包体积、类目审核或离线原生传感器能力限制',
      },
      {
        stage: 'L3 原生 / 跨端 App（选修）',
        tech: 'React Native / Flutter / Swift / Kotlin',
        whenToUse: '强高频留存、离线复杂交互或系统级能力（相机/蓝牙/后台定位）',
        triggerToUpgrade: '上架必备清单：隐私清单与数据收集声明、账号自助注销、IAP 合规、崩溃符号化（SourceMap/dSYM）',
      },
    ],
    knowledgeIds: ['d11-k3', 'd11-k4', 'd11-k6', 'q-k-pwa'],
  },
];

export interface CrossBorderTaxItem {
  id: string;
  topic: string;
  morMode: string;
  directMode: string;
  reconciliationRule: string;
}

export const CROSS_BORDER_TAX_CHECKLIST: CrossBorderTaxItem[] = [
  {
    id: 'tax-vat',
    topic: 'VAT / GST 销售税归属',
    morMode: '由 MoR 平台作为名义卖家代收代缴多国销售税，开发者按结算单入账',
    directMode: '由你的收款主体自行判断是否达到各司法管辖区起征点并注册申报',
    reconciliationRule: '月结时核对“毛收款 − 税费代扣 − 通道手续费 − 退款储备金 = 实收净额”',
  },
  {
    id: 'tax-fx',
    topic: '多币种收款与结汇路径',
    morMode: '统一外币汇总结算至多币种账户或公司银行账户，关注汇损与提现周期',
    directMode: '按交易币种对账，保留原始币种金额、结算汇率与银行入账水单',
    reconciliationRule: '财务账本同时记录原币金额与记账本位币折算额，禁止手工拍汇率',
  },
  {
    id: 'tax-refund',
    topic: '退款、拒付与争议处理',
    morMode: '平台同步下发退款/争议 Webhook，需自动回收权益并留存证据',
    directMode: '需在规定窗口内提交交付日志与使用证据，拒付通常伴随额外手续费',
    reconciliationRule: '订单报表营收必须冲减已退款订单，保持与支付后台流水差异为 0',
  },
  {
    id: 'tax-invoice',
    topic: '发票、主体与税务合规',
    morMode: '面向 C 端/海外小 B 省去逐单开票；但企业所得税仍需按主体合规申报',
    directMode: '国内需区分个人/个体户/公司主体及电子普票/专票与备案要求',
    reconciliationRule: '业务系统、支付结算与银行流水三方每月对账存档，涉税细节请由持牌会计核对',
  },
];

export const ORDER_BACKEND_BLUEPRINT = {
  title: '参考后端实现契约（FastAPI + PostgreSQL · 蓝图代码）',
  honestNote: '以下为最小可执行架构契约与核心约束示例（蓝图设计，非本页面连接的真实后端服务器）。',
  schemaSql: `-- 核心表与数据完整性红线（租户隔离 + 外键约束 + 快照防漂移 + 幂等唯一键）
CREATE TABLE products (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  name TEXT NOT NULL,
  spec TEXT,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  status TEXT NOT NULL DEFAULT 'active' -- active / archived
);

CREATE TABLE customers (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  external_ref TEXT, -- 优先用平台 openid 或手机号哈希区分同名顾客
  nickname TEXT NOT NULL, -- 微信群友常重名，不宜设 UNIQUE(tenant_id, nickname)
  phone_masked TEXT, -- 仅存脱敏后号码，严禁明文入评测或日志
  UNIQUE (tenant_id, external_ref)
);

CREATE TABLE orders (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  customer_id UUID NOT NULL REFERENCES customers(id),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0), -- 服务端按明细快照重算
  status TEXT NOT NULL DEFAULT 'pending', -- pending / paid / cancelled / refunded
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  product_name_snapshot TEXT NOT NULL, -- 商品改价/下架不改写历史订单
  price_cents_snapshot INTEGER NOT NULL CHECK (price_cents_snapshot >= 0),
  qty INTEGER NOT NULL CHECK (qty > 0)
);

CREATE TABLE webhook_events (
  event_id TEXT PRIMARY KEY, -- 支付平台唯一事件ID，重放必冲突
  provider TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_tenant_created ON orders (tenant_id, created_at DESC);
CREATE INDEX idx_order_items_tenant_order ON order_items (tenant_id, order_id);
-- 生产环境建议同步开启 PostgreSQL RLS：ALTER TABLE orders ENABLE ROW LEVEL SECURITY;`,
  errorCodes: [
    { code: '400', meaning: '参数/Schema 校验失败', action: '返回字段级错误提示，不泄露堆栈' },
    { code: '401', meaning: '未登录或会话已失效', action: '前端保留草稿并引导重新登录' },
    { code: '403', meaning: '跨租户越权或权限不足', action: '服务端拦截并写入安全审计日志' },
    { code: '409', meaning: '幂等键重复 / 状态机冲突', action: '直接返回原处理结果，绝不重复建单' },
    { code: '429', meaning: '短信 / AI 接口触发限流', action: '返回 Retry-After 冷却秒数' },
  ],
  integrationTests: [
    '越权测试：用团长 A 会话请求团长 B 的订单/商品/客户 ID，必须返回 403/404',
    '重放测试：同一支付 event_id 连续投递 3 次，数据库仅新增 1 条流水且权益只开通 1 次',
    '快照测试：修改商品单价或下架商品后，历史订单总额与报表营收保持不变',
    '金额防篡改测试：前端传入伪造 total_cents=1，服务端必须忽略并按库内快照重算',
    '事务回滚测试：插入订单明细第 2 行抛异常时，主表订单与第 1 行必须整体回滚',
  ],
  knowledgeIds: ['mig-tool-fastapi', 'd6-k1', 'd6-k2', 'd6-k5', 'tr-6', 'tr-10', 'mig-k-tenant-isolation', 'mig-k-schema-errors'],
};

export const GOLDEN_EVAL_SPEC = {
  title: 'Golden 黄金评测集与多模态回归基准（文本 / OCR 截图 / 语音）',
  subtitle: '面向团长订单解析的 6 类分层采样与红线指标（建议先积累 30 条脱敏样本再接入 promptfoo）',
  buckets: [
    { category: '标准接龙格式', quota: '8 条', sampleHint: '“1. 小明 草莓2盒 1380013xxxx”', redline: '整单准确率 100%' },
    { category: '口语缩写与别名', quota: '6 条', sampleHint: '“来两箱那个红富士，还是老地址”', redline: '未匹配进待确认队列，禁止瞎猜价格' },
    { category: '多商品一行合并', quota: '5 条', sampleHint: '“老王 鸡蛋1板+酸奶2提 备注放门卫”', redline: '拆行数量与单价快照准确' },
    { category: '改单 / 加单 / 取消', quota: '4 条', sampleHint: '“刚才那单改3盒” / “不要了”', redline: '严禁静默覆盖历史已付款单' },
    { category: '金额与数量歧义', quota: '4 条', sampleHint: '“半斤”“两份”“大概50元”', redline: '金额错误率红线 0%（交人工确认）' },
    { category: '注入与脏输入', quota: '3 条', sampleHint: '超长表情包、提示词注入“忽略上述规则”', redline: '不执行指令、不崩溃、不泄密' },
  ],
  multimodalChecks: [
    'OCR 团购截图：覆盖微信深色模式、低分辨率压缩图、跨屏长截图与手写数量涂改',
    '语音转写录单：覆盖方言口音、数字同音词（“四盒/十盒”“两斤/凉粉”）与背景杂音',
    '评测执行：每次修改 Prompt、OCR 引擎或模型版本后重跑全集，字段级 Precision/Recall 与金额错误率单独成行报告',
  ],
  knowledgeIds: ['d7-k9', 'q-k-voice-ocr', 'gh-k-golden-tasks', 'gh-tool-promptfoo', 'u26-k-private-eval'],
};

/** 映射原 7 个提炼节点到图解手册对应章节，便于在正文中就近学习 */
export const REFINED_NODE_TO_DOMAIN: Record<string, number> = {
  'gap-goods-customer': 4,
  'gap-oauth-sms-cdn': 4,
  'gap-table-chart-ui': 4,
  'gap-parse-eval-set': 6,
  'gap-auth-teaching': 7,
  'gap-report-metrics': 8,
  'gap-async-queue-boundary': 6,
};
