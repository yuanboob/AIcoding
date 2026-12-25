import assert from 'node:assert/strict';
import test from 'node:test';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';
import {
  CORE_CONTRASTS,
  GAP_REFINED_NODES,
  INTEGRATION_LEDGER,
  PROJECT_WORKBENCH_DEFS,
  buildProjectAiPackMarkdown,
} from '../data/repoSynthesisData.ts';

test('CORE_CONTRASTS has 4 contrasts with verified knowledge IDs', () => {
  assert.equal(CORE_CONTRASTS.length, 4);
  for (const c of CORE_CONTRASTS) {
    assert.ok(c.relatedIds.length > 0);
    for (const id of c.relatedIds) {
      assert.ok(REAL_KNOWLEDGE_BY_ID[id], `missing contrast id: ${id}`);
    }
  }
});

test('GAP_REFINED_NODES has 7 refined nodes anchored only to verified 431 IDs', () => {
  assert.equal(GAP_REFINED_NODES.length, 7);
  for (const n of GAP_REFINED_NODES) {
    assert.ok(n.domainNo >= 1 && n.domainNo <= 8);
    assert.ok(n.knowledgeIds.length > 0);
    for (const id of n.knowledgeIds) {
      assert.ok(REAL_KNOWLEDGE_BY_ID[id], `missing gap node id: ${id}`);
    }
  }
});

test('INTEGRATION_LEDGER reconciles 33 decisions split 8/12/4/9', () => {
  assert.equal(INTEGRATION_LEDGER.length, 33);
  assert.equal(INTEGRATION_LEDGER.filter((r) => r.disposition === '融入').length, 8);
  assert.equal(INTEGRATION_LEDGER.filter((r) => r.disposition === '转化').length, 12);
  assert.equal(INTEGRATION_LEDGER.filter((r) => r.disposition === '单独放置').length, 4);
  assert.equal(INTEGRATION_LEDGER.filter((r) => r.disposition === '舍弃').length, 9);
});

test('PROJECT_WORKBENCH_DEFS covers 6 progressive projects with valid IDs and AI pack generation', () => {
  assert.equal(PROJECT_WORKBENCH_DEFS.length, 6);
  for (const def of PROJECT_WORKBENCH_DEFS) {
    assert.ok(def.decisions.length >= 2);
    assert.ok(def.tasks.length >= 5);
    assert.ok(def.evidence.length >= 2);
    for (const t of def.tasks) {
      for (const id of t.knowledgeIds) {
        assert.ok(REAL_KNOWLEDGE_BY_ID[id], `missing project ${def.no} id: ${id}`);
      }
    }
    const md = buildProjectAiPackMarkdown(def, '测试规格草稿');
    assert.ok(md.includes('测试规格草稿'));
    assert.ok(md.includes('非真实 AI 调用结果'));
  }
});
