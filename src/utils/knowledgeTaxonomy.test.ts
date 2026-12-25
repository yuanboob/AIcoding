import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DOMAIN_ORTHOGONAL_NOTES,
  DOMAIN_TO_LAB,
  STAGE_TAXONOMY,
  getStageRelation,
  getStagesForDomain,
} from '../data/knowledgeTaxonomy.ts';
import { KNOWLEDGE_DOMAINS } from '../data/panoramaData.ts';
import { REPO_GUIDE_STAGES } from '../data/realKnowledgeIndex.ts';
import { PRINCIPLE_LABS } from './principleLabs.ts';

test('十阶段主线与八大领域映射无遗漏、无重叠且实验室 ID 全部有效', () => {
  const labIds = new Set(PRINCIPLE_LABS.map((l) => l.id));
  const stageNos = STAGE_TAXONOMY.map((s) => s.stageNo).sort((a, b) => a - b);
  assert.deepEqual(
    stageNos,
    REPO_GUIDE_STAGES.map((s) => s.no).sort((a, b) => a - b),
    'STAGE_TAXONOMY 必须完整覆盖 Stage 0–9'
  );

  for (const s of STAGE_TAXONOMY) {
    assert.ok(s.primaryDomains.length > 0, `Stage ${s.stageNo} 至少需有一个主归属领域`);
    assert.ok(labIds.has(s.recommendedLabId), `Stage ${s.stageNo} 推荐原理演示 ID 无效`);
    for (const d of s.primaryDomains) {
      assert.ok(d >= 1 && d <= 8);
      assert.ok(!s.supportDomains.includes(d), `Stage ${s.stageNo} 中领域 ${d} 不应同时为主归属与支撑`);
    }
    for (const d of s.supportDomains) {
      assert.ok(d >= 1 && d <= 8);
    }
  }

  for (const dom of KNOWLEDGE_DOMAINS) {
    assert.ok(labIds.has(DOMAIN_TO_LAB[dom.id]), `领域 ${dom.id} 绑定了无效原理演示 ID`);
    const mapped = getStagesForDomain(dom.id);
    if (mapped.primary.length === 0) {
      assert.ok(
        DOMAIN_ORTHOGONAL_NOTES[dom.id]?.isCrossCutting,
        `领域 ${dom.id} 无主阶段时必须诚实标注为横贯能力`
      );
    }
  }
});

test('双向查询函数与矩阵单元格关系严格一致', () => {
  assert.equal(getStageRelation(1, 0), 'primary');
  assert.equal(getStageRelation(5, 0), 'support');
  assert.equal(getStageRelation(2, 0), 'none');
  assert.deepEqual(getStagesForDomain(2).primary, []);
  assert.ok(getStagesForDomain(2).support.includes(2));
  assert.ok(getStagesForDomain(2).support.includes(9));
  assert.deepEqual(getStagesForDomain(5).primary, []);
  assert.ok(getStagesForDomain(5).support.includes(8));
});
