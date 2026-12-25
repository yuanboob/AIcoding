import assert from 'node:assert/strict';
import test from 'node:test';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';
import { ORIGINAL_SECTIONS } from '../data/repoOriginalSections.ts';
import {
  SECTION_VISUAL_GUIDES,
  getMatchedKnowledgeForSection,
} from '../data/sectionVisualGuides.ts';

test('SECTION_VISUAL_GUIDES covers all 107 ORIGINAL_SECTIONS uniquely with no missing guides', () => {
  const expectedIds = new Set(ORIGINAL_SECTIONS.map((s) => s.secId));
  assert.equal(expectedIds.size, ORIGINAL_SECTIONS.length, 'ORIGINAL_SECTIONS secId should be unique');

  const missing = ORIGINAL_SECTIONS.filter((s) => !SECTION_VISUAL_GUIDES[s.secId]).map(
    (s) => s.secId
  );
  assert.deepEqual(missing, [], `Missing visual guides for: ${missing.join(', ')}`);

  const extras = Object.keys(SECTION_VISUAL_GUIDES).filter((id) => !expectedIds.has(id));
  assert.deepEqual(extras, [], `Unexpected orphan visual guide IDs: ${extras.join(', ')}`);
});

test('every visual guide has a well-formed diagram archetype and concrete takeaways/pitfall/check', () => {
  for (const sec of ORIGINAL_SECTIONS) {
    const g = SECTION_VISUAL_GUIDES[sec.secId];
    assert.ok(g, `Guide missing for ${sec.secId}`);
    assert.equal(g.secId, sec.secId);
    assert.ok(g.diagram.caption.trim().length >= 8, `Empty caption on ${sec.secId}`);
    assert.ok(g.takeaways.length >= 2, `Need >=2 takeaways on ${sec.secId}`);
    assert.ok(g.pitfall.trim().length >= 6, `Empty pitfall on ${sec.secId}`);
    assert.ok(g.checkItem.trim().length >= 6, `Empty checkItem on ${sec.secId}`);
    assert.ok(g.keywords.length >= 2, `Need >=2 keywords on ${sec.secId}`);

    if (g.diagram.kind === 'flow') {
      assert.ok(
        g.diagram.steps.length >= 3 && g.diagram.steps.length <= 5,
        `Flow steps count out of range on ${sec.secId}`
      );
      if (g.diagram.feedback) {
        assert.ok(g.diagram.feedback.fromIdx >= 0 && g.diagram.feedback.fromIdx < g.diagram.steps.length);
        assert.ok(g.diagram.feedback.toIdx >= 0 && g.diagram.feedback.toIdx < g.diagram.steps.length);
      }
    } else if (g.diagram.kind === 'compare') {
      assert.ok(
        g.diagram.columns.length >= 2 && g.diagram.columns.length <= 3,
        `Compare columns out of range on ${sec.secId}`
      );
      for (const col of g.diagram.columns) {
        assert.ok(col.points.length >= 2, `Column needs >=2 points on ${sec.secId}`);
        assert.ok(col.whenToUse.trim().length > 0, `Column needs whenToUse on ${sec.secId}`);
      }
    } else if (g.diagram.kind === 'layers') {
      assert.ok(
        g.diagram.layers.length >= 3 && g.diagram.layers.length <= 4,
        `Layers count out of range on ${sec.secId}`
      );
    } else if (g.diagram.kind === 'gate') {
      assert.ok(
        g.diagram.checks.length >= 3 && g.diagram.checks.length <= 4,
        `Gate checks count out of range on ${sec.secId}`
      );
    }
  }
});

test('all relatedHints point to real verified IDs inside REAL_KNOWLEDGE_BY_ID', () => {
  const broken: string[] = [];
  for (const [secId, guide] of Object.entries(SECTION_VISUAL_GUIDES)) {
    for (const id of guide.relatedHints ?? []) {
      if (!REAL_KNOWLEDGE_BY_ID[id]) {
        broken.push(`${secId} -> ${id}`);
      }
    }
  }
  assert.deepEqual(broken, [], `Broken relatedHints IDs: ${broken.join(', ')}`);
});

test('getMatchedKnowledgeForSection returns real non-duplicate items cleanly', () => {
  const sec = ORIGINAL_SECTIONS.find((s) => s.secId === '3.2')!;
  const items = getMatchedKnowledgeForSection(sec, SECTION_VISUAL_GUIDES['3.2'], [], 4);
  assert.ok(items.length >= 2);
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
});
