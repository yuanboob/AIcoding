import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARCHITECTURE_LAYERS,
  CASE_STUDY_STEPS,
  DEFAULT_COMPLETED_SOPS,
  DELIVERY_STAGES,
  KNOWLEDGE_DOMAINS,
  LIFECYCLE_STEPS,
} from '../data/panoramaData';
import { ERROR_CLINIC_ENTRIES } from '../data/errorClinicData';
import { KNOWLEDGE_WORKED_EXAMPLES } from '../data/knowledgeExamplesData';
import { BIZ_TEMPLATES_FULL, TEMPLATE_ITEMS_FULL } from '../data/repoTemplatesData';
import {
  buildSearchResults,
  calculateRevenueProjection,
  findNextPendingSop,
  getDomainMasteryPercent,
  getSopCompletionPercent,
  getTotalModuleCount,
  getTotalSopCount,
} from './metrics';

test('LIFECYCLE_STEPS maps cleanly to exactly 19 production SOPs', () => {
  assert.equal(LIFECYCLE_STEPS.length, 10);
  assert.equal(getTotalSopCount(LIFECYCLE_STEPS), 19);
});

test('Default progress starts honestly at zero and SOP calculations stay accurate', () => {
  const total = getTotalSopCount(LIFECYCLE_STEPS);
  assert.equal(DEFAULT_COMPLETED_SOPS.length, 0);
  assert.equal(getSopCompletionPercent(DEFAULT_COMPLETED_SOPS, total), 0);
  assert.equal(getSopCompletionPercent(['idea', 'interview', 'competitor'], total), 16);
  assert.equal(getSopCompletionPercent([], 0), 0);

  const firstPending = findNextPendingSop(LIFECYCLE_STEPS, DEFAULT_COMPLETED_SOPS);
  assert.ok(firstPending);
  assert.equal(firstPending.step.id, 1);

  const afterThree = findNextPendingSop(LIFECYCLE_STEPS, ['idea', 'interview', 'competitor']);
  assert.ok(afterThree);
  assert.equal(afterThree.step.id, 2);
  assert.equal(afterThree.sop.key, 'prd');

  const allKeys = LIFECYCLE_STEPS.flatMap((s) => s.sopSteps.map((sop) => sop.key));
  assert.equal(findNextPendingSop(LIFECYCLE_STEPS, allKeys), null);
});

test('Knowledge domain module totals and mastery percent match expectations', () => {
  assert.equal(getTotalModuleCount(KNOWLEDGE_DOMAINS), 32);
  assert.equal(getDomainMasteryPercent(KNOWLEDGE_DOMAINS[0], ['1-0', '1-1']), 50);
  assert.equal(getDomainMasteryPercent(KNOWLEDGE_DOMAINS[0], []), 0);
});

test('calculateRevenueProjection produces accurate MRR, profit, and 12-month compounding', () => {
  const metrics = calculateRevenueProjection({
    mau: 2500,
    conversionPct: 6,
    arpu: 49,
    monthlyGrowthPct: 12,
    costPerUser: 8,
  });

  assert.equal(metrics.paidUsers, 150);
  assert.equal(metrics.mrr, 7350);
  assert.equal(metrics.monthlyCost, 1580);
  assert.equal(metrics.monthlyNetProfit, 5770);
  assert.equal(metrics.grossMargin, 79);
  assert.equal(metrics.projection.length, 12);
  assert.ok(metrics.projection[11].rev > metrics.projection[0].rev);
  assert.ok(metrics.yearTotalRev > metrics.mrr * 12);
});

test('buildSearchResults finds SOPs, worked examples, and templates with deep-link actions', () => {
  const baseSources = {
    lifecycleSteps: LIFECYCLE_STEPS,
    knowledgeDomains: KNOWLEDGE_DOMAINS,
    archLayers: ARCHITECTURE_LAYERS,
    caseStudySteps: CASE_STUDY_STEPS,
    deliveryStages: DELIVERY_STAGES,
    workedExamples: KNOWLEDGE_WORKED_EXAMPLES,
    bizTemplates: BIZ_TEMPLATES_FULL,
    templateItems: TEMPLATE_ITEMS_FULL,
    errorClinicEntries: ERROR_CLINIC_ENTRIES,
  };

  const results = buildSearchResults('pricing', baseSources);
  assert.ok(results.length >= 1);
  assert.equal(results[0].data.kind, 'lifecycle');
  assert.equal(results[0].data.sopKey, 'pricing');

  const caddyHits = buildSearchResults('Caddy', baseSources);
  assert.ok(caddyHits.some((r) => r.navAction?.knowledgeTarget?.exampleId === 'ex-d8-nginx-https'));

  const worktreeHits = buildSearchResults('worktree', baseSources);
  assert.ok(worktreeHits.some((r) => r.navAction?.knowledgeTarget?.exampleId === 'ex-d5-git-worktree'));

  const errHits = buildSearchResults('EADDRINUSE', baseSources);
  assert.ok(
    errHits.some(
      (r) =>
        r.navAction?.knowledgeTarget?.exploreSubTab === 'errors' &&
        r.navAction?.knowledgeTarget?.errorQuery === 'EADDRINUSE'
    )
  );

  const scopeHits = buildSearchResults('Scope Creep', baseSources);
  assert.ok(
    scopeHits.some(
      (r) =>
        r.navAction?.knowledgeTarget?.exploreSubTab === 'errors' &&
        r.navAction?.knowledgeTarget?.errorQuery === 'Scope Creep'
    )
  );

  const tplHits = buildSearchResults('竞品拆解表', baseSources);
  assert.ok(tplHits.some((r) => r.navAction?.knowledgeTarget?.exploreSubTab === 'templates'));

  const empty = buildSearchResults('   ', baseSources);
  assert.equal(empty.length, 0);
});
