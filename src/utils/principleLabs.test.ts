import assert from 'node:assert/strict';
import test from 'node:test';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';
import {
  INITIAL_WEBHOOK_SCENARIO,
  PRINCIPLE_LABS,
  TASK_ROUTING_CASES,
  calculateMoneyComparison,
  evaluateContextAndGate,
  simulateHttpRequest,
  simulateRagThreshold,
  simulateTenantQuery,
  simulateWebhookIdempotency,
} from './principleLabs.ts';

test('六大知识原理演示与任务路由用例全部锚定真实 431 知识 ID', () => {
  assert.equal(PRINCIPLE_LABS.length, 6);
  for (const lab of PRINCIPLE_LABS) {
    assert.ok(lab.knowledgeIds.length > 0);
    for (const id of lab.knowledgeIds) {
      assert.ok(REAL_KNOWLEDGE_BY_ID[id], `原理演示 ${lab.id} 引用了无效知识 ID: ${id}`);
    }
  }
  for (const c of TASK_ROUTING_CASES) {
    for (const id of c.knowledgeIds) {
      assert.ok(REAL_KNOWLEDGE_BY_ID[id], `任务路由 ${c.id} 引用了无效知识 ID: ${id}`);
    }
  }
});

test('HTTPS 请求链路模拟准确区分 200 / 304 / 401 / 504', () => {
  assert.equal(
    simulateHttpRequest({ tlsEnabled: true, cacheHit: false, authState: 'valid', dbLatencyMs: 65 }).httpStatus,
    200
  );
  assert.equal(
    simulateHttpRequest({ tlsEnabled: true, cacheHit: true, authState: 'valid', dbLatencyMs: 900 }).httpStatus,
    304
  );
  assert.equal(
    simulateHttpRequest({ tlsEnabled: true, cacheHit: false, authState: 'expired', dbLatencyMs: 65 }).httpStatus,
    401
  );
  assert.equal(
    simulateHttpRequest({ tlsEnabled: true, cacheHit: false, authState: 'valid', dbLatencyMs: 2200 }).httpStatus,
    504
  );
});

test('支付回调验签与幂等模拟准确防止重复入账与伪造回调', () => {
  const safe = simulateWebhookIdempotency(INITIAL_WEBHOOK_SCENARIO, {
    checkSignature: true,
    enforceIdempotency: true,
  });
  assert.equal(safe.anomaly, 'NONE');
  assert.equal(safe.balanceCents, safe.expectedCents);
  assert.equal(safe.ledger.length, 1);

  const unsafe = simulateWebhookIdempotency(INITIAL_WEBHOOK_SCENARIO, {
    checkSignature: false,
    enforceIdempotency: false,
  });
  assert.equal(unsafe.anomaly, 'BOTH');
  assert.ok(unsafe.balanceCents > unsafe.expectedCents);
});

test('多租户隔离模拟准确拦截越权与未登录访问', () => {
  const leak = simulateTenantQuery({
    sessionTenant: 'A',
    requestedTenantParam: 'B',
    policy: 'auth-only',
  });
  assert.equal(leak.verdict, 'CROSS_TENANT_LEAK');
  assert.equal(leak.leakedRows.length, 3);

  const blocked = simulateTenantQuery({
    sessionTenant: 'A',
    requestedTenantParam: 'B',
    policy: 'server-rls',
  });
  assert.equal(blocked.verdict, 'BLOCKED_403');
  assert.equal(blocked.returnedRows.length, 0);

  const safe = simulateTenantQuery({
    sessionTenant: 'A',
    requestedTenantParam: 'A',
    policy: 'server-rls',
  });
  assert.equal(safe.verdict, 'SAFE');
  assert.equal(safe.leakedRows.length, 0);
});

test('整数分算账消除浮点误差且决策门按缺口准确回退', () => {
  const money = calculateMoneyComparison({
    unitPriceYuan: 0.1,
    qty: 3,
    discountPct: 0,
    batchOrders: 1000,
  });
  assert.equal(money.centsSingle, 30);
  assert.equal(money.hasPrecisionArtifact, true);

  const backToSpec = evaluateContextAndGate({
    context: { spec: false, agentsMd: true, schema: true, verifyCmd: true },
    gates: { typecheck: true, unitTests: false, authCheck: true, dualDevice: true },
  });
  assert.equal(backToSpec.routeTarget, 'BACK_TO_STEP_3_SPEC');

  const release = evaluateContextAndGate({
    context: { spec: true, agentsMd: true, schema: true, verifyCmd: true },
    gates: { typecheck: true, unitTests: true, authCheck: true, dualDevice: true },
  });
  assert.equal(release.routeTarget, 'RELEASE_READY');
});

test('RAG 阈值模拟准确区分有据作答、诚实拒答、误召回与漏召回', () => {
  const grounded = simulateRagThreshold({
    queryId: 'refund-exact',
    threshold: 0.7,
    topK: 3,
    monthlyCalls: 10000,
  });
  assert.equal(grounded.outcome, 'GROUNDED');
  assert.equal(grounded.citedChunks.length, 2);

  const abstain = simulateRagThreshold({
    queryId: 'ungrounded-weather',
    threshold: 0.6,
    topK: 3,
    monthlyCalls: 10000,
  });
  assert.equal(abstain.outcome, 'ABSTAIN_SAFE');
  assert.equal(abstain.citedChunks.length, 0);

  const hallRisk = simulateRagThreshold({
    queryId: 'ungrounded-weather',
    threshold: 0.3,
    topK: 3,
    monthlyCalls: 10000,
  });
  assert.equal(hallRisk.outcome, 'HALLUCINATION_RISK');
  assert.ok(hallRisk.citedChunks.length > 0);

  const miss = simulateRagThreshold({
    queryId: 'refund-exact',
    threshold: 0.95,
    topK: 3,
    monthlyCalls: 10000,
  });
  assert.equal(miss.outcome, 'MISSED_RECALL');
});
