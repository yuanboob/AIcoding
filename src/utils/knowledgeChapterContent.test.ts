import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatSectionHeading,
  getDomainKnowledgeGroups,
  getStageKnowledgeEntries,
} from '../data/knowledgeChapterContent.ts';
import { ORIGINAL_SECTIONS } from '../data/repoOriginalSections.ts';

test('formatSectionHeading cleans duplicate numeric and p1 prefixes cleanly', () => {
  const sec22 = ORIGINAL_SECTIONS.find((s) => s.secId === '2-2');
  assert.ok(sec22);
  const formatted22 = formatSectionHeading(sec22);
  assert.equal(formatted22.code, '2-2');
  assert.ok(formatted22.cleanTitle.startsWith('TypeScript'));

  const secP1 = ORIGINAL_SECTIONS.find((s) => s.secId === 'p1-eval-driven');
  assert.ok(secP1);
  const formattedP1 = formatSectionHeading(secP1);
  assert.equal(formattedP1.code, 'p1-eval-driven');
  assert.ok(formattedP1.cleanTitle.startsWith('评测驱动开发'));
});

test('domain groups reconcile all 431 items with zero duplicates and all 10 stages have real content', () => {
  const seen = new Set<string>();
  for (let d = 1; d <= 8; d++) {
    const groups = getDomainKnowledgeGroups(d);
    assert.ok(groups.length > 0, `领域 ${d} 应有至少一个模块分组`);
    for (const g of groups) {
      for (const e of g.entries) {
        assert.equal(seen.has(e.item.id), false, `重复条目 ${e.item.id}`);
        seen.add(e.item.id);
      }
    }
  }
  assert.equal(seen.size, 431);

  for (let s = 0; s <= 9; s++) {
    const entries = getStageKnowledgeEntries(s);
    assert.ok(entries.length > 0, `Stage ${s} 应能映射到真实知识条目`);
  }
});
