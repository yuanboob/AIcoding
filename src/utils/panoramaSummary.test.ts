import assert from 'node:assert/strict';
import test from 'node:test';
import { ERROR_CLINIC_ENTRIES } from '../data/errorClinicData';
import { KNOWLEDGE_WORKED_EXAMPLES } from '../data/knowledgeExamplesData';
import { CREATION_FLOW_10_STEPS } from '../data/masterSpecData';
import {
  CREATION_STEP_KNOWLEDGE_TITLES,
  DOMAIN_ITEM_COUNTS,
  PANORAMA_ASSET_COUNTS,
} from '../data/panoramaSummary';
import { PROJECT_TUTORIALS } from '../data/projectTutorials';
import { REAL_KNOWLEDGE_BY_ID, REAL_KNOWLEDGE_ITEMS } from '../data/realKnowledgeIndex';
import { ITEM_INDEX } from '../data/repoItemIndex';
import { ORIGINAL_SECTIONS } from '../data/repoOriginalSections';
import { BIZ_TEMPLATES_FULL, TEMPLATE_ITEMS_FULL } from '../data/repoTemplatesData';
import { TERMINAL_COMMAND_ENTRIES } from '../data/terminalCommandsData';
import { BACKUP_STORAGE_KEYS } from './backupStorage';
import {
  DAILY_QUIZ_BANK,
  EMPTY_DAILY_REVIEW_STATE,
  getDomainMasterySummary,
  getMasteryStats,
  pickDailyQuizQuestions,
  recordQuizAnswer,
} from './dailyQuiz';
import { EXTRA_STORAGE_KEYS } from './learningSystem';

test('PANORAMA_ASSET_COUNTS 与实时数据源长度严格一致', () => {
  assert.equal(PANORAMA_ASSET_COUNTS.realKnowledge, REAL_KNOWLEDGE_ITEMS.length);
  assert.equal(PANORAMA_ASSET_COUNTS.originalSections, ORIGINAL_SECTIONS.length);
  assert.equal(PANORAMA_ASSET_COUNTS.workedExamples, KNOWLEDGE_WORKED_EXAMPLES.length);
  assert.equal(PANORAMA_ASSET_COUNTS.errorClinic, ERROR_CLINIC_ENTRIES.length);
  assert.equal(
    PANORAMA_ASSET_COUNTS.templatesTotal,
    TEMPLATE_ITEMS_FULL.length + BIZ_TEMPLATES_FULL.length
  );
  assert.equal(PANORAMA_ASSET_COUNTS.terminalCommands, TERMINAL_COMMAND_ENTRIES.length);
  assert.equal(PANORAMA_ASSET_COUNTS.projectTutorials, PROJECT_TUTORIALS.length);
  assert.equal(
    PANORAMA_ASSET_COUNTS.projectTutorialSteps,
    PROJECT_TUTORIALS.reduce((acc, t) => acc + t.steps.length, 0)
  );
  assert.equal(PANORAMA_ASSET_COUNTS.dailyQuiz, DAILY_QUIZ_BANK.length);
});

test('DOMAIN_ITEM_COUNTS 与 CREATION_STEP_KNOWLEDGE_TITLES 零漂移', () => {
  const actual: Record<number, number> = {};
  for (const row of ITEM_INDEX) {
    actual[row[5]] = (actual[row[5]] ?? 0) + 1;
  }
  assert.deepEqual(DOMAIN_ITEM_COUNTS, actual);

  for (const step of CREATION_FLOW_10_STEPS) {
    for (const id of step.knowledgeIds) {
      assert.equal(
        CREATION_STEP_KNOWLEDGE_TITLES[id],
        REAL_KNOWLEDGE_BY_ID[id]?.title,
        `CREATION_STEP_KNOWLEDGE_TITLES[${id}] 漂移或缺失`
      );
    }
  }
});

test('每日自测题库覆盖 8 大领域各 3 题且筛选与复习逻辑准确', () => {
  const ids = new Set(DAILY_QUIZ_BANK.map((q) => q.id));
  assert.equal(ids.size, DAILY_QUIZ_BANK.length);
  assert.equal(DAILY_QUIZ_BANK.length, 24);

  const domainCounts: Record<number, number> = {};
  for (const q of DAILY_QUIZ_BANK) {
    assert.ok(REAL_KNOWLEDGE_BY_ID[q.knowledgeId], `无效知识引用: ${q.knowledgeId}`);
    assert.equal(q.options.length, 3);
    assert.ok(q.explanation.trim().length > 10);
    domainCounts[q.domainId] = (domainCounts[q.domainId] ?? 0) + 1;
  }
  for (let d = 1; d <= 8; d += 1) {
    assert.equal(domainCounts[d], 3, `领域 0${d} 应恰好包含 3 道情景自测题`);
  }

  let state = EMPTY_DAILY_REVIEW_STATE;
  const firstPick = pickDailyQuizQuestions(state, 3, '2026-12-24');
  assert.equal(firstPick.length, 3);

  state = recordQuizAnswer(state, firstPick[0].id, false, '2026-12-24');
  assert.equal(state.streakDays, 1);
  // 答错题应置顶优先复习
  const retryPick = pickDailyQuizQuestions(state, 3, '2026-12-25');
  assert.equal(retryPick[0].id, firstPick[0].id);

  // 次日答对连续天数 +1
  state = recordQuizAnswer(state, firstPick[0].id, true, '2026-12-25');
  assert.equal(state.streakDays, 2);
  // 断档后重置为 1
  state = recordQuizAnswer(state, firstPick[1].id, true, '2026-12-29');
  assert.equal(state.streakDays, 1);

  const stats = getMasteryStats(state);
  assert.equal(stats.mastered, 2);
  assert.equal(stats.attempted, 2);
  assert.equal(stats.wrongCount, 0);
  assert.equal(stats.total, 24);

  // 按领域筛选与仅看未掌握（基于干净初始状态避免与前序答对题重叠）
  const d1Pick = pickDailyQuizQuestions(EMPTY_DAILY_REVIEW_STATE, 3, '2026-12-29', {
    domainFilter: 1,
  });
  assert.equal(d1Pick.length, 3);
  assert.ok(d1Pick.every((q) => q.domainId === 1));

  const d1MasteredState = recordQuizAnswer(
    EMPTY_DAILY_REVIEW_STATE,
    d1Pick[0].id,
    true,
    '2026-12-29'
  );
  const d1Unmastered = pickDailyQuizQuestions(d1MasteredState, 3, '2026-12-29', {
    domainFilter: 1,
    unmasteredOnly: true,
  });
  assert.equal(d1Unmastered.length, 2);
  assert.ok(d1Unmastered.every((q) => q.id !== d1Pick[0].id));

  const perDomain = getDomainMasterySummary(d1MasteredState);
  assert.equal(perDomain.length, 8);
  assert.equal(perDomain[0].domainId, 1);
  assert.equal(perDomain[0].mastered, 1);
  assert.equal(perDomain[0].total, 3);

  assert.ok(BACKUP_STORAGE_KEYS.includes(EXTRA_STORAGE_KEYS.dailyReview));
});
