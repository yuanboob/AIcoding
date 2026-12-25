/**
 * 知识体系 · 六大核心工程原理交互演示纯计算引擎（确定性逻辑，零随机造数）
 * 每个演示直接映射至 REAL_KNOWLEDGE_ITEMS 中的真实条目 ID。
 */

export type LabId =
  | 'http-flow'
  | 'idempotency'
  | 'tenant-isolation'
  | 'money-boundary'
  | 'context-gate'
  | 'rag-cost';

export interface PrincipleLabMeta {
  id: LabId;
  domainIds: number[];
  shortTitle: string;
  title: string;
  principleSummary: string;
  knowledgeIds: string[];
}

export const PRINCIPLE_LABS: PrincipleLabMeta[] = [
  {
    id: 'http-flow',
    domainIds: [1, 3],
    shortTitle: 'HTTPS 请求链路',
    title: '01. 一次 HTTPS 请求与分层链路',
    principleSummary: '理解 DNS/TLS 握手、网关鉴权、缓存命中与数据库慢查询如何共同决定状态码与端到端延迟。',
    knowledgeIds: ['d1-k1', 'd2-k8', 'd9-k1'],
  },
  {
    id: 'idempotency',
    domainIds: [3, 4],
    shortTitle: '支付回调幂等',
    title: '02. 支付回调验签与幂等防重放',
    principleSummary: '网络超时一定会触发重发；只有服务端 HMAC 验签 + 数据库唯一键约束，才能保证账本绝不重复入账。',
    knowledgeIds: ['pf-k-payment', 'tr-6', 'd6-k5'],
  },
  {
    id: 'tenant-isolation',
    domainIds: [3, 7],
    shortTitle: '多租户隔离',
    title: '03. 多租户数据隔离与越权防御',
    principleSummary: '任何客户端参数都可被篡改；tenant_id 必须由服务端从已验签会话中强制推导并写入查询条件。',
    knowledgeIds: ['mig-k-tenant-isolation', 'tr-10'],
  },
  {
    id: 'money-boundary',
    domainIds: [4, 6],
    shortTitle: '金额与 AI 边界',
    title: '04. 浮点误差 vs 整数分与 AI/代码职责边界',
    principleSummary: '亲眼对比 IEEE-754 浮点精度漂移与整数「分」零误差算账，并厘清 LLM 与确定性代码的工程分工。',
    knowledgeIds: ['d6-k5', 'd7-k3', 'gh-k-golden-tasks'],
  },
  {
    id: 'context-gate',
    domainIds: [5, 7],
    shortTitle: '上下文与验证门',
    title: '05. 上下文四件套与第 7 步验证决策门',
    principleSummary: 'AI 生成不等于交付完成；缺上下文会导致偏航，第 7 步独立验证未通过必须退回修规格或修实现。',
    knowledgeIds: ['u26-k-four-piece', 'gh-k-spec-three', 'gh-k-browser-verify', 'pf-k-test'],
  },
  {
    id: 'rag-cost',
    domainIds: [6, 8],
    shortTitle: 'RAG 阈值与成本',
    title: '06. RAG 拒答阈值、Top-K 与 Token 成本测算',
    principleSummary: '拖动相似度拒答阈值与召回切片数，观察幻觉风险、诚实拒答与月度 Token 账单之间的实时权衡。',
    knowledgeIds: ['u26-k-private-eval', 'd7-k9', 'sc-cost'],
  },
];

export type LabProjectTarget = 'order' | 'zhida';

/** 将 6 套基础原理实验归位至对应的旗舰实战项目 */
export const LAB_HOME_PROJECT: Record<LabId, LabProjectTarget> = {
  'http-flow': 'order',
  idempotency: 'order',
  'tenant-isolation': 'order',
  'money-boundary': 'order',
  'context-gate': 'order',
  'rag-cost': 'zhida',
};

/* -------------------------------------------------------------------------- */
/* Lab 1: HTTPS Request & Layered Flow                                        */
/* -------------------------------------------------------------------------- */

export interface HttpHop {
  id: string;
  name: string;
  role: string;
  status: 'ok' | 'skip' | 'warn' | 'error';
  latencyMs: number;
  detail: string;
}

export interface HttpSimResult {
  httpStatus: 200 | 304 | 401 | 504;
  statusText: string;
  totalMs: number;
  hops: HttpHop[];
  headers: Array<{ key: string; value: string }>;
  conclusion: string;
}

export function simulateHttpRequest(opts: {
  tlsEnabled: boolean;
  cacheHit: boolean;
  authState: 'valid' | 'expired' | 'missing';
  dbLatencyMs: number;
}): HttpSimResult {
  const { tlsEnabled, cacheHit, authState, dbLatencyMs } = opts;
  const dnsTlsMs = tlsEnabled ? 42 : 12;
  const authBlocked = authState !== 'valid';
  const isTimeout = !authBlocked && !cacheHit && dbLatencyMs >= 1800;

  const hops: HttpHop[] = [
    {
      id: 'client',
      name: '浏览器客户端',
      role: '发起请求与携带令牌',
      status: 'ok',
      latencyMs: 6,
      detail: tlsEnabled
        ? '发起 https://api.example.com/v1/orders'
        : '发起明文 http:// 请求（令牌有中间人窃听风险）',
    },
    {
      id: 'tls',
      name: tlsEnabled ? 'DNS + TLS 握手' : 'DNS 解析（无加密）',
      role: '域名解析与传输加密',
      status: tlsEnabled ? 'ok' : 'warn',
      latencyMs: dnsTlsMs,
      detail: tlsEnabled
        ? '校验站点证书并建立加密隧道（42ms）'
        : '跳过 TLS 加密握手，Cookie/Token 明文暴露在网络链路中',
    },
    {
      id: 'gateway',
      name: 'API 网关与鉴权',
      role: '验签、限流与权限检查',
      status: authBlocked ? 'error' : 'ok',
      latencyMs: authBlocked ? 9 : 14,
      detail:
        authState === 'valid'
          ? 'JWT 验签通过，解析出可信会话 tenant_id=A'
          : authState === 'expired'
          ? '令牌已过期（exp < now），立即拦截并返回 401'
          : '缺失 Authorization 会话凭证，拒绝进入业务层',
    },
    {
      id: 'app',
      name: '应用业务层',
      role: '参数校验与业务编排',
      status: authBlocked ? 'skip' : cacheHit ? 'ok' : isTimeout ? 'warn' : 'ok',
      latencyMs: authBlocked ? 0 : cacheHit ? 10 : 28,
      detail: authBlocked
        ? '请求已在网关拦截，保护后端不被无效流量击穿'
        : cacheHit
        ? '读取缓存键命中，跳过数据库慢查询'
        : '执行参数 Schema 校验并向数据层发起查询',
    },
    {
      id: 'data',
      name: cacheHit ? 'Redis 缓存层' : 'PostgreSQL 数据层',
      role: '热点加速 / 事务存储',
      status: authBlocked ? 'skip' : cacheHit ? 'ok' : isTimeout ? 'error' : dbLatencyMs > 500 ? 'warn' : 'ok',
      latencyMs: authBlocked ? 0 : cacheHit ? 5 : dbLatencyMs,
      detail: authBlocked
        ? '未触达存储层'
        : cacheHit
        ? 'Redis 内存直接返回（5ms），校验 ETag 未变化'
        : isTimeout
        ? `SQL 耗时 ${dbLatencyMs}ms 超过网关超时预算（1800ms），触发 504`
        : dbLatencyMs > 500
        ? `未命中索引导致全表扫描，查询耗时偏高（${dbLatencyMs}ms）`
        : `走复合索引精准查询（${dbLatencyMs}ms）`,
    },
    {
      id: 'render',
      name: '前端状态渲染',
      role: '正常 / 报错 / 重试态',
      status: authBlocked || isTimeout ? 'warn' : 'ok',
      latencyMs: authBlocked || isTimeout ? 8 : 16,
      detail: authBlocked
        ? '引导用户重新登录，不暴露内部堆栈'
        : isTimeout
        ? '展示可读错误提示与“重试请求”按钮，避免白屏'
        : cacheHit
        ? '复用本地缓存直接渲染订单列表'
        : '将返回 JSON 更新到界面列表状态',
    },
  ];

  const httpStatus: HttpSimResult['httpStatus'] = authBlocked
    ? 401
    : isTimeout
    ? 504
    : cacheHit
    ? 304
    : 200;

  const statusText =
    httpStatus === 200
      ? '200 OK'
      : httpStatus === 304
      ? '304 Not Modified'
      : httpStatus === 401
      ? '401 Unauthorized'
      : '504 Gateway Timeout';

  const totalMs = hops.reduce((sum, h) => sum + h.latencyMs, 0);

  const conclusion = authBlocked
    ? '鉴权失败已在网关提前短路，后端服务与数据库零开销，兼顾安全与抗压。'
    : isTimeout
    ? '数据库慢查询耗尽网关超时预算触发 504；应排查索引、连接池或引入缓存降级。'
    : !tlsEnabled
    ? '虽然业务请求成功，但明文 HTTP 会让会话令牌在公共 Wi-Fi 或代理节点被直接窃取。'
    : cacheHit
    ? `缓存命中把数据库耗时降为 5ms，端到端仅 ${totalMs}ms，同时减轻主库压力。`
    : dbLatencyMs > 500
    ? `链路虽通但数据层占总耗时 ${Math.round((dbLatencyMs / totalMs) * 100)}%，性能优化主战场在数据库索引。`
    : `完整的 HTTPS 加密、鉴权、索引查询与渲染闭环，端到端耗时 ${totalMs}ms。`;

  return {
    httpStatus,
    statusText,
    totalMs,
    hops,
    headers: [
      { key: 'Transport', value: tlsEnabled ? 'TLS 1.3 (Encrypted)' : 'Plain HTTP (Unsafe)' },
      { key: 'Authorization', value: authState === 'valid' ? 'Bearer eyJ...valid' : authState === 'expired' ? 'Bearer eyJ...expired' : '(missing)' },
      { key: 'X-Cache', value: authBlocked ? 'BYPASS' : cacheHit ? 'HIT (Redis)' : 'MISS (Origin DB)' },
      { key: 'X-Total-Latency', value: `${totalMs} ms` },
    ],
    conclusion,
  };
}

/* -------------------------------------------------------------------------- */
/* Lab 2: Webhook Signature & Idempotency                                     */
/* -------------------------------------------------------------------------- */

export interface WebhookEventItem {
  seq: number;
  eventId: string;
  amountCents: number;
  signatureValid: boolean;
  label: string;
}

export interface WebhookSimResult {
  results: Array<{
    seq: number;
    eventId: string;
    label: string;
    amountCents: number;
    signatureValid: boolean;
    action: 'CREDITED' | 'DUPLICATE_IGNORED' | 'REJECTED_SIG';
    httpCode: 200 | 401;
    reason: string;
  }>;
  ledger: Array<{ eventId: string; amountCents: number; signatureValid: boolean }>;
  balanceCents: number;
  expectedCents: number;
  anomaly: 'NONE' | 'DOUBLE_CREDIT' | 'FORGED_CREDIT' | 'BOTH';
}

export const INITIAL_WEBHOOK_SCENARIO: WebhookEventItem[] = [
  { seq: 1, eventId: 'evt_pay_9001', amountCents: 9900, signatureValid: true, label: '用户付款成功（首次推送）' },
  { seq: 2, eventId: 'evt_pay_9001', amountCents: 9900, signatureValid: true, label: '网络抖动重试（同 event_id）' },
  { seq: 3, eventId: 'evt_fake_777', amountCents: 99900, signatureValid: false, label: '外部伪造篡改金额回调' },
];

export function simulateWebhookIdempotency(
  events: WebhookEventItem[],
  opts: { checkSignature: boolean; enforceIdempotency: boolean }
): WebhookSimResult {
  const seen = new Set<string>();
  const ledger: WebhookSimResult['ledger'] = [];
  const results: WebhookSimResult['results'] = [];

  let hasDouble = false;
  let hasForged = false;
  const trueSeen = new Set<string>();
  let expectedCents = 0;

  for (const ev of events) {
    if (ev.signatureValid && !trueSeen.has(ev.eventId)) {
      trueSeen.add(ev.eventId);
      expectedCents += ev.amountCents;
    }

    if (opts.checkSignature && !ev.signatureValid) {
      results.push({
        seq: ev.seq,
        eventId: ev.eventId,
        label: ev.label,
        amountCents: ev.amountCents,
        signatureValid: ev.signatureValid,
        action: 'REJECTED_SIG',
        httpCode: 401,
        reason: 'HMAC 签名不匹配，直接拒绝并不写入账本',
      });
      continue;
    }

    if (opts.enforceIdempotency && seen.has(ev.eventId)) {
      results.push({
        seq: ev.seq,
        eventId: ev.eventId,
        label: ev.label,
        amountCents: ev.amountCents,
        signatureValid: ev.signatureValid,
        action: 'DUPLICATE_IGNORED',
        httpCode: 200,
        reason: '命中 unique(event_id)，安全忽略重复投递并返回 200 停止重试',
      });
      continue;
    }

    if (seen.has(ev.eventId)) hasDouble = true;
    if (!ev.signatureValid) hasForged = true;
    seen.add(ev.eventId);
    ledger.push({
      eventId: ev.eventId,
      amountCents: ev.amountCents,
      signatureValid: ev.signatureValid,
    });
    results.push({
      seq: ev.seq,
      eventId: ev.eventId,
      label: ev.label,
      amountCents: ev.amountCents,
      signatureValid: ev.signatureValid,
      action: 'CREDITED',
      httpCode: 200,
      reason: !ev.signatureValid
        ? '未校验签名导致伪造回调直接入账！'
        : seen.size < ledger.length || ledger.filter((r) => r.eventId === ev.eventId).length > 1
        ? '未做幂等去重导致同一笔订单重复入账！'
        : '验签通过且为首次事件，原子写入账本',
    });
  }

  const balanceCents = ledger.reduce((sum, row) => sum + row.amountCents, 0);
  const anomaly: WebhookSimResult['anomaly'] =
    hasDouble && hasForged
      ? 'BOTH'
      : hasDouble
      ? 'DOUBLE_CREDIT'
      : hasForged
      ? 'FORGED_CREDIT'
      : 'NONE';

  return { results, ledger, balanceCents, expectedCents, anomaly };
}

/* -------------------------------------------------------------------------- */
/* Lab 3: Multi-Tenant Isolation                                              */
/* -------------------------------------------------------------------------- */

export interface TenantOrderRow {
  id: string;
  tenantId: 'A' | 'B';
  tenantName: string;
  customer: string;
  amountYuan: number;
}

export const SAMPLE_TENANT_ORDERS: TenantOrderRow[] = [
  { id: 'ORD-101', tenantId: 'A', tenantName: '青橙果园', customer: '张敏', amountYuan: 164 },
  { id: 'ORD-102', tenantId: 'A', tenantName: '青橙果园', customer: '李强', amountYuan: 176 },
  { id: 'ORD-103', tenantId: 'A', tenantName: '青橙果园', customer: '王阿姨', amountYuan: 122 },
  { id: 'ORD-201', tenantId: 'B', tenantName: '云栖茶坊', customer: '陈晨', amountYuan: 320 },
  { id: 'ORD-202', tenantId: 'B', tenantName: '云栖茶坊', customer: '林溪', amountYuan: 288 },
  { id: 'ORD-203', tenantId: 'B', tenantName: '云栖茶坊', customer: '赵远', amountYuan: 410 },
];

export type TenantPolicy = 'frontend-only' | 'auth-only' | 'server-rls';

export interface TenantSimResult {
  sql: string;
  returnedRows: TenantOrderRow[];
  leakedRows: TenantOrderRow[];
  verdict: 'SAFE' | 'CROSS_TENANT_LEAK' | 'UNAUTH_LEAK' | 'BLOCKED_401' | 'BLOCKED_403';
  explanation: string;
}

export function simulateTenantQuery(opts: {
  sessionTenant: 'A' | 'B' | null;
  requestedTenantParam: 'A' | 'B';
  policy: TenantPolicy;
}): TenantSimResult {
  const { sessionTenant, requestedTenantParam, policy } = opts;

  if (policy === 'frontend-only') {
    const returnedRows = SAMPLE_TENANT_ORDERS.filter((r) => r.tenantId === requestedTenantParam);
    const leakedRows = returnedRows.filter((r) => r.tenantId !== sessionTenant);
    return {
      sql: `SELECT id, customer, amount_yuan FROM orders WHERE tenant_id = '${requestedTenantParam}'; -- 信任了前端传入参数`,
      returnedRows,
      leakedRows,
      verdict:
        sessionTenant === null
          ? 'UNAUTH_LEAK'
          : leakedRows.length > 0
          ? 'CROSS_TENANT_LEAK'
          : 'SAFE',
      explanation:
        sessionTenant === null
          ? '未登录用户直接篡改请求参数即可拉取任意租户订单数据。'
          : leakedRows.length > 0
          ? `仅靠前端隐藏按钮无效：租户 ${sessionTenant} 把参数改成 tenant_id=${requestedTenantParam}，直接拖走了对方 ${leakedRows.length} 条订单！`
          : '本次参数恰巧与登录身份一致，但只要攻击者改一个字母就会发生越权泄漏。',
    };
  }

  if (policy === 'auth-only') {
    if (sessionTenant === null) {
      return {
        sql: '-- 在进入 SQL 前被认证中间件拦截：401 Unauthorized',
        returnedRows: [],
        leakedRows: [],
        verdict: 'BLOCKED_401',
        explanation: '拦截了未登录请求，但仍未校对“已登录用户是否拥有目标租户的归属权”。',
      };
    }
    const returnedRows = SAMPLE_TENANT_ORDERS.filter((r) => r.tenantId === requestedTenantParam);
    const leakedRows = returnedRows.filter((r) => r.tenantId !== sessionTenant);
    return {
      sql: `SELECT id, customer, amount_yuan FROM orders WHERE tenant_id = '${requestedTenantParam}'; -- 只验登录，未验归属`,
      returnedRows,
      leakedRows,
      verdict: leakedRows.length > 0 ? 'CROSS_TENANT_LEAK' : 'SAFE',
      explanation:
        leakedRows.length > 0
          ? `经典水平越权漏洞：系统确认了你“已登录”，却未校对参数 ${requestedTenantParam} 是否属于你的租户 ${sessionTenant}！`
          : `虽然当前只能看到自己数据，但只要把 URL 参数改为 ${sessionTenant === 'A' ? 'B' : 'A'} 就会立刻越权。`,
    };
  }

  // server-rls
  if (sessionTenant === null) {
    return {
      sql: '-- 会话校验失败：401 Unauthorized（未进入数据层）',
      returnedRows: [],
      leakedRows: [],
      verdict: 'BLOCKED_401',
      explanation: '未登录访客无法获得任何会话 tenant_id，数据库零查询。',
    };
  }

  if (requestedTenantParam !== sessionTenant) {
    return {
      sql: `-- 忽略客户端参数 ${requestedTenantParam}；强制使用会话 tenant_id = '${sessionTenant}'（或直接 403）`,
      returnedRows: [],
      leakedRows: [],
      verdict: 'BLOCKED_403',
      explanation: `安全拦截：服务端检测到请求目标（${requestedTenantParam}）与已验签会话租户（${sessionTenant}）不符，立即返回 403 Forbidden 并记录审计日志。`,
    };
  }

  const returnedRows = SAMPLE_TENANT_ORDERS.filter((r) => r.tenantId === sessionTenant);
  return {
    sql: `SELECT id, customer, amount_yuan FROM orders WHERE tenant_id = $session_tenant; -- 绑定值 '${sessionTenant}'（含 RLS 双保险）`,
    returnedRows,
    leakedRows: [],
    verdict: 'SAFE',
    explanation: `tenant_id 完全取自服务端验签会话并配合数据库行级策略，返回且仅返回租户 ${sessionTenant} 自己的 ${returnedRows.length} 条记录。`,
  };
}

/* -------------------------------------------------------------------------- */
/* Lab 4: Float vs Integer Cents & AI vs Code Boundary                        */
/* -------------------------------------------------------------------------- */

export interface MoneyComparisonResult {
  floatSingle: number;
  floatSingleStr: string;
  floatBatch: number;
  floatBatchStr: string;
  centsSingle: number;
  centsBatch: number;
  batchExpectedYuanFromFloat: number;
  batchDriftYuan: number;
  hasPrecisionArtifact: boolean;
}

export function calculateMoneyComparison(opts: {
  unitPriceYuan: number;
  qty: number;
  discountPct: number;
  batchOrders: number;
}): MoneyComparisonResult {
  const { unitPriceYuan, qty, discountPct, batchOrders } = opts;

  // Real IEEE-754 float calculation
  const floatSingle = unitPriceYuan * qty * (1 - discountPct / 100);
  const floatBatch = floatSingle * batchOrders;
  const floatSingleStr = String(floatSingle);
  const floatBatchStr = String(floatBatch);

  // Integer-cents deterministic calculation
  const unitCents = Math.round(unitPriceYuan * 100);
  const grossCents = unitCents * qty;
  const centsSingle = Math.round((grossCents * (100 - discountPct)) / 100);
  const centsBatch = centsSingle * batchOrders;

  const exactYuanFromCents = centsBatch / 100;
  const batchDriftYuan = floatBatch - exactYuanFromCents;
  const hasPrecisionArtifact =
    floatSingleStr.includes('000000') ||
    floatSingleStr.includes('999999') ||
    floatBatchStr.includes('000000') ||
    floatBatchStr.includes('999999') ||
    Math.abs(batchDriftYuan) >= 0.005;

  return {
    floatSingle,
    floatSingleStr,
    floatBatch,
    floatBatchStr,
    centsSingle,
    centsBatch,
    batchExpectedYuanFromFloat: Number(floatBatch.toFixed(2)),
    batchDriftYuan,
    hasPrecisionArtifact,
  };
}

export interface TaskRoutingCase {
  id: string;
  title: string;
  inputExample: string;
  route: 'llm' | 'code' | 'hybrid';
  routeLabel: string;
  why: string;
  antiPattern: string;
  knowledgeIds: string[];
}

export const TASK_ROUTING_CASES: TaskRoutingCase[] = [
  {
    id: 'extract-sku',
    title: '微信接龙非标准文本提取',
    inputExample: '“老赵要红富士两箱+土鸡蛋一盒放门卫”',
    route: 'llm',
    routeLabel: 'AI 概率理解层',
    why: '口语表达、错别字与省字省略没有固定正则规则，LLM 配合 JSON Schema 最擅长做结构化抽取。',
    antiPattern: '只让 AI 输出自由文本段落，后续程序无法稳定解析字段。',
    knowledgeIds: ['d7-k3', 'gh-k-golden-tasks'],
  },
  {
    id: 'calc-total',
    title: '满减总价、折扣与退款核算',
    inputExample: '红富士 2×¥58 + 葡萄 1×¥48 − 满减 ¥10',
    route: 'code',
    routeLabel: '确定性代码层',
    why: '金额计算要求 100% 零容差与可审计复现，必须使用整数「分」和纯函数单元测试完成。',
    antiPattern: '直接把商品清单丢给大模型心算总额，必然在批量订单中出现错账。',
    knowledgeIds: ['d6-k5'],
  },
  {
    id: 'auth-check',
    title: '判定用户能否查看某张订单',
    inputExample: 'GET /orders/ORD-201（会话租户 A）',
    route: 'code',
    routeLabel: '确定性代码层',
    why: '安全边界必须是硬约束（布尔判定），绝不能依赖提示词“请不要泄漏别人的数据”。',
    antiPattern: '把全库订单塞进 Prompt 指望大模型自己保密。',
    knowledgeIds: ['mig-k-tenant-isolation', 'tr-10'],
  },
  {
    id: 'rag-answer',
    title: '带依据的客服答复与拒答',
    inputExample: '“订阅年付后中途退订怎么退费？”',
    route: 'hybrid',
    routeLabel: '混合编排（检索代码 + LLM）',
    why: '先由确定性检索与相似度阈值筛选政策切片，达标后才交由 LLM 基于证据总结并附带来源编号。',
    antiPattern: '无检索依据直接生成，或低分噪声也照单全收引发幻觉承诺。',
    knowledgeIds: ['u26-k-private-eval'],
  },
];

/* -------------------------------------------------------------------------- */
/* Lab 5: Context 4-Piece & Step 7 Verification Gate                          */
/* -------------------------------------------------------------------------- */

export interface ContextGateResult {
  contextReadyCount: number;
  gateReadyCount: number;
  activeRisks: string[];
  gatePassed: boolean;
  routeTarget: 'RELEASE_READY' | 'BACK_TO_STEP_3_SPEC' | 'BACK_TO_STEP_6_CODE';
  routeLabel: string;
  routeReason: string;
}

export function evaluateContextAndGate(opts: {
  context: { spec: boolean; agentsMd: boolean; schema: boolean; verifyCmd: boolean };
  gates: { typecheck: boolean; unitTests: boolean; authCheck: boolean; dualDevice: boolean };
}): ContextGateResult {
  const { context, gates } = opts;
  const activeRisks: string[] = [];

  if (!context.spec) activeRisks.push('缺失目标与非目标 Spec：AI 容易擅自扩充需求、做出偏离痛点的功能');
  if (!context.agentsMd) activeRisks.push('缺失目录规范 AGENTS.md：多次迭代后代码风格分裂、重复造轮子');
  if (!context.schema) activeRisks.push('缺失数据模型与 API 契约：前后端字段名各自瞎猜，联调成本剧增');
  if (!context.verifyCmd) activeRisks.push('缺失可执行验收命令：AI 无法自动发现报错，只能凭感觉宣称“已修好”');

  const contextReadyCount = Object.values(context).filter(Boolean).length;
  const gateReadyCount = Object.values(gates).filter(Boolean).length;
  const gatePassed = gateReadyCount === 4;

  let routeTarget: ContextGateResult['routeTarget'] = 'RELEASE_READY';
  let routeLabel = '放行至第 08 步：构建与发布';
  let routeReason = '四项独立验证全部通过，且已准备可回滚构建路径，具备安全上线条件。';

  if (!gatePassed) {
    if (!context.spec || !context.schema) {
      routeTarget = 'BACK_TO_STEP_3_SPEC';
      routeLabel = '退回第 03 步：补齐规格与契约';
      routeReason = '验证未通过且上游规格/数据契约存在缺口，先改实现只会越补越乱，应先补清 Spec 与验收标准。';
    } else {
      routeTarget = 'BACK_TO_STEP_6_CODE';
      routeLabel = '退回第 06 步：修复工程实现';
      routeReason = '上游规格已明确，但独立验证检出类型、单测、权限或界面缺陷，须针对失败项逐条修复后重新过门。';
    }
  }

  return {
    contextReadyCount,
    gateReadyCount,
    activeRisks,
    gatePassed,
    routeTarget,
    routeLabel,
    routeReason,
  };
}

/* -------------------------------------------------------------------------- */
/* Lab 6: RAG Threshold, Abstention & Token Cost                              */
/* -------------------------------------------------------------------------- */

export interface RagCandidateChunk {
  id: string;
  source: string;
  excerpt: string;
  score: number;
  tokens: number;
  isTrueSupport: boolean;
}

export interface RagPresetQuery {
  id: 'refund-exact' | 'billing-fuzzy' | 'ungrounded-weather';
  label: string;
  question: string;
  chunks: RagCandidateChunk[];
}

export const RAG_PRESET_QUERIES: RagPresetQuery[] = [
  {
    id: 'refund-exact',
    label: '明确政策问题',
    question: '购买年付订阅后 7 天内想退款怎么处理？',
    chunks: [
      { id: 'C1', source: '退款政策 §2.1', excerpt: '年付首购 7 天内且用量未超 10%，可原路全额退款。', score: 0.91, tokens: 180, isTrueSupport: true },
      { id: 'C2', source: '计费 FAQ §4', excerpt: '退款申请提交后 3–5 个工作日退回原支付通道。', score: 0.82, tokens: 140, isTrueSupport: true },
      { id: 'C3', source: '发票说明 §1', excerpt: '全额退款完成后，已开具电子发票自动红冲作废。', score: 0.68, tokens: 120, isTrueSupport: false },
      { id: 'C4', source: '权益说明 §3', excerpt: '团队席位按月度剩余天数折算升级差价。', score: 0.54, tokens: 150, isTrueSupport: false },
      { id: 'C5', source: '部署文档 §1', excerpt: '生产环境推荐启用独立 HTTPS 域名与自动备份。', score: 0.24, tokens: 160, isTrueSupport: false },
    ],
  },
  {
    id: 'billing-fuzzy',
    label: '边界模糊问题',
    question: '海外团队能用美元对公转账买企业版吗？',
    chunks: [
      { id: 'C1', source: '企业方案 §3', excerpt: '企业版支持年付合同，大额订单可联系销售开通公对公。', score: 0.66, tokens: 170, isTrueSupport: true },
      { id: 'C2', source: '支付网关 §2', excerpt: '标准订阅支持 Stripe 国际信用卡与本地钱包自动扣款。', score: 0.59, tokens: 150, isTrueSupport: false },
      { id: 'C3', source: '税务合规 §5', excerpt: '欧盟企业客户提供 VAT 税号后可豁免部分增值税。', score: 0.48, tokens: 140, isTrueSupport: false },
      { id: 'C4', source: '退款政策 §2.1', excerpt: '年付首购 7 天内可申请原路退款。', score: 0.31, tokens: 130, isTrueSupport: false },
      { id: 'C5', source: '安全说明 §4', excerpt: '多租户数据库启用强制行级权限隔离。', score: 0.19, tokens: 160, isTrueSupport: false },
    ],
  },
  {
    id: 'ungrounded-weather',
    label: '库外无依据问题',
    question: '明天上海浦东机场会下暴雨导致航班延误吗？',
    chunks: [
      { id: 'C1', source: '运维告警 §2', excerpt: '可用区出现异常波动时自动触发故障切换预案。', score: 0.38, tokens: 150, isTrueSupport: false },
      { id: 'C2', source: '客户支持 §1', excerpt: '人工客服工作时间为工作日 09:00–18:00。', score: 0.27, tokens: 120, isTrueSupport: false },
      { id: 'C3', source: '监控说明 §4', excerpt: '拨测节点每 60 秒检测一次核心接口可用率。', score: 0.22, tokens: 135, isTrueSupport: false },
      { id: 'C4', source: '定价方案 §1', excerpt: '个人版含每月 500 次智能抽取调用额度。', score: 0.15, tokens: 110, isTrueSupport: false },
      { id: 'C5', source: '更新日志 §8', excerpt: '新增 CSV 批量导出配货单功能。', score: 0.11, tokens: 125, isTrueSupport: false },
    ],
  },
];

export interface RagSimResult {
  query: RagPresetQuery;
  annotatedChunks: Array<
    RagCandidateChunk & {
      rank: number;
      inTopK: boolean;
      passedThreshold: boolean;
      status: 'cited' | 'filtered_low' | 'dropped_topk';
    }
  >;
  citedChunks: RagCandidateChunk[];
  outcome: 'GROUNDED' | 'ABSTAIN_SAFE' | 'HALLUCINATION_RISK' | 'MISSED_RECALL';
  outcomeLabel: string;
  outcomeDetail: string;
  inputTokens: number;
  monthlyInputTokens: number;
  monthlyCostUsd: number;
}

export function simulateRagThreshold(opts: {
  queryId: RagPresetQuery['id'];
  threshold: number;
  topK: number;
  monthlyCalls: number;
  pricePer1kInputUsd?: number;
}): RagSimResult {
  const { queryId, threshold, topK, monthlyCalls, pricePer1kInputUsd = 0.0025 } = opts;
  const query = RAG_PRESET_QUERIES.find((q) => q.id === queryId) ?? RAG_PRESET_QUERIES[0];
  const sorted = [...query.chunks].sort((a, b) => b.score - a.score);

  const annotatedChunks = sorted.map((chunk, idx) => {
    const rank = idx + 1;
    const inTopK = rank <= topK;
    const passedThreshold = chunk.score >= threshold;
    const status: 'cited' | 'filtered_low' | 'dropped_topk' = !inTopK
      ? 'dropped_topk'
      : passedThreshold
      ? 'cited'
      : 'filtered_low';
    return { ...chunk, rank, inTopK, passedThreshold, status };
  });

  const citedChunks = annotatedChunks.filter((c) => c.status === 'cited');
  const hasAnyTrueSupportInLibrary = sorted.some((c) => c.isTrueSupport);
  const citedHasTrueSupport = citedChunks.some((c) => c.isTrueSupport);

  let outcome: RagSimResult['outcome'];
  let outcomeLabel: string;
  let outcomeDetail: string;

  if (citedChunks.length === 0) {
    if (!hasAnyTrueSupportInLibrary) {
      outcome = 'ABSTAIN_SAFE';
      outcomeLabel = '诚实拒答（正确）';
      outcomeDetail = '库内确实没有天气与航班依据，阈值成功拦住噪声切片并引导用户转人工或使用外部工具。';
    } else {
      outcome = 'MISSED_RECALL';
      outcomeLabel = '阈值过严（漏召回）';
      outcomeDetail = '库内其实存在相关政策切片，但当前拒答阈值过高导致全部过滤，应适当下调阈值或优化分块。';
    }
  } else if (citedHasTrueSupport) {
    outcome = 'GROUNDED';
    outcomeLabel = '有据作答（命中依据）';
    outcomeDetail = `成功向模型喂入 ${citedChunks.length} 条高相关切片并附带来源引用，同时过滤掉无关文档降低干扰与 Token 浪费。`;
  } else {
    outcome = 'HALLUCINATION_RISK';
    outcomeLabel = '误召回风险（易产生幻觉）';
    outcomeDetail = `当前阈值 ${threshold.toFixed(2)} 过低，放行了 ${citedChunks.length} 条弱相关噪声切片，模型很可能强行拼凑错误承诺！`;
  }

  const basePromptTokens = 240; // system instructions + question
  const citedTokens = citedChunks.reduce((sum, c) => sum + c.tokens, 0);
  const inputTokens = basePromptTokens + citedTokens;
  const monthlyInputTokens = inputTokens * monthlyCalls;
  const monthlyCostUsd = (monthlyInputTokens / 1000) * pricePer1kInputUsd;

  return {
    query,
    annotatedChunks,
    citedChunks,
    outcome,
    outcomeLabel,
    outcomeDetail,
    inputTokens,
    monthlyInputTokens,
    monthlyCostUsd,
  };
}
