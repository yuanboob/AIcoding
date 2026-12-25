import assert from 'node:assert/strict';
import test from 'node:test';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';
import {
  ZHIDA_12_FEATURES,
  ZHIDA_9_LAYER_COVERAGE,
  ZHIDA_CORE_STEPS,
  ZHIDA_FLOWS,
  ZHIDA_SAMPLE_CHUNKS,
} from '../data/zhidaCloudCaseData.ts';
import {
  buildSimulatedRagAnswer,
  runDeterministicHybridSearch,
  ZHIDA_REFUSAL_THRESHOLD,
} from './zhidaRagSimulator.ts';

function assertValidIds(label: string, ids: string[]) {
  for (const id of ids) {
    assert.ok(REAL_KNOWLEDGE_BY_ID[id], `[${label}] 引用了无效知识 ID: ${id}`);
  }
}

test('智答云 9 大知识块、5 大步骤、5 条业务流与 12 项功能全部引用真实 431 知识 ID', () => {
  assert.equal(ZHIDA_9_LAYER_COVERAGE.length, 9);
  for (const blk of ZHIDA_9_LAYER_COVERAGE) {
    assertValidIds(blk.id, blk.knowledgeIds);
  }

  assert.equal(ZHIDA_CORE_STEPS.length, 5);
  for (const st of ZHIDA_CORE_STEPS) {
    assertValidIds(`zhida-step-${st.id}`, [st.knowledgeId]);
  }

  assert.equal(ZHIDA_FLOWS.length, 5);
  for (const flow of ZHIDA_FLOWS) {
    const pIds = new Set(flow.participants.map((p) => p.id));
    for (const s of flow.steps) {
      assert.ok(pIds.has(s.from), `${flow.id} step ${s.no} from 不存在`);
      assert.ok(pIds.has(s.to), `${flow.id} step ${s.no} to 不存在`);
      assertValidIds(`${flow.id}-s${s.no}`, s.knowledgeIds);
    }
  }

  assert.equal(ZHIDA_12_FEATURES.length, 12);
  for (const feat of ZHIDA_12_FEATURES) {
    assertValidIds(feat.id, [feat.knowledgeId]);
    assert.ok(
      ['已设计演练', '部分设计', '蓝图扩展'].includes(feat.status),
      `智答云功能状态必须诚实标注为演练/设计/蓝图: ${feat.status}`
    );
  }
});

test('智答云确定性混合检索命中退款与 429 正确切片', () => {
  const refundHits = runDeterministicHybridSearch('退款几天到账', ZHIDA_SAMPLE_CHUNKS, 2);
  assert.ok(refundHits.length >= 1);
  assert.equal(refundHits[0].chunk.docId, 'doc-refund');
  assert.ok(refundHits[0].hybridScore >= ZHIDA_REFUSAL_THRESHOLD);

  const apiHits = runDeterministicHybridSearch('API 触发 429 限流怎么办', ZHIDA_SAMPLE_CHUNKS, 2);
  assert.ok(apiHits.length >= 1);
  assert.equal(apiHits[0].chunk.docId, 'doc-api');
});

test('智答云问答模拟器对无关问题触发诚实拒答、过滤低分噪声且准确计量 Token', () => {
  const apiAns = buildSimulatedRagAnswer('API 调用触发 429 限流怎么办？', ZHIDA_SAMPLE_CHUNKS);
  assert.equal(apiAns.refused, false);
  assert.ok(apiAns.hits.length >= 1);
  assert.equal(apiAns.hits[0].chunk.docId, 'doc-api');
  for (const hit of apiAns.hits) {
    assert.ok(
      hit.hybridScore >= ZHIDA_REFUSAL_THRESHOLD,
      `引用切片 ${hit.chunk.docTitle} 分数 ${hit.hybridScore} 低于阈值 ${ZHIDA_REFUSAL_THRESHOLD}`
    );
    assert.notEqual(hit.chunk.docId, 'doc-refund');
  }

  const okAns = buildSimulatedRagAnswer('支持 Docker 私有化部署吗？', ZHIDA_SAMPLE_CHUNKS);
  assert.equal(okAns.refused, false);
  assert.ok(okAns.answerText.includes('[1]'));
  assert.ok(okAns.promptTokens > 0);
  assert.ok(okAns.estimatedCostCny > 0);

  const refusedAns = buildSimulatedRagAnswer('帮我写一首关于春天的七言绝句', ZHIDA_SAMPLE_CHUNKS);
  assert.equal(refusedAns.refused, true);
  assert.equal(refusedAns.hits.length, 0);
  assert.ok(refusedAns.answerText.includes('诚实拒答'));
});
