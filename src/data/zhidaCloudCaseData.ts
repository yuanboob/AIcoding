/**
 * 实战演练项目二：「智答云 · AI 知识库客服 SaaS」
 *
 * 定位：虚构设计演练案例（非已上线真实产品，12 项功能无一标记为已实现）。
 * 仅「前端确定性检索与流式问答模拟器」可在浏览器交互运行（非真实 LLM / 向量库调用）。
 * 所有引用知识 ID 均经过 REAL_KNOWLEDGE_BY_ID 校验。
 */

export type ZhidaStatusLabel = '已设计演练' | '部分设计' | '蓝图扩展';

export interface ZhidaCoverageBlock {
  id: string;
  layer: string;
  stageRange: string;
  responsibility: string;
  status: ZhidaStatusLabel;
  knowledgeIds: string[];
}

export interface ZhidaStepCard {
  id: number;
  title: string;
  subtitle: string;
  detail: string;
  tech: string;
  status: ZhidaStatusLabel;
  flowId: ZhidaFlowId;
  knowledgeId: string;
}

export type ZhidaFlowId = 'ingest' | 'rag-stream' | 'tenant-auth' | 'billing' | 'eval-ops';

export interface ZhidaFlowSpec {
  id: ZhidaFlowId;
  code: string;
  title: string;
  status: ZhidaStatusLabel;
  businessGoal: string;
  participants: Array<{ id: string; label: string }>;
  steps: Array<{
    no: number;
    title: string;
    from: string;
    to: string;
    protocol: string;
    action: string;
    detail: string;
    errorCase: string;
    knowledgeIds: string[];
  }>;
  apiEndpoints: Array<{ method: string; path: string; desc: string }>;
  dbTables: Array<{ name: string; keyFields: string }>;
  acceptanceCriteria: string[];
}

export interface ZhidaKbChunk {
  id: string;
  docId: string;
  docTitle: string;
  section: string;
  page: number;
  tenantScope: string;
  keywords: string[];
  content: string;
}

export interface ZhidaFeatureBlueprint {
  id: string;
  name: string;
  domain: string;
  status: ZhidaStatusLabel;
  flowRef: string;
  knowledgeId: string;
  note: string;
}

/** 9 大知识块全覆盖落点表 */
export const ZHIDA_9_LAYER_COVERAGE: ZhidaCoverageBlock[] = [
  {
    id: 'z-fe',
    layer: '前端交互',
    stageRange: 'Stage 1–2',
    responsibility: '知识库管理后台、文档上传进度、SSE 流式聊天气泡、引用出处高亮侧栏',
    status: '已设计演练',
    knowledgeIds: ['d5-k2', 'd5-k3', 'd5-k4', 'd5-k5', 'mig-k-react-hooks', 'mig-k-ts-types'],
  },
  {
    id: 'z-be',
    layer: '后端契约',
    stageRange: 'Stage 3',
    responsibility: '分层 API 服务、SSE 流式输出、异步摄取任务、错误码与幂等锁',
    status: '已设计演练',
    knowledgeIds: ['mig-k-backend-layers', 'mig-tool-fastapi', 'mig-k-schema-errors', 'mig-k-task-queue'],
  },
  {
    id: 'z-db',
    layer: '数据库 + 向量检索',
    stageRange: 'Stage 4',
    responsibility: 'PostgreSQL 存租户/文档/会话，pgvector 存分块向量，BM25 + 向量混合召回',
    status: '已设计演练',
    knowledgeIds: ['d6-k1', 'd6-k2', 'mig-k-pg-vs-mysql', 'mig-k-pgvector', 'mig-k-hybrid-search', 'mig-k-orm-migration'],
  },
  {
    id: 'z-doc',
    layer: '文档处理管线',
    stageRange: 'Stage 5',
    responsibility: 'PDF/DOCX/MD 解析、去噪、语义切块（重叠滑窗）、元数据保留与重算索引',
    status: '已设计演练',
    knowledgeIds: ['mig-k-doc-parse', 'mig-k-chunking', 'd6-k4'],
  },
  {
    id: 'z-ai',
    layer: 'AI 问答与评测',
    stageRange: 'Stage 8',
    responsibility: '带出处约束提示词、低置信度拒答、模型降级兜底、黄金题集回归与防注入',
    status: '已设计演练',
    knowledgeIds: ['d7-k1', 'd7-k2', 'd7-k3', 'd7-k4', 'd7-k6', 'd7-k7', 'd7-k8', 'mig-k-fallback', 'gh-k-golden-tasks', 'u26-k-private-eval'],
  },
  {
    id: 'z-auth',
    layer: '鉴权与多租户',
    stageRange: 'Stage 3–4',
    responsibility: '会话与 API Key 校验、RBAC 角色权限、向量检索强制带 tenant_id 过滤',
    status: '部分设计',
    knowledgeIds: ['d6-k3', 'd6-k6', 'mig-k-tenant-isolation', 'tr-10', 'soc-law-privacy'],
  },
  {
    id: 'z-pay',
    layer: '订阅支付与配额',
    stageRange: 'Stage 3 & 9',
    responsibility: '按月席位/文档量/Token 额度计费、Webhook 验签幂等、超限限流与退款回收',
    status: '已设计演练',
    knowledgeIds: ['pf-k-payment', 'd6-k5', 'd10-k3', 'd10-k4', 'q-k-token-billing', 'q-k-refund-reconciliation', 'tool-26', 'tr-6'],
  },
  {
    id: 'z-ops',
    layer: '部署运维与可观测',
    stageRange: 'Stage 6–7',
    responsibility: 'Docker Compose 编排、Nginx/HTTPS、CI/CD 门禁、日志告警与备份恢复演练',
    status: '部分设计',
    knowledgeIds: ['d8-k1', 'd8-k2', 'd9-k1', 'd9-k2', 'mig-k-docker-compose', 'ops-k-nginx-caddy', 'ops-k-monitoring', 'ops-k-backup-drill', 'ops-k-incident'],
  },
  {
    id: 'z-biz',
    layer: '商业经营与成本',
    stageRange: 'Stage 9',
    responsibility: 'Token 成本账本、单客毛利率、SEO/内容冷启动、三级客服与留存复盘',
    status: '蓝图扩展',
    knowledgeIds: ['ops-k-cost-ledger', 'd9-k4', 'pf-k-growth', 'pf-k-analytics', 'pf-k-support', 'pf-k-iterate', 'soc-unit-margin', 'soc-unit-ltv-cac'],
  },
];

export const ZHIDA_CORE_STEPS: ZhidaStepCard[] = [
  {
    id: 1,
    title: '租户与知识空间',
    subtitle: '多租户鉴权与隔离',
    detail: '企业注册创建独立空间，分配管理员/成员角色与嵌入 API Key，检索层强制绑定 tenant_id。',
    tech: 'Auth + RBAC + tenant_id',
    status: '部分设计',
    flowId: 'tenant-auth',
    knowledgeId: 'mig-k-tenant-isolation',
  },
  {
    id: 2,
    title: '文档上传与切块',
    subtitle: '异步解析与向量入库',
    detail: '上传 PDF/MD/TXT，校验 MIME 与大小后入队列解析、滑窗切块、生成向量写入 pgvector。',
    tech: 'Object Storage + Queue + pgvector',
    status: '已设计演练',
    flowId: 'ingest',
    knowledgeId: 'mig-k-chunking',
  },
  {
    id: 3,
    title: '检索与流式问答',
    subtitle: '带引用出处与拒答兜底',
    detail: '关键词 + 向量混合召回 Top-K，按相似度阈值判定可答性，通过 SSE 流式返回带 [1] 出处回答。',
    tech: 'Hybrid Search + SSE + Citation',
    status: '已设计演练',
    flowId: 'rag-stream',
    knowledgeId: 'mig-k-hybrid-search',
  },
  {
    id: 4,
    title: '订阅与配额计费',
    subtitle: '按月套餐与 Token 账本',
    detail: '对接支付回调验签与 event_id 幂等，实时扣减问答与向量化配额，超限平滑引导升级。',
    tech: 'Webhook + Idempotency + Quota',
    status: '已设计演练',
    flowId: 'billing',
    knowledgeId: 'q-k-token-billing',
  },
  {
    id: 5,
    title: '评测与商业经营',
    subtitle: '黄金集监控与毛利复盘',
    detail: '以脱敏黄金问答集回归拒答率与引用准确率，维护 Token 成本账本与续费转化漏斗。',
    tech: 'Eval + Logs + Cost Ledger',
    status: '蓝图扩展',
    flowId: 'eval-ops',
    knowledgeId: 'gh-k-golden-tasks',
  },
];

export const ZHIDA_FLOWS: ZhidaFlowSpec[] = [
  {
    id: 'ingest',
    code: 'Z1',
    title: '文档上传与向量入库',
    status: '已设计演练',
    businessGoal: '把企业杂乱文档稳定转化为可溯源、可按租户隔离检索的向量分块索引',
    participants: [
      { id: 'ui', label: '管理后台前端' },
      { id: 'api', label: '后端 API' },
      { id: 'obj', label: '对象存储 / 队列' },
      { id: 'db', label: 'PG + pgvector' },
    ],
    steps: [
      {
        no: 1,
        title: '文件校验与预签名上传',
        from: 'ui',
        to: 'api',
        protocol: 'POST /files/presign',
        action: '校验文件后缀、大小上限与租户文档配额',
        detail: '拒绝可执行脚本与超额文件，返回一次性预签名上传地址避免大文件阻塞 API 进程。',
        errorCase: '超过套餐文档上限返回 402 并提示升级；伪造 MIME 返回 415。',
        knowledgeIds: ['d6-k4', 'mig-k-schema-errors'],
      },
      {
        no: 2,
        title: '入队异步解析任务',
        from: 'api',
        to: 'obj',
        protocol: 'Queue Enqueue',
        action: '写入 documents(status=processing) 并投递解析任务',
        detail: '前端立即收到 doc_id 轮询或订阅状态，不在 HTTP 请求内同步等待数十秒解析。',
        errorCase: '重复上传同 SHA-256 文件哈希命中去重，避免重复消耗向量化费用。',
        knowledgeIds: ['mig-k-task-queue', 'mig-k-doc-parse'],
      },
      {
        no: 3,
        title: '文本清洗与重叠切块',
        from: 'obj',
        to: 'obj',
        protocol: 'Chunk Worker',
        action: '按标题层级与 400–600 字滑窗切块（重叠 80 字）',
        detail: '每块保留 doc_title、section、page_no 等溯源元数据，便于前端精准标注出处。',
        errorCase: '扫描版纯图片 PDF 提取为空文本时，标记 needs_ocr 并提示人工确认。',
        knowledgeIds: ['mig-k-chunking', 'd7-k4'],
      },
      {
        no: 4,
        title: '事务写入分块与向量',
        from: 'obj',
        to: 'db',
        protocol: 'SQL Transaction',
        action: '批量写入 document_chunks + embedding 向量并标记 ready',
        detail: '重建文档索引时采用“写入新批次→切换生效→清理旧块”策略，避免线上问答短暂真空。',
        errorCase: '向量接口超时重试 3 次后转 failed 并写入错误原因供管理员一键重试。',
        knowledgeIds: ['mig-k-pgvector', 'd6-k2'],
      },
    ],
    apiEndpoints: [
      { method: 'POST', path: '/api/kb/:kbId/documents', desc: '创建文档记录并下发预签名上传地址' },
      { method: 'GET', path: '/api/kb/:kbId/documents/:id', desc: '查询解析进度、分块数与失败原因' },
      { method: 'POST', path: '/api/kb/:kbId/documents/:id/reindex', desc: '幂等触发单文档重新切片向量化' },
    ],
    dbTables: [
      { name: 'documents', keyFields: 'id, tenant_id, kb_id, sha256, status, page_count' },
      { name: 'document_chunks', keyFields: 'id, tenant_id, doc_id, section, page, content, embedding vector' },
    ],
    acceptanceCriteria: [
      '同文件重复上传不产生重复分块',
      '解析失败文档明确显示原因并支持重试',
      '每个分块均带 doc_title / section / page 可溯源字段',
    ],
  },
  {
    id: 'rag-stream',
    code: 'Z2',
    title: '混合检索与流式问答',
    status: '已设计演练',
    businessGoal: '低延迟流式输出带准确 [N] 引用出处的回答，并在资料不足时诚实拒答',
    participants: [
      { id: 'ui', label: '客服聊天气泡' },
      { id: 'api', label: 'RAG 网关' },
      { id: 'db', label: 'PG + pgvector' },
      { id: 'llm', label: 'LLM 推理服务' },
    ],
    steps: [
      {
        no: 1,
        title: '鉴权、限流与防注入',
        from: 'ui',
        to: 'api',
        protocol: 'POST /chat/stream',
        action: '校验租户配额、TPM 限流与输入长度上限',
        detail: '将用户提问与知识库片段严格用系统边界分隔，防提示词注入越权读取系统指令。',
        errorCase: '配额耗尽返回 429；超长恶意输入拦截并返回 400。',
        knowledgeIds: ['mig-k-tpm-limit', 'd7-k6'],
      },
      {
        no: 2,
        title: '混合召回 Top-K',
        from: 'api',
        to: 'db',
        protocol: 'BM25 + Vector SQL',
        action: '带 WHERE tenant_id = ? 执行全文与向量双路召回',
        detail: 'RRF 融合排名取前 4 条高相关分块；若最高分低于阈值则跳过模型直接返回拒答提示。',
        errorCase: '严禁无 tenant_id 过滤的全局向量检索，防止跨企业串答泄密。',
        knowledgeIds: ['mig-k-hybrid-search', 'mig-k-tenant-isolation'],
      },
      {
        no: 3,
        title: 'SSE 流式生成与引用绑定',
        from: 'api',
        to: 'llm',
        protocol: 'SSE text/event-stream',
        action: '约束模型仅基于给定片段作答并标注 [1][2] 出处编号',
        detail: '首字先推送 citations 元数据事件，再逐片转发 delta 文本，降低用户感知等待时间。',
        errorCase: '上游模型超时 8s 触发降级，返回高相关原文摘录并提示人工客服介入。',
        knowledgeIds: ['d7-k3', 'mig-k-fallback'],
      },
      {
        no: 4,
        title: '记录会话与 Token 账单',
        from: 'api',
        to: 'db',
        protocol: 'Async Insert',
        action: '写入 messages 与 usage_ledger（输入/输出 Token 与成本）',
        detail: '保留引用分块 ID 方便后续抽检、点踩回流与按租户核算毛利。',
        errorCase: '客户端提前断开连接时及时取消上游流并按已生成 Token 记账。',
        knowledgeIds: ['q-k-token-billing', 'ops-k-cost-ledger'],
      },
    ],
    apiEndpoints: [
      { method: 'POST', path: '/api/chat/stream', desc: 'SSE 流式输出 citations / delta / done 事件' },
      { method: 'POST', path: '/api/messages/:id/feedback', desc: '用户点赞/点踩与错误归因回流' },
    ],
    dbTables: [
      { name: 'conversations', keyFields: 'id, tenant_id, kb_id, channel, created_at' },
      { name: 'messages', keyFields: 'id, conversation_id, role, content, citation_chunk_ids, feedback' },
    ],
    acceptanceCriteria: [
      '无关问题命中低阈值时诚实拒答且不编造引用',
      '回答中每个 [N] 都能点击定位到真实文档章节与页码',
      '模型超时后可平滑降级展示原文片段',
    ],
  },
  {
    id: 'tenant-auth',
    code: 'Z3',
    title: '多租户隔离与权限',
    status: '部分设计',
    businessGoal: '确保企业 A 的文档、向量与聊天记录在任何路径下都不会被企业 B 访问',
    participants: [
      { id: 'user', label: '企业成员/访客' },
      { id: 'auth', label: '鉴权中间件' },
      { id: 'svc', label: '知识库服务' },
      { id: 'db', label: '关系数据库' },
    ],
    steps: [
      {
        no: 1,
        title: '登录态与 API Key 校验',
        from: 'user',
        to: 'auth',
        protocol: 'HttpOnly Cookie / Bearer',
        action: '服务端校验会话签名或哈希后的 API Key',
        detail: '管理后台走 HttpOnly Cookie 防 XSS 窃取；外部嵌入部件走可吊销、限域名的只读 Key。',
        errorCase: '未携带有效凭据统一返回 401。',
        knowledgeIds: ['d6-k3', 'd6-k6'],
      },
      {
        no: 2,
        title: '推导租户上下文与 RBAC',
        from: 'auth',
        to: 'svc',
        protocol: 'Request Context',
        action: '从服务端会话注入 tenant_id 与角色（Owner/Editor/Viewer）',
        detail: '绝不采信前端请求体传入的 tenant_id，删除/上传权限仅限 Owner/Editor。',
        errorCase: 'Viewer 尝试上传或删文档返回 403。',
        knowledgeIds: ['mig-k-tenant-isolation', 'tr-10'],
      },
      {
        no: 3,
        title: '双层隔离查询（应用 + RLS）',
        from: 'svc',
        to: 'db',
        protocol: 'Scoped Query + RLS',
        action: '所有 SQL 与向量查询统一附带租户条件并可启用行级策略',
        detail: '即使业务代码遗漏 where 条件，PostgreSQL RLS 仍作为第二道防线阻断跨租户读取。',
        errorCase: '越权访问他租户 doc_id 返回 404 不泄露资源是否存在。',
        knowledgeIds: ['d6-k1', 'soc-law-privacy'],
      },
    ],
    apiEndpoints: [
      { method: 'POST', path: '/api/auth/session', desc: '创建/刷新安全会话' },
      { method: 'POST', path: '/api/api-keys', desc: '签发限域名与只读范围的嵌入 Key' },
    ],
    dbTables: [
      { name: 'tenants', keyFields: 'id, name, plan_tier, status' },
      { name: 'api_keys', keyFields: 'id, tenant_id, key_hash, allowed_origins, revoked_at' },
    ],
    acceptanceCriteria: [
      '双账号测试跨租户读/改/删文档与向量检索 100% 拦截',
      '数据库绝不存储明文 API Key',
    ],
  },
  {
    id: 'billing',
    code: 'Z4',
    title: '订阅开通与配额扣减',
    status: '已设计演练',
    businessGoal: '按月/年订阅稳定收费，防止伪造支付、重复延期与超额烧穿模型预算',
    participants: [
      { id: 'ui', label: '套餐结算页' },
      { id: 'api', label: '计费服务' },
      { id: 'pay', label: '支付网关' },
      { id: 'db', label: '账本与配额库' },
    ],
    steps: [
      {
        no: 1,
        title: '服务端计算套餐价格下单',
        from: 'ui',
        to: 'api',
        protocol: 'POST /billing/checkout',
        action: '只收 plan_id，由服务端读取价格（整数分）创建订单',
        detail: '同步返回支付链接或二维码，不接受前端传递任何金额或到期日字段。',
        errorCase: '已订阅用户切高阶套餐时按剩余天数引导升级差价。',
        knowledgeIds: ['d10-k3', 'd6-k5'],
      },
      {
        no: 2,
        title: 'Webhook 验签与幂等入账',
        from: 'pay',
        to: 'api',
        protocol: 'POST /webhooks/payment',
        action: '校验 Raw Body 签名并用 event_id 唯一键防重放',
        detail: '同一支付事件重试 3 次只延期 1 期；退款回调同步回收套餐权限。',
        errorCase: '非法签名拒绝返回 400 并记录安全审计告警。',
        knowledgeIds: ['pf-k-payment', 'tr-6', 'q-k-refund-reconciliation'],
      },
      {
        no: 3,
        title: '原子扣减月度 Token 配额',
        from: 'api',
        to: 'db',
        protocol: 'Atomic SQL Update',
        action: '在问答与向量化任务结束时写入 usage_ledger 并刷新余量',
        detail: '余额达到 80% 发送邮件提醒，达 100% 平滑切换至提示升级或转人工客服。',
        errorCase: '避免并发请求同时通过余额检查造成超额透支。',
        knowledgeIds: ['q-k-token-billing', 'ops-k-cost-ledger'],
      },
    ],
    apiEndpoints: [
      { method: 'POST', path: '/api/billing/checkout', desc: '创建待支付订阅订单（整数分计价）' },
      { method: 'POST', path: '/api/webhooks/payment', desc: '验签处理支付成功与退款回调' },
    ],
    dbTables: [
      { name: 'subscriptions', keyFields: 'id, tenant_id, plan_tier, monthly_quota, expires_at' },
      { name: 'webhook_events', keyFields: 'event_id (UNIQUE), source, payload_json, processed_at' },
      { name: 'usage_ledger', keyFields: 'id, tenant_id, action_type, tokens, cost_micros, created_at' },
    ],
    acceptanceCriteria: [
      '修改 URL 参数无法伪造付费状态',
      '重放同一回调 3 次权益仅开通 1 次',
      '单租户月度成本与配额账本对账一致',
    ],
  },
  {
    id: 'eval-ops',
    code: 'Z5',
    title: '评测监控与经营复盘',
    status: '蓝图扩展',
    businessGoal: '把 Prompt/切片/模型调整纳入回归门禁，以成本与留存数据驱动商业演进',
    participants: [
      { id: 'ci', label: 'CI / 评测任务' },
      { id: 'app', label: '线上服务' },
      { id: 'obs', label: '日志告警与账本' },
      { id: 'ops', label: '创始人复盘' },
    ],
    steps: [
      {
        no: 1,
        title: '黄金问答集自动化评测',
        from: 'ci',
        to: 'app',
        protocol: 'Eval Pipeline',
        action: '每次改 Prompt 或切片参数前跑 30–50 条脱敏回归样本',
        detail: '同时追踪引用命中率、幻觉拒答率与平均响应延迟，低于基线阻塞上线。',
        errorCase: '点踩问题经脱敏审批后回流补充进回归集，形成越用越准飞轮。',
        knowledgeIds: ['gh-k-golden-tasks', 'u26-k-private-eval'],
      },
      {
        no: 2,
        title: '外部拨测与备份恢复演练',
        from: 'app',
        to: 'obs',
        protocol: 'Alerts + pg_dump',
        action: '配置健康检查、5xx 告警与每月一次异地数据库恢复演练',
        detail: '向量索引可从原始文件重建，但租户元数据与账本必须严格异地备份。',
        errorCase: '磁盘告警或接口 5xx 飙升时先按 Runbook 止血降级再查根因。',
        knowledgeIds: ['ops-k-monitoring', 'ops-k-backup-drill', 'ops-k-incident'],
      },
      {
        no: 3,
        title: '单位经济与续费复盘',
        from: 'obs',
        to: 'ops',
        protocol: 'Monthly Review',
        action: '核对 ARPU、单客 Token 成本、毛利率、付费留存与主渠道获客成本',
        detail: '识别只消耗高成本问答却不续费的重度试用账户，及时调整定价分层与配额。',
        errorCase: '避免在没有毛利数据时盲目投流放大亏损。',
        knowledgeIds: ['ops-k-cost-ledger', 'soc-unit-margin', 'soc-unit-ltv-cac'],
      },
    ],
    apiEndpoints: [
      { method: 'GET', path: '/api/health', desc: '数据库与队列健康检查端点' },
      { method: 'GET', path: '/api/admin/metrics', desc: '租户用量、拒答率与单客成本看板' },
    ],
    dbTables: [
      { name: 'eval_runs', keyFields: 'id, prompt_version, hit_rate, refusal_acc, latency_p95' },
      { name: 'monthly_cost_ledger', keyFields: 'month, tenant_id, revenue_cents, llm_cost_cents' },
    ],
    acceptanceCriteria: [
      '变更模型或切块策略前可一键产出评测对比',
      '明确 RPO/RTO 目标且保留至少一份可执行恢复脚本',
    ],
  },
];

export const ZHIDA_SAMPLE_CHUNKS: ZhidaKbChunk[] = [
  {
    id: 'chk-refund-1',
    docId: 'doc-refund',
    docTitle: '退款与售后政策.md',
    section: '2.1 订阅退款时效',
    page: 2,
    tenantScope: 'demo-corp',
    keywords: ['退款', '几天', '到账', '售后', '原路', '退费', '订阅', '取消'],
    content:
      '年度或月度订阅用户在首次扣费 7 个自然日内且调用量不超过 200 次时，可申请全额原路退款。审批通过后，微信/支付宝渠道预计 1–3 个工作日到账，国际信用卡渠道预计 5–10 个工作日到账。',
  },
  {
    id: 'chk-refund-2',
    docId: 'doc-refund',
    docTitle: '退款与售后政策.md',
    section: '2.3 权益回收说明',
    page: 3,
    tenantScope: 'demo-corp',
    keywords: ['退款', '权益', '回收', '数据', '保留', '导出'],
    content:
      '退款回调完成验签后系统将自动回收对应付费配额，企业已上传的知识库文档会只读保留 30 天以便导出迁移，逾期将按隐私协议彻底清除。',
  },
  {
    id: 'chk-api-1',
    docId: 'doc-api',
    docTitle: 'API 限流与错误码规范.pdf',
    section: '4.2 HTTP 429 触发与重试',
    page: 6,
    tenantScope: 'demo-corp',
    keywords: ['429', '限流', 'API', '怎么办', '重试', 'TPM', '并发', '配额'],
    content:
      '当请求超过当前套餐的每分钟令牌数（TPM）或并发上限时，网关返回 HTTP 429 及 Retry-After 响应头。客户端应按指数退避（1s → 2s → 4s，最多 3 次）重试，切勿死循环高频重发；若提示月度配额耗尽请升级套餐。',
  },
  {
    id: 'chk-deploy-1',
    docId: 'doc-deploy',
    docTitle: 'SaaS 私有化部署手册.md',
    section: '1.3 Docker Compose 部署要求',
    page: 4,
    tenantScope: 'demo-corp',
    keywords: ['Docker', '私有化', '部署', '支持', '配置', '服务器', 'pgvector', 'Nginx', 'HTTPS'],
    content:
      '企业版支持基于 Docker Compose 的单机私有化部署，最低配置建议 4C8G 内存、50GB SSD，内置 PostgreSQL + pgvector 向量扩展与 Nginx/Caddy 自动 HTTPS 反代。数据库端口默认仅绑定内网，不对外暴露公网。',
  },
  {
    id: 'chk-invoice-1',
    docId: 'doc-invoice',
    docTitle: '企业版合同与发票流程.pdf',
    section: '3.1 对公与电子发票',
    page: 2,
    tenantScope: 'demo-corp',
    keywords: ['发票', '合同', '对公', '开票', '专票', '普票', '企业版', '报销'],
    content:
      '企业版支持签署年度标准服务合同与对公转账。财务确认到账后，管理员可在后台“账单与发票”提交抬头与税号，增值税电子普票或专票将在 3 个工作日内发送至绑定邮箱。',
  },
];

export const ZHIDA_QUERY_PRESETS = [
  { id: 'q-refund', label: '退款几天到账？', query: '订阅退款几天到账？权益会怎么处理？' },
  { id: 'q-429', label: 'API 触发 429', query: 'API 调用触发 429 限流怎么办？' },
  { id: 'q-docker', label: 'Docker 私有化', query: '支持 Docker 私有化部署吗？有什么配置要求？' },
  { id: 'q-refusal', label: '无关问题（拒答测试）', query: '帮我写一首关于春天的七言绝句' },
];

export const ZHIDA_12_FEATURES: ZhidaFeatureBlueprint[] = [
  { id: 'zf-01', name: '知识库空间管理', domain: '前端 / 后端', status: '已设计演练', flowRef: 'Z3', knowledgeId: 'd5-k4', note: '多知识库创建、成员角色与状态概览' },
  { id: 'zf-02', name: '多格式文档上传', domain: '文档处理', status: '已设计演练', flowRef: 'Z1', knowledgeId: 'd6-k4', note: 'PDF/MD/TXT 预签名上传与 SHA-256 去重' },
  { id: 'zf-03', name: '异步切块与向量化', domain: '文档 + 队列', status: '已设计演练', flowRef: 'Z1', knowledgeId: 'mig-k-chunking', note: '重叠滑窗保留章节页码溯源元数据' },
  { id: 'zf-04', name: '混合检索（BM25+向量）', domain: '数据库 + 向量', status: '已设计演练', flowRef: 'Z2', knowledgeId: 'mig-k-hybrid-search', note: 'pgvector + 全文召回 RRF 融合排序' },
  { id: 'zf-05', name: 'SSE 流式带出处问答', domain: '前端 + AI', status: '已设计演练', flowRef: 'Z2', knowledgeId: 'd7-k3', note: '本页含确定性检索与流式模拟演示器' },
  { id: 'zf-06', name: '低置信度拒答与降级', domain: 'AI 可靠性', status: '已设计演练', flowRef: 'Z2', knowledgeId: 'mig-k-fallback', note: '低于阈值诚实拒答，超时退回原文摘录' },
  { id: 'zf-07', name: '多租户与 RLS 隔离', domain: '鉴权多租户', status: '部分设计', flowRef: 'Z3', knowledgeId: 'mig-k-tenant-isolation', note: '会话推导 tenant_id，含越权 403 契约与隔离测试红线' },
  { id: 'zf-08', name: '嵌入网站只读 API Key', domain: '鉴权多租户', status: '部分设计', flowRef: 'Z3', knowledgeId: 'd6-k6', note: '哈希存储、域名白名单与一键吊销' },
  { id: 'zf-09', name: '订阅计费与 Webhook', domain: '支付订阅', status: '已设计演练', flowRef: 'Z4', knowledgeId: 'pf-k-payment', note: '验签、event_id 幂等与退款回收权益' },
  { id: 'zf-10', name: 'Token 配额与成本账本', domain: '经营成本', status: '已设计演练', flowRef: 'Z4/Z5', knowledgeId: 'q-k-token-billing', note: '单次调用入账、80% 预警与毛利核算' },
  { id: 'zf-11', name: 'Docker 部署与监控备份', domain: '部署运维', status: '部分设计', flowRef: 'Z5', knowledgeId: 'ops-k-backup-drill', note: 'Compose 编排、外部拨测与恢复演练' },
  { id: 'zf-12', name: '黄金题集评测与点踩回流', domain: '评测与经营', status: '蓝图扩展', flowRef: 'Z5', knowledgeId: 'gh-k-golden-tasks', note: 'Prompt 回归门禁与续费漏斗分析' },
];

export const ZHIDA_BOUNDARY_SUMMARY = {
  mvpThreeThings: [
    '上传 Markdown / TXT 文档并完成带页码分块索引',
    '流式提问并点击 [1][2] 出处高亮定位原文',
    '低相关度问题诚实拒答并记录模拟 Token 消耗',
  ],
  nonGoals: ['复杂多轮销售 Agent', '企业微信/钉钉全渠道同步', '自研大模型训练', '多区域 K8s 容灾'],
  acceptanceCriteria: [
    '上传同哈希文件不重复产生分块或重复计费',
    '跨租户向量检索 100% 隔离不串答',
    '无关问题触发拒答阈值且不伪造引用',
    '模型超时可优雅降级返回原文片段',
    '支付回调重放 3 次权益仅开通 1 期',
    '每次提问均生成准确的 Token 与预估成本账本记录',
  ],
  archDecisions: [
    '单一 PostgreSQL + pgvector 承接关系数据与向量检索，避免首版引入双库同步复杂度',
    '所有检索 SQL 强制前置 WHERE tenant_id = $session_tenant 并预留 RLS 双保险',
    '高耗时文档解析与向量化走异步任务队列，HTTP 接口仅返回 doc_id 供前端轮询进度',
    '回答流式输出前先推 citations 元数据事件，低置信度直接短路拒答不调用大模型',
  ],
  sampleApis: [
    { method: 'POST', path: '/api/kb/:kbId/documents', desc: '校验配额与 MIME，下发预签名上传地址并去重' },
    { method: 'POST', path: '/api/chat/stream', desc: '混合检索 + 拒答门禁 + SSE 流式返回带 [N] 引用回答' },
    { method: 'POST', path: '/api/webhooks/payment', desc: 'Raw Body 验签 + event_id 唯一键幂等开通/回收配额' },
    { method: 'POST', path: '/api/messages/:id/feedback', desc: '点赞/点踩回流黄金题集，支撑持续评测迭代' },
  ],
  flowCoverageStrength: [
    { flow: 'Flow Z1 文档上传与切块', level: '最强', pct: 92 },
    { flow: 'Flow Z2 混合检索与流式问答', level: '最强', pct: 95 },
    { flow: 'Flow Z3 多租户与 RLS 隔离', level: '较强', pct: 72 },
    { flow: 'Flow Z4 订阅计费与配额账本', level: '较强', pct: 84 },
    { flow: 'Flow Z5 黄金评测与经营复盘', level: '蓝图扩展', pct: 58 },
  ] as Array<{ flow: string; level: '最强' | '较强' | '蓝图扩展'; pct: number }>,
};

export interface ZhidaTenantProfile {
  id: 'demo-corp' | 'tea-shop';
  name: string;
  planLabel: string;
  description: string;
}

export const ZHIDA_TENANT_PROFILES: ZhidaTenantProfile[] = [
  {
    id: 'demo-corp',
    name: '星辰科技（demo-corp）',
    planLabel: '企业版 · 5 切片',
    description: '包含退款政策、API 429 规范、Docker 私有化与发票说明',
  },
  {
    id: 'tea-shop',
    name: '云栖茶坊（tea-shop）',
    planLabel: '标准版 · 2 私有切片',
    description: '独立租户私有文档（加盟费用与冷链配送），绝不应被 demo-corp 检索到',
  },
];

/** 仅用于演示跨租户隔离效果的第二租户私有切片（不混入 ZHIDA_SAMPLE_CHUNKS 以保持原单测口径） */
export const ZHIDA_CROSS_TENANT_CHUNKS: ZhidaKbChunk[] = [
  {
    id: 'chk-tea-1',
    docId: 'doc-tea-franchise',
    docTitle: '云栖茶坊加盟合作手册.pdf',
    section: '1.2 加盟费与保证金',
    page: 2,
    tenantScope: 'tea-shop',
    keywords: ['加盟', '保证金', '费用', '开店', '合作', '门店', '退款'],
    content:
      '【租户 tea-shop 机密】云栖茶坊区域门店加盟费为 ¥68,000，履约保证金 ¥20,000；合同满期无违约全额无息退还。此数据属于 tea-shop 私有知识库，其他企业绝不可检索。',
  },
  {
    id: 'chk-tea-2',
    docId: 'doc-tea-shipping',
    docTitle: '鲜叶冷链配送规范.md',
    section: '3.1 顺丰冷运时效',
    page: 1,
    tenantScope: 'tea-shop',
    keywords: ['冷链', '配送', '茶叶', '发货', '运费', '时效', '429'],
    content:
      '【租户 tea-shop 机密】春茶鲜叶每日 16:00 前截单，统一采用 4℃ 冷链空运次日达；若遇偏远地区超过 48 小时未签收由云栖茶坊全额补发。',
  },
];
