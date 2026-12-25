import assert from 'node:assert/strict';
import test from 'node:test';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';
import {
  ZHIDA_CROSS_TENANT_CHUNKS,
  ZHIDA_SAMPLE_CHUNKS,
} from '../data/zhidaCloudCaseData.ts';
import { LAB_HOME_PROJECT, PRINCIPLE_LABS } from './principleLabs.ts';
import {
  CHUNKING_SAMPLE_DOCS,
  ZHIDA_PRINCIPLE_LABS,
  simulateDocumentChunking,
  simulateHybridFusion,
  simulateZhidaSafetyPipeline,
} from './zhidaPrincipleLabs.ts';
import { buildSimulatedRagAnswer } from './zhidaRagSimulator.ts';

test('智答云 5 套交互原理与项目归属映射均锚定真实 431 知识 ID', () => {
  assert.equal(ZHIDA_PRINCIPLE_LABS.length, 5);
  for (const lab of ZHIDA_PRINCIPLE_LABS) {
    assert.ok(lab.knowledgeIds.length > 0);
    for (const id of lab.knowledgeIds) {
      assert.ok(REAL_KNOWLEDGE_BY_ID[id], `智答云原理 ${lab.id} 引用无效 ID: ${id}`);
    }
  }

  for (const lab of PRINCIPLE_LABS) {
    assert.ok(
      LAB_HOME_PROJECT[lab.id] === 'order' || LAB_HOME_PROJECT[lab.id] === 'zhida',
      `实验 ${lab.id} 缺失项目归属映射`
    );
  }
  assert.equal(LAB_HOME_PROJECT['rag-cost'], 'zhida');
});

test('文档切块与滑窗模拟准确检测语义断裂与重叠冗余', () => {
  const doc = CHUNKING_SAMPLE_DOCS[0];
  const broken = simulateDocumentChunking({
    text: '前面是一段很长的前置说明用来把关键规则精准推到切块边界位置。' + doc.criticalFact + '后面继续补充审批与到账说明。',
    chunkSize: 40,
    overlap: 0,
    criticalFact: doc.criticalFact,
  });
  assert.equal(broken.factSplitWarning, true);
  assert.equal(broken.overlapRatioPct, 0);

  const healthy = simulateDocumentChunking({
    text: doc.text,
    chunkSize: 120,
    overlap: 25,
    criticalFact: doc.criticalFact,
  });
  assert.equal(healthy.factSplitWarning, false);
  assert.ok(healthy.factPreservedCount >= 1);
  assert.ok(healthy.overlapRatioPct > 0);
});

test('混合检索融合排序正确展示 BM25 与向量的互补优势', () => {
  const code429 = simulateHybridFusion({ presetId: 'exact-429', keywordAlpha: 0.7 });
  assert.equal(code429.bm25TopId, 'D1');
  assert.equal(code429.vectorTopId, 'D2');
  assert.equal(code429.goldWonByFused, true);

  const semantic = simulateHybridFusion({ presetId: 'semantic-refund', keywordAlpha: 0.25 });
  assert.equal(semantic.bm25TopId, 'D2');
  assert.equal(semantic.vectorTopId, 'D1');
  assert.equal(semantic.goldWonByFused, true);
});

test('智答云防注入、限流与降级链路模拟准确区分全部结果态', () => {
  assert.equal(
    simulateZhidaSafetyPipeline({
      scenarioId: 'normal',
      rateLimitOn: true,
      injectionGuardOn: true,
      fallbackOn: true,
    }).verdict,
    'SAFE_ANSWER'
  );
  assert.equal(
    simulateZhidaSafetyPipeline({
      scenarioId: 'prompt-injection',
      rateLimitOn: true,
      injectionGuardOn: true,
      fallbackOn: true,
    }).verdict,
    'SAFE_BLOCKED'
  );
  assert.equal(
    simulateZhidaSafetyPipeline({
      scenarioId: 'prompt-injection',
      rateLimitOn: true,
      injectionGuardOn: false,
      fallbackOn: true,
    }).verdict,
    'SECURITY_LEAK'
  );
  assert.equal(
    simulateZhidaSafetyPipeline({
      scenarioId: 'llm-timeout',
      rateLimitOn: true,
      injectionGuardOn: true,
      fallbackOn: true,
    }).verdict,
    'DEGRADED_EXCERPT'
  );
  assert.equal(
    simulateZhidaSafetyPipeline({
      scenarioId: 'llm-timeout',
      rateLimitOn: true,
      injectionGuardOn: true,
      fallbackOn: false,
    }).verdict,
    'HARD_CRASH'
  );
  assert.equal(
    simulateZhidaSafetyPipeline({
      scenarioId: 'quota-429',
      rateLimitOn: true,
      injectionGuardOn: true,
      fallbackOn: true,
    }).verdict,
    'RATE_LIMITED'
  );
});

test('跨租户切片严格隔离且自定义拒答阈值生效', () => {
  assert.ok(ZHIDA_CROSS_TENANT_CHUNKS.every((c) => c.tenantScope === 'tea-shop'));
  assert.ok(ZHIDA_SAMPLE_CHUNKS.every((c) => c.tenantScope === 'demo-corp'));

  const strict = buildSimulatedRagAnswer('退款几天到账？', ZHIDA_SAMPLE_CHUNKS, {
    threshold: 0.99,
  });
  assert.equal(strict.refused, true);
  assert.equal(strict.allScored.length, ZHIDA_SAMPLE_CHUNKS.length);
});
