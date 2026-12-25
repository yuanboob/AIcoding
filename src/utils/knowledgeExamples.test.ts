import assert from 'node:assert/strict';
import test from 'node:test';
import { ERROR_CLINIC_ENTRIES } from '../data/errorClinicData.ts';
import {
  getExamplesForDomain,
  getMatchingExamplesForItem,
  KNOWLEDGE_WORKED_EXAMPLES,
} from '../data/knowledgeExamplesData.ts';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';

test('each of the 8 domains has 4 unique worked examples (32 total) with valid related IDs', () => {
  assert.equal(KNOWLEDGE_WORKED_EXAMPLES.length, 32);
  const seenIds = new Set<string>();

  for (let d = 1; d <= 8; d += 1) {
    const list = getExamplesForDomain(d);
    assert.equal(list.length, 4, `domain ${d} should have exactly 4 worked examples`);
    for (const ex of list) {
      assert.ok(!seenIds.has(ex.id), `duplicate example id: ${ex.id}`);
      seenIds.add(ex.id);
      assert.ok(ex.title.trim().length > 0, `empty title for ${ex.id}`);
      assert.ok(ex.what.trim().length > 0, `empty what for ${ex.id}`);
      assert.ok(ex.why.trim().length > 0, `empty why for ${ex.id}`);
      assert.ok(ex.steps.length >= 3, `example ${ex.id} should have >= 3 usage steps`);
      assert.ok(ex.code.trim().length > 20, `example ${ex.id} code should be substantial`);
      assert.ok(
        ex.antiPatternCode.trim().length > 10,
        `example ${ex.id} antiPatternCode should be substantial`
      );
      assert.ok(ex.relatedIds.length > 0, `example ${ex.id} should link >= 1 knowledge item`);
      for (const relId of ex.relatedIds) {
        assert.ok(
          REAL_KNOWLEDGE_BY_ID[relId],
          `example ${ex.id} references unknown knowledge ID: ${relId}`
        );
      }
    }
  }
});


test('getMatchingExamplesForItem returns direct match first and falls back to domain', () => {
  const direct = getMatchingExamplesForItem('concept-25', 3);
  assert.ok(direct.some((ex) => ex.id === 'ex-d3-webhook-idempotent'));

  const fallback = getMatchingExamplesForItem('nonexistent-id-xyz', 6);
  assert.equal(fallback.length, 1);
  assert.equal(fallback[0].domainId, 6);
});

test('ERROR_CLINIC_ENTRIES all link to valid worked examples and real knowledge IDs', () => {
  assert.equal(ERROR_CLINIC_ENTRIES.length, 16);
  const exampleById = new Map(KNOWLEDGE_WORKED_EXAMPLES.map((ex) => [ex.id, ex]));
  const seen = new Set<string>();

  for (const entry of ERROR_CLINIC_ENTRIES) {
    assert.ok(!seen.has(entry.id), `duplicate error clinic id: ${entry.id}`);
    seen.add(entry.id);
    const ex = exampleById.get(entry.exampleId);
    assert.ok(ex, `error clinic ${entry.id} references unknown example: ${entry.exampleId}`);
    assert.equal(
      ex.domainId,
      entry.domainId,
      `error clinic ${entry.id} domain mismatch with ${entry.exampleId}`
    );
    assert.ok(entry.knowledgeIds.length > 0);
    for (const kId of entry.knowledgeIds) {
      assert.ok(
        REAL_KNOWLEDGE_BY_ID[kId],
        `error clinic ${entry.id} references unknown knowledge ID: ${kId}`
      );
    }
  }
});
