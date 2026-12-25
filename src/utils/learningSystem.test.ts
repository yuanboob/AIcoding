import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAiCollaborationPack, EMPTY_BUSINESS_WORKBENCH } from './learningSystem.ts';

test('buildAiCollaborationPack generates structured markdown prompt template', () => {
  const md = buildAiCollaborationPack({
    title: '支付回调幂等',
    subtitle: '团长订单助手',
    knowledgeIds: ['pf-k-payment'],
  });
  assert.ok(md.includes('支付回调幂等'));
  assert.ok(md.includes('pf-k-payment'));
  assert.ok(md.includes('非真实 AI / LLM 调用'));
});

test('EMPTY_BUSINESS_WORKBENCH initializes empty lists cleanly', () => {
  assert.equal(EMPTY_BUSINESS_WORKBENCH.competitors.length, 0);
  assert.equal(EMPTY_BUSINESS_WORKBENCH.leads.length, 0);
  assert.equal(EMPTY_BUSINESS_WORKBENCH.reports.length, 0);
});
