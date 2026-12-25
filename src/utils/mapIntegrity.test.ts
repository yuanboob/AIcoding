import assert from 'node:assert/strict';
import test from 'node:test';
import { BUSINESS_FLOW_CASES } from '../data/businessFlowsData.ts';
import { COVERAGE_ROWS, KNOWLEDGE_GAPS } from '../data/coverageMatrixData.ts';
import {
  DELIVERY_PIPELINE_STEPS,
  DEV_WORKFLOW_STEPS,
  OPS_SYSTEM_ITEMS,
  QA_MATRIX_ROWS,
} from '../data/deliveryOpsData.ts';
import {
  ALL_ARCH_NODES,
  ARCHITECTURE_LAYERS,
  PRODUCT_LIFECYCLE_STAGES,
} from '../data/fullstackMapData.ts';
import {
  REAL_KNOWLEDGE_BY_ID,
  REAL_KNOWLEDGE_ITEMS,
  REAL_KNOWLEDGE_TOTAL,
  REPO_BIZ_SYSTEMS,
  REPO_GUIDE_STAGES,
  REPO_PRODUCT_STEPS,
} from '../data/realKnowledgeIndex.ts';
import {
  ARCH_BRIDGE,
  BUSINESS_BRIDGE,
  CASE_STEP_BRIDGE,
  DELIVERY_BRIDGE,
  DOMAIN_BRIDGE,
  LIFECYCLE_BRIDGE,
} from '../data/prototypeKnowledgeBridge.ts';
import {
  ASSET_LOCKED_STATS,
  CASE_18_FEATURES,
  CREATION_FLOW_10_STEPS,
  GOVERNANCE_SIX_LINKS,
  GOVERNANCE_WORKFLOW_STEPS,
  P0_AND_PRINCIPLE_GAPS,
  PROJECT_PROGRESSION,
} from '../data/masterSpecData.ts';
import type { UnifiedNodeDetail } from '../types/fullstackMap.ts';
import { searchFullstackMap } from './mapSearch.ts';

const BANNED_TITLE = /扣子|Coze|秒哒|Dify|FastGPT|n8n|Roo Code|Lemon Squeezy|Firebase Studio/i;

function assertValidKnowledgeIds(label: string, ids: string[]) {
  for (const id of ids) {
    assert.ok(
      REAL_KNOWLEDGE_BY_ID[id],
      `[${label}] 引用了不存在于仓库 431 条索引中的知识 ID: "${id}"`
    );
  }
}

function assertUnified14Fields(label: string, d: UnifiedNodeDetail) {
  assert.ok(d.name.trim().length > 0, `${label}: 缺少 name`);
  assert.ok(d.stageLabel.trim().length > 0, `${label}: 缺少 stageLabel`);
  assert.ok(d.role.trim().length > 0, `${label}: 缺少 role`);
  assert.ok(d.principle.trim().length > 0, `${label}: 缺少 principle`);
  assert.ok(d.whyNeeded.trim().length > 0, `${label}: 缺少 whyNeeded`);
  assert.ok(d.implementation.trim().length > 0, `${label}: 缺少 implementation`);
  assert.ok(d.relatedTech.length > 0, `${label}: 缺少 relatedTech`);
  assert.ok(d.knowledgeIds.length > 0, `${label}: 缺少 knowledgeIds`);
  assertValidKnowledgeIds(label, d.knowledgeIds);
  assert.ok(d.caseExample.trim().length > 0, `${label}: 缺少 caseExample`);
  assert.ok(d.codeOrRefs.length > 0, `${label}: 缺少 codeOrRefs`);
  assert.ok(d.prerequisites.length > 0, `${label}: 缺少 prerequisites`);
  assert.ok(d.nextTopics.length > 0, `${label}: 缺少 nextTopics`);
  assert.ok(d.practiceTask.trim().length > 0, `${label}: 缺少 practiceTask`);
  assert.ok(d.acceptanceCriteria.length > 0, `${label}: 缺少 acceptanceCriteria`);
}

test('仓库真实知识索引口径完整且无重复、无黑名单工具', () => {
  assert.equal(REAL_KNOWLEDGE_TOTAL, 431);
  assert.equal(REAL_KNOWLEDGE_ITEMS.length, 431);
  assert.equal(Object.keys(REAL_KNOWLEDGE_BY_ID).length, 431);
  assert.equal(REPO_GUIDE_STAGES.length, 10);
  assert.equal(REPO_PRODUCT_STEPS.length, 19);
  assert.equal(REPO_BIZ_SYSTEMS.length, 10);

  for (const item of REAL_KNOWLEDGE_ITEMS) {
    assert.equal(BANNED_TITLE.test(item.title), false, `发现已淘汰工具回到主线: ${item.id} ${item.title}`);
  }
});

test('12 阶段产品全景与子任务全部通过 14 字段与真实 ID 校验', () => {
  assert.equal(PRODUCT_LIFECYCLE_STAGES.length, 12);
  const stageIds = new Set(PRODUCT_LIFECYCLE_STAGES.map((s) => s.id));
  assert.equal(stageIds.size, 12);

  for (const stage of PRODUCT_LIFECYCLE_STAGES) {
    assertUnified14Fields(stage.id, stage.detail);
    for (const task of stage.tasks) {
      assertValidKnowledgeIds(task.id, task.knowledgeIds);
      assertUnified14Fields(task.id, task.detail);
    }
  }
});

test('A-E 五层全栈系统架构所有节点依赖与真实 ID 完整', () => {
  assert.deepEqual(
    ARCHITECTURE_LAYERS.map((l) => l.id),
    ['A', 'B', 'C', 'D', 'E']
  );
  const nodeIdSet = new Set(ALL_ARCH_NODES.map((n) => n.id));
  assert.equal(nodeIdSet.size, ALL_ARCH_NODES.length);

  for (const node of ALL_ARCH_NODES) {
    assertUnified14Fields(node.id, node.detail);
    for (const dep of node.dependsOn) {
      assert.ok(nodeIdSet.has(dep), `架构节点 ${node.id} 依赖不存在节点 ${dep}`);
    }
  }
});

test('5 条核心业务运行与数据流完整且无断链', () => {
  assert.deepEqual(
    BUSINESS_FLOW_CASES.map((f) => f.code),
    ['A', 'B', 'C', 'D', 'E']
  );
  for (const flow of BUSINESS_FLOW_CASES) {
    assertValidKnowledgeIds(`flow-${flow.id}`, flow.knowledgeIds);
    assertUnified14Fields(`flow-${flow.id}`, flow.detail);
    const pSet = new Set(flow.participants.map((p) => p.id));
    assert.ok(flow.steps.length >= 4, `${flow.id} 步骤过少`);
    for (const step of flow.steps) {
      assert.ok(pSet.has(step.from), `${step.id} from 不存在: ${step.from}`);
      assert.ok(pSet.has(step.to), `${step.id} to 不存在: ${step.to}`);
      assertValidKnowledgeIds(step.id, step.knowledgeIds);
    }
  }
});

test('交付运维、QA、覆盖矩阵与缺口清单全部引用真实 ID', () => {
  for (const s of DEV_WORKFLOW_STEPS) assertValidKnowledgeIds(`dev-${s.no}`, s.knowledgeIds);
  for (const s of DELIVERY_PIPELINE_STEPS) assertUnified14Fields(s.id, s.detail);
  for (const q of QA_MATRIX_ROWS) {
    assertValidKnowledgeIds(q.id, q.knowledgeIds);
    assertUnified14Fields(q.id, q.detail);
  }
  for (const o of OPS_SYSTEM_ITEMS) {
    assertValidKnowledgeIds(o.id, o.knowledgeIds);
    assertUnified14Fields(o.id, o.detail);
  }
  for (const row of COVERAGE_ROWS) assertValidKnowledgeIds(row.id, row.knowledgeIds);
  for (const gap of KNOWLEDGE_GAPS) assertValidKnowledgeIds(gap.id, gap.relatedIds);
});

test('原型有机融合桥接表 prototypeKnowledgeBridge 全部引用真实 431 条知识 ID', () => {
  assert.equal(Object.keys(LIFECYCLE_BRIDGE).length, 10);
  assert.equal(Object.keys(DOMAIN_BRIDGE).length, 8);
  assert.equal(Object.keys(ARCH_BRIDGE).length, 7);
  assert.equal(Object.keys(CASE_STEP_BRIDGE).length, 5);
  assert.equal(Object.keys(DELIVERY_BRIDGE).length, 6);
  assert.equal(Object.keys(BUSINESS_BRIDGE).length, 4);

  for (const [key, item] of Object.entries(LIFECYCLE_BRIDGE)) assertValidKnowledgeIds(`lc-${key}`, item.knowledgeIds);
  for (const [key, item] of Object.entries(DOMAIN_BRIDGE)) assertValidKnowledgeIds(`dom-${key}`, item.knowledgeIds);
  for (const [key, item] of Object.entries(ARCH_BRIDGE)) assertValidKnowledgeIds(`arch-${key}`, item.knowledgeIds);
  for (const [key, item] of Object.entries(CASE_STEP_BRIDGE)) assertValidKnowledgeIds(`case-${key}`, item.knowledgeIds);
  for (const [key, item] of Object.entries(DELIVERY_BRIDGE)) assertValidKnowledgeIds(`del-${key}`, item.knowledgeIds);
  for (const [key, item] of Object.entries(BUSINESS_BRIDGE)) assertValidKnowledgeIds(`biz-${key}`, item.knowledgeIds);
});

test('全局搜索能检索真实知识 ID 与跨视图节点', () => {
  assert.ok(searchFullstackMap('d6-k5').some((h) => h.knowledgeId === 'd6-k5'));
  assert.ok(searchFullstackMap('支付').some((h) => h.view === 'flows'));
  assert.equal(searchFullstackMap('   ').length, 0);
});

test('总纲 masterSpecData 真实 ID、18 项案例状态（11+5+2，零已实现）与资产口径完全一致', () => {
  // Creation flow 10 steps (enriched macro methodology)
  assert.equal(CREATION_FLOW_10_STEPS.length, 10);
  for (const step of CREATION_FLOW_10_STEPS) {
    assertValidKnowledgeIds(`creation-step-${step.no}`, step.knowledgeIds);
    assert.ok(step.entryCondition.trim().length > 0, `creation-step-${step.no}: 缺少 entryCondition`);
    assert.ok(step.exitGate.trim().length > 0, `creation-step-${step.no}: 缺少 exitGate`);
    assert.ok(step.failureSignal.trim().length > 0, `creation-step-${step.no}: 缺少 failureSignal`);
    assert.ok(step.antiPattern.trim().length > 0, `creation-step-${step.no}: 缺少 antiPattern`);
    assert.ok(step.lifecycleStepIds.length > 0, `creation-step-${step.no}: 缺少 lifecycleStepIds`);
    for (const lcId of step.lifecycleStepIds) {
      assert.ok(lcId >= 1 && lcId <= 10, `creation-step-${step.no}: 非法 lifecycleStepId ${lcId}`);
    }
    for (const rb of step.rollbackTo ?? []) {
      assert.ok(rb.stepNo >= 1 && rb.stepNo <= 10, `creation-step-${step.no}: 非法 rollbackTo ${rb.stepNo}`);
    }
  }
  assert.equal(CREATION_FLOW_10_STEPS.filter((s) => s.isGate).length, 1);

  // Governance six links (unified micro methodology single source of truth)
  assert.equal(GOVERNANCE_WORKFLOW_STEPS.length, 6);
  assert.equal(GOVERNANCE_SIX_LINKS.length, 6);
  assert.equal(DEV_WORKFLOW_STEPS, GOVERNANCE_WORKFLOW_STEPS);
  for (const step of GOVERNANCE_WORKFLOW_STEPS) {
    assert.ok(step.input.trim().length > 0, `gov-step-${step.no}: 缺少 input`);
    assert.ok(step.output.trim().length > 0, `gov-step-${step.no}: 缺少 output`);
    assert.ok(step.gate.trim().length > 0, `gov-step-${step.no}: 缺少 gate`);
    assert.ok(step.antiPattern.trim().length > 0, `gov-step-${step.no}: 缺少 antiPattern`);
    assertValidKnowledgeIds(`gov-step-${step.no}`, step.knowledgeIds);
    for (const rb of step.rollbackTo ?? []) {
      assert.ok(rb.stepNo >= 1 && rb.stepNo <= 6, `gov-step-${step.no}: 非法 rollbackTo ${rb.stepNo}`);
    }
  }

  // Project progression 6 steps
  assert.equal(PROJECT_PROGRESSION.length, 6);
  for (const proj of PROJECT_PROGRESSION) {
    assertValidKnowledgeIds(`proj-${proj.step}`, [proj.seedId]);
  }

  // Case 18 features: 11 已设计演练 / 5 部分设计 / 2 蓝图扩展, ZERO 已实现
  assert.equal(CASE_18_FEATURES.length, 18);
  assert.equal(CASE_18_FEATURES.filter((f) => f.status === '已设计演练').length, 11);
  assert.equal(CASE_18_FEATURES.filter((f) => f.status === '部分设计').length, 5);
  assert.equal(CASE_18_FEATURES.filter((f) => f.status === '蓝图扩展').length, 2);
  for (const f of CASE_18_FEATURES) {
    assertValidKnowledgeIds(`case-feature-${f.id}`, [f.knowledgeId]);
  }
  for (const [, bridge] of Object.entries(CASE_STEP_BRIDGE)) {
    assert.notEqual(bridge.implStatus, '已实现', '虚构演练案例步骤不得标为已实现');
  }

  // Gaps
  for (const gap of P0_AND_PRINCIPLE_GAPS) {
    assertValidKnowledgeIds(`spec-gap-${gap.id}`, gap.relatedIds);
  }

  // Locked asset stats match actual 431 items
  const actualKinds: Record<string, number> = {};
  const actualLevels: Record<string, number> = {};
  for (const it of REAL_KNOWLEDGE_ITEMS) {
    actualKinds[it.kind] = (actualKinds[it.kind] ?? 0) + 1;
    actualLevels[it.level] = (actualLevels[it.level] ?? 0) + 1;
  }
  assert.equal(ASSET_LOCKED_STATS.total, 431);
  assert.equal(ASSET_LOCKED_STATS.originalTotal - ASSET_LOCKED_STATS.prunedTotal, 431);
  assert.equal(ASSET_LOCKED_STATS.byKind.reduce((s, k) => s + k.count, 0), 431);
  assert.equal(ASSET_LOCKED_STATS.byLevel.reduce((s, l) => s + l.count, 0), 431);
  assert.equal(actualLevels['必备'], 211);
  assert.equal(actualLevels['常用'], 193);
  assert.equal(actualLevels['进阶'], 24);
  assert.equal(actualLevels['选修'], 3);
  assert.equal(actualKinds.knowledge, 277);
  assert.equal(actualKinds.tool, 52);
  assert.equal(actualKinds.concept, 29);
  assert.equal(actualKinds.template, 23);
  assert.equal(actualKinds.trouble, 37);
  assert.equal(actualKinds.scenario, 13);
});
