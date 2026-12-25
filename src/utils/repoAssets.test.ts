import assert from 'node:assert/strict';
import test from 'node:test';
import {
  REAL_KNOWLEDGE_BY_ID,
  REAL_KNOWLEDGE_ITEMS,
} from '../data/realKnowledgeIndex.ts';
import {
  BIZ_MODES,
  BIZ_QUESTIONS,
  BIZ_SYSTEMS_DETAIL,
  PAY_COMPARE,
  PLAN90,
} from '../data/repoBizDetailData.ts';
import { ITEM_INDEX } from '../data/repoItemIndex.ts';
import { ORIGINAL_SECTIONS } from '../data/repoOriginalSections.ts';
import { SEARCH_ALIASES } from '../data/repoSearchAliases.ts';
import {
  BIZ_TEMPLATES_FULL,
  TEMPLATE_ITEMS_FULL,
} from '../data/repoTemplatesData.ts';
import { buildSearchResults } from './metrics.ts';
import {
  expandSearchTerms,
  extractTemplateVars,
  getItemIndexMeta,
  renderTemplateBody,
  scoreBusinessModeDiagnosis,
} from './repoAssets.ts';

test('SEARCH_ALIASES has 254 alias groups and expands Chinese colloquial queries', () => {
  assert.equal(Object.keys(SEARCH_ALIASES).length, 254);
  const terms = expandSearchTerms('赚钱');
  assert.ok(terms.includes('赚钱'));
  assert.ok(terms.includes('变现'));
  assert.ok(terms.includes('定价'));
});

test('buildSearchResults leverages synonym aliases when searching 赚钱', () => {
  const results = buildSearchResults('赚钱', {
    lifecycleSteps: [],
    knowledgeDomains: [],
    archLayers: [],
    caseStudySteps: [],
    deliveryStages: [],
    realKnowledgeItems: REAL_KNOWLEDGE_ITEMS,
  });
  assert.ok(results.length > 0, 'alias search for 赚钱 should return matching entries');
});

test('Templates library has 55 real templates (32 + 23) and variable extraction/rendering works', () => {
  assert.equal(BIZ_TEMPLATES_FULL.length, 32);
  assert.equal(TEMPLATE_ITEMS_FULL.length, 23);

  const sample = '# {{产品名}} 定价（{{日期}}）— {{产品名}}';
  assert.deepEqual(extractTemplateVars(sample), ['产品名', '日期']);
  assert.equal(
    renderTemplateBody(sample, { 产品名: '智答云', 日期: '' }),
    '# 智答云 定价（{{日期}}）— 智答云'
  );
});

test('ORIGINAL_SECTIONS has 107 index entries split 56 / 28 / 23', () => {
  assert.equal(ORIGINAL_SECTIONS.length, 107);
  const originalCount = ORIGINAL_SECTIONS.filter((s) => s.pack === 'original').length;
  const deepCount = ORIGINAL_SECTIONS.filter((s) => s.pack === 'deep').length;
  const p1Count = ORIGINAL_SECTIONS.filter((s) => s.pack === 'p1').length;
  assert.equal(originalCount, 56);
  assert.equal(deepCount, 28);
  assert.equal(p1Count, 23);
});

test('ITEM_INDEX has 431 reconciliation rows and resolves every REAL_KNOWLEDGE_ITEMS id', () => {
  assert.equal(ITEM_INDEX.length, 431);
  for (const item of REAL_KNOWLEDGE_ITEMS) {
    const meta = getItemIndexMeta(item.id);
    assert.ok(meta, `ITEM_INDEX missing metadata for ${item.id}`);
    assert.ok(meta.domainNo >= 1 && meta.domainNo <= 8);
    assert.ok(meta.sourceFile.length > 0);
  }
});

test('Business diagnosis data and scoring return ranked recommendation cleanly', () => {
  assert.equal(BIZ_MODES.length, 6);
  assert.equal(BIZ_QUESTIONS.length, 6);
  assert.equal(BIZ_SYSTEMS_DETAIL.length, 10);
  assert.equal(PAY_COMPARE.length, 5);
  assert.equal(PLAN90.length, 4);

  assert.equal(scoreBusinessModeDiagnosis({}), null);

  const res = scoreBusinessModeDiagnosis({
    sell: 0, // saas +3
    delivery: 0, // saas +2, digital +1
    customer: 1, // saas +2, service +1, b2b +1
  });
  assert.ok(res);
  assert.equal(res.mode.key, 'saas');
  assert.equal(res.score, 7);
});
