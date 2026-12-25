import assert from 'node:assert/strict';
import test from 'node:test';
import { ORIGINAL_SECTIONS } from '../data/repoOriginalSections';
import {
  CROSS_STAGE_THEME_GROUPS,
  STAGE_PHASE_META,
  STAGE_VISUAL_GUIDES,
  getStageVisualGuide,
} from '../data/stageVisualData';

test('STAGE_VISUAL_GUIDES covers stages 0..9 with complete narrative and 4 flow nodes', () => {
  assert.equal(STAGE_VISUAL_GUIDES.length, 10);

  const validPhases = new Set(STAGE_PHASE_META.map((p) => p.id));
  const seenStages = new Set<number>();

  for (const guide of STAGE_VISUAL_GUIDES) {
    assert.ok(guide.stageNo >= 0 && guide.stageNo <= 9, `unexpected stageNo: ${guide.stageNo}`);
    assert.ok(!seenStages.has(guide.stageNo), `duplicate stageNo: ${guide.stageNo}`);
    seenStages.add(guide.stageNo);

    assert.ok(validPhases.has(guide.phase), `invalid phase for stage ${guide.stageNo}: ${guide.phase}`);
    assert.ok(guide.paceHint.trim().length > 0, `empty paceHint for stage ${guide.stageNo}`);
    assert.ok(guide.headline.trim().length > 0, `empty headline for stage ${guide.stageNo}`);
    assert.ok(guide.analogy.trim().length > 0, `empty analogy for stage ${guide.stageNo}`);
    assert.ok(guide.milestoneDemo.trim().length > 0, `empty milestoneDemo for stage ${guide.stageNo}`);
    assert.ok(guide.flowTitle.trim().length > 0, `empty flowTitle for stage ${guide.stageNo}`);
    assert.ok(guide.flowCaption.trim().length > 0, `empty flowCaption for stage ${guide.stageNo}`);
    assert.ok(guide.mistakeContrast.wrong.trim().length > 0, `empty wrong contrast for stage ${guide.stageNo}`);
    assert.ok(guide.mistakeContrast.right.trim().length > 0, `empty right contrast for stage ${guide.stageNo}`);

    assert.equal(guide.flowNodes.length, 4, `stage ${guide.stageNo} must have 4 flowNodes`);
    for (const node of guide.flowNodes) {
      assert.ok(node.label.trim().length > 0);
      assert.ok(node.title.trim().length > 0);
      assert.ok(node.sub.trim().length > 0);
      assert.ok(['input', 'process', 'core', 'output'].includes(node.tone));
    }

    assert.equal(getStageVisualGuide(guide.stageNo).stageNo, guide.stageNo);
  }

  for (let s = 0; s <= 9; s += 1) {
    assert.ok(seenStages.has(s), `missing stageNo: ${s}`);
  }
  assert.equal(getStageVisualGuide(999).stageNo, 0);
});

test('STAGE_PHASE_META defines 3 phases covering stages 0..9 uniquely', () => {
  assert.equal(STAGE_PHASE_META.length, 3);

  const covered: number[] = [];
  for (const phase of STAGE_PHASE_META) {
    assert.ok(phase.title.trim().length > 0);
    assert.ok(phase.subtitle.trim().length > 0);
    assert.ok(phase.stageNos.length > 0);
    covered.push(...phase.stageNos);
  }

  assert.equal(covered.length, 10);
  assert.deepEqual(
    [...covered].sort((a, b) => a - b),
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  );

  for (const guide of STAGE_VISUAL_GUIDES) {
    const phase = STAGE_PHASE_META.find((p) => p.id === guide.phase);
    assert.ok(phase?.stageNos.includes(guide.stageNo), `stage ${guide.stageNo} mismatch with phase ${guide.phase}`);
  }
});

test('CROSS_STAGE_THEME_GROUPS covers all 23 cross-stage p1 sections exactly once', () => {
  assert.equal(CROSS_STAGE_THEME_GROUPS.length, 4);

  const expectedIds = ORIGINAL_SECTIONS.filter((s) => s.stageNo === null).map((s) => s.secId);
  assert.equal(expectedIds.length, 23);

  const groupedIds: string[] = [];
  const seen = new Set<string>();
  for (const group of CROSS_STAGE_THEME_GROUPS) {
    assert.ok(group.title.trim().length > 0);
    assert.ok(group.subtitle.trim().length > 0);
    assert.ok(group.secIds.length > 0);
    for (const id of group.secIds) {
      assert.ok(!seen.has(id), `duplicate secId in theme groups: ${id}`);
      seen.add(id);
      groupedIds.push(id);
    }
  }

  const expectedSet = new Set(expectedIds);
  const missing = expectedIds.filter((id) => !seen.has(id));
  const extra = groupedIds.filter((id) => !expectedSet.has(id));

  assert.deepEqual(missing, [], `missing cross-stage secIds: ${missing.join(', ')}`);
  assert.deepEqual(extra, [], `extra cross-stage secIds: ${extra.join(', ')}`);
  assert.equal(groupedIds.length, 23);
});
