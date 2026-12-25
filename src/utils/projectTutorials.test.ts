import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARCHITECTURE_LAYERS,
  CASE_STUDY_STEPS,
  DELIVERY_STAGES,
  KNOWLEDGE_DOMAINS,
  LIFECYCLE_STEPS,
} from '../data/panoramaData';
import {
  PROJECT_TUTORIALS,
  TUTORIAL_CATEGORIES,
  getTutorialById,
  getTutorialForFlagship,
  getTutorialsUsingKnowledgeId,
} from '../data/projectTutorials';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import { STORAGE_KEYS } from '../data/panoramaData';
import {
  APP_WATCHLIST_KEY,
  applyBackupPayload,
  parseAndValidateBackup,
  serializeBackup,
} from './backupStorage';
import { EXTRA_STORAGE_KEYS } from './learningSystem';
import { buildSearchResults } from './metrics';
import {
  EMPTY_TUTORIAL_PROGRESS,
  buildAllTutorialNotesMarkdown,
  buildStepTaskMarkdown,
  buildTutorialMarkdown,
  getAllTutorialsSummary,
  getTutorialProgress,
  tutorialCheckKey,
  tutorialNoteKey,
  tutorialStepKey,
} from './projectTutorialExport';

test('包含 8 套不同类型且 ID 唯一的保姆级实战教程', () => {
  assert.equal(PROJECT_TUTORIALS.length, 8);
  const ids = new Set(PROJECT_TUTORIALS.map((t) => t.id));
  const categories = new Set(PROJECT_TUTORIALS.map((t) => t.category));
  assert.equal(ids.size, 8);
  assert.equal(categories.size, TUTORIAL_CATEGORIES.length);
  for (const t of PROJECT_TUTORIALS) {
    assert.ok(getTutorialById(t.id));
  }
});

test('两个现有旗舰演练项目均有对应的保姆级升级教程', () => {
  const order = getTutorialForFlagship('order');
  const zhida = getTutorialForFlagship('zhida');
  assert.equal(order.linkedFlagship, 'order');
  assert.equal(zhida.linkedFlagship, 'zhida');
  assert.ok(order.steps.length >= 8);
  assert.ok(zhida.steps.length >= 8);
});

test('所有教程步骤内容完备，且无空占位或真实密钥泄露', () => {
  for (const t of PROJECT_TUTORIALS) {
    assert.ok(t.directoryTree.trim().length > 20, `${t.id} 缺少目录结构`);
    assert.ok(t.envExample.trim().length > 10, `${t.id} 缺少环境变量模板`);
    assert.ok(t.coreSchemaOrConfig.code.trim().length > 30, `${t.id} 缺少核心配置/Schema`);
    assert.ok(t.steps.length >= 6, `${t.id} 步骤少于 6 步`);
    assert.ok(t.finalChecklist.length >= 5, `${t.id} 验收清单不足 5 项`);
    assert.ok(t.nextExtensions.length >= 2, `${t.id} V2 扩展不足 2 项`);

    // 确认无硬编码疑似真实密钥
    assert.doesNotMatch(t.envExample, /sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,}/);

    t.steps.forEach((step, idx) => {
      assert.equal(step.stepNo, idx + 1, `${t.id} 步骤编号不连续`);
      assert.ok(step.title.trim().length > 0);
      assert.ok(step.goal.trim().length > 0);
      assert.ok(step.exactActions.length >= 2, `${t.id} step ${step.stepNo} 操作清单过短`);
      assert.ok(step.codeSnippet.code.trim().length > 30, `${t.id} step ${step.stepNo} 代码过短`);
      assert.doesNotMatch(step.codeSnippet.code, /window\.alert|window\.confirm|sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,}/);
      assert.ok(step.aiPrompt.trim().length > 20, `${t.id} step ${step.stepNo} AI 提示词过短`);
      assert.ok(step.verifyCommandOrCheck.trim().length > 5);
      assert.ok(step.expectedOutput.trim().length > 5);
      assert.ok(step.pitfalls.length >= 1, `${t.id} step ${step.stepNo} 缺少踩坑指南`);
      assert.ok(step.knowledgeIds.length >= 1, `${t.id} step ${step.stepNo} 缺少关联知识ID`);
    });
  }
});

test('所有关联的 knowledgeIds 均可在 REAL_KNOWLEDGE_BY_ID 中解析', () => {
  const broken: string[] = [];
  for (const t of PROJECT_TUTORIALS) {
    for (const step of t.steps) {
      for (const id of step.knowledgeIds) {
        if (!REAL_KNOWLEDGE_BY_ID[id]) {
          broken.push(`${t.id}#step${step.stepNo}:${id}`);
        }
      }
    }
  }
  assert.deepEqual(broken, [], `发现无效知识引用：${broken.join(', ')}`);
});

test('进度计算与 Markdown 导出函数工作正常', () => {
  const sample = PROJECT_TUTORIALS[0];
  const empty = getTutorialProgress(sample, EMPTY_TUTORIAL_PROGRESS);
  assert.equal(empty.doneSteps, 0);
  assert.equal(empty.doneChecks, 0);
  assert.equal(empty.percent, 0);

  const partial = getTutorialProgress(sample, {
    completedSteps: { [tutorialStepKey(sample.id, 1)]: true },
    completedChecks: { [tutorialCheckKey(sample.id, 0)]: true },
  });
  assert.equal(partial.doneSteps, 1);
  assert.equal(partial.doneChecks, 1);
  assert.ok(partial.percent > 0 && partial.percent < 100);

  const md = buildTutorialMarkdown(sample, (id) => REAL_KNOWLEDGE_BY_ID[id]?.title ?? id, {
    1: '本机 5432 端口冲突已改用 5433',
  });
  assert.match(md, /# 01 团长订单助手/);
  assert.match(md, /### Step 1：/);
  assert.match(md, /我的实操笔记/);
  assert.match(md, /本机 5432 端口冲突已改用 5433/);
  assert.match(md, /上线前最终验收清单/);
  assert.match(md, /可直接复制给 AI 的提示词/);
});

test('全局总进度汇总与继续学习步骤定位准确', () => {
  const first = PROJECT_TUTORIALS[0];
  const state = {
    completedSteps: {
      [tutorialStepKey(first.id, 1)]: true,
      [tutorialStepKey(first.id, 2)]: true,
    },
    completedChecks: {
      [tutorialCheckKey(first.id, 0)]: true,
    },
    stepNotes: {
      [tutorialNoteKey(first.id, 1)]: '已通过 pg_isready 检查',
    },
  };
  const prog = getTutorialProgress(first, state);
  assert.equal(prog.firstPendingStepIdx, 2);
  assert.equal(prog.notesCount, 1);

  const summary = getAllTutorialsSummary(PROJECT_TUTORIALS, state);
  assert.equal(summary.doneSteps, 2);
  assert.equal(summary.doneChecks, 1);
  assert.equal(summary.notesCount, 1);
  assert.equal(summary.completedTutorials, 0);
  assert.equal(
    summary.totalSteps,
    PROJECT_TUTORIALS.reduce((acc, t) => acc + t.steps.length, 0)
  );
  assert.ok(summary.percent > 0 && summary.percent < 100);
});

test('全局搜索准确索引 8 套保姆级教程及具体步骤并提供直达路由', () => {
  const baseSources = {
    lifecycleSteps: LIFECYCLE_STEPS,
    knowledgeDomains: KNOWLEDGE_DOMAINS,
    archLayers: ARCHITECTURE_LAYERS,
    caseStudySteps: CASE_STUDY_STEPS,
    deliveryStages: DELIVERY_STAGES,
    projectTutorials: PROJECT_TUTORIALS,
  };

  const extResults = buildSearchResults('划词收藏扩展', baseSources);
  const extHit = extResults.find((r) => r.navAction?.projectsTarget?.tutorialId === 'chrome-mv3-clipper');
  assert.ok(extHit, '应搜索到 Chrome MV3 划词收藏扩展教程');
  assert.equal(extHit?.navAction?.nav, 'projects');
  assert.equal(extHit?.navAction?.projectsTarget?.subTab, 'tutorial');

  const hitlResults = buildSearchResults('HITL 人工审批', baseSources);
  const hitlHit = hitlResults.find(
    (r) => r.navAction?.projectsTarget?.tutorialId === 'ai-agent-research-workflow' && r.navAction?.projectsTarget?.stepNo === 3
  );
  assert.ok(hitlHit, '应直达竞品调研 Agent 的 Step 3 HITL 审批步骤');

  const bookingResults = buildSearchResults('防超卖', baseSources);
  const bookingHit = bookingResults.find(
    (r) => r.navAction?.projectsTarget?.tutorialId === 'booking-queue-verify'
  );
  assert.ok(bookingHit, '应搜索到 #08 预约核销站教程');
});

test('知识点反向查询可精准命中关联教程与步骤编号', () => {
  const sampleId = PROJECT_TUTORIALS[0].steps[0].knowledgeIds[0];
  const hits = getTutorialsUsingKnowledgeId(sampleId);
  assert.ok(hits.length >= 1, `知识点 ${sampleId} 应至少被 1 套教程引用`);
  assert.ok(hits.some((h) => h.tutorial.id === PROJECT_TUTORIALS[0].id && h.stepNos.includes(1)));

  assert.deepEqual(getTutorialsUsingKnowledgeId('non-existent-id-xyz'), []);
});

test('单步任务单与全部笔记汇总 Markdown 导出格式正确', () => {
  const tut = PROJECT_TUTORIALS[0];
  const step = tut.steps[0];
  const brief = buildStepTaskMarkdown(tut, step, (id) => id, '优先使用 docker compose v2');
  assert.match(brief, /# 任务单：01/);
  assert.match(brief, /## 给编程助手的指令/);
  assert.match(brief, /## 验收命令与通过标准/);
  assert.match(brief, /优先使用 docker compose v2/);

  const notesMd = buildAllTutorialNotesMarkdown(PROJECT_TUTORIALS, {
    completedSteps: { [tutorialStepKey(tut.id, 1)]: true },
    completedChecks: {},
    stepNotes: { [tutorialNoteKey(tut.id, 1)]: '本地数据库已通' },
  });
  assert.match(notesMd, /\[x\] Step 1：/);
  assert.match(notesMd, /本地数据库已通/);

  const emptyNotesMd = buildAllTutorialNotesMarkdown(PROJECT_TUTORIALS, EMPTY_TUTORIAL_PROGRESS);
  assert.match(emptyNotesMd, /暂无已保存的实操笔记/);
});

test('全局学习进度备份与恢复严格校验键名与数据结构', () => {
  const srcStore = new Map<string, string>([
    [STORAGE_KEYS.theme, 'dark'],
    [STORAGE_KEYS.sops, JSON.stringify(['S0-1', 'S1-1'])],
    [APP_WATCHLIST_KEY, JSON.stringify(['ops-k-backup-drill'])],
    [
      EXTRA_STORAGE_KEYS.projectTutorials,
      JSON.stringify({
        completedSteps: { 'order-assistant:step:1': true },
        completedChecks: {},
        stepNotes: { 'order-assistant:note:1': '备份恢复测试笔记' },
      }),
    ],
    ['untrusted_extra_key', 'should-not-be-backed-up'],
  ]);
  const mockSrc = { getItem: (k: string) => srcStore.get(k) ?? null };
  const raw = serializeBackup(mockSrc);
  const parsed = parseAndValidateBackup(raw);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.equal(parsed.keyCount, 4);
  assert.equal('untrusted_extra_key' in parsed.payload.data, false);

  const dstStore = new Map<string, string>();
  const restoredCount = applyBackupPayload(parsed.payload, {
    setItem: (k: string, v: string) => {
      dstStore.set(k, v);
    },
  });
  assert.equal(restoredCount, 4);
  assert.equal(dstStore.get(STORAGE_KEYS.theme), 'dark');
  assert.match(dstStore.get(EXTRA_STORAGE_KEYS.projectTutorials) ?? '', /备份恢复测试笔记/);

  assert.equal(parseAndValidateBackup('not-json').ok, false);
  assert.equal(
    parseAndValidateBackup(JSON.stringify({ format: 'wrong', version: 1, data: {} })).ok,
    false
  );
  assert.equal(
    parseAndValidateBackup(
      JSON.stringify({
        format: 'alvibecoding-learning-backup',
        version: 1,
        data: { [STORAGE_KEYS.sops]: JSON.stringify([123]) },
      })
    ).ok,
    false
  );

  // dailyReview round-trip + oversized field rejection
  const quizJson = JSON.stringify({
    lastReviewedDate: '2026-12-25',
    streakDays: 3,
    answeredCorrect: { 'q-env-client-leak': true },
    reviewCounts: { 'q-env-client-leak': 1 },
  });
  const quizBackup = parseAndValidateBackup(
    JSON.stringify({
      format: 'alvibecoding-learning-backup',
      version: 1,
      data: { [EXTRA_STORAGE_KEYS.dailyReview]: quizJson },
    })
  );
  assert.equal(quizBackup.ok, true);
  if (quizBackup.ok) {
    assert.equal(quizBackup.payload.data[EXTRA_STORAGE_KEYS.dailyReview], quizJson);
  }
  assert.equal(
    parseAndValidateBackup(
      JSON.stringify({
        format: 'alvibecoding-learning-backup',
        version: 1,
        data: { [EXTRA_STORAGE_KEYS.dailyReview]: 'x'.repeat(500_001) },
      })
    ).ok,
    false
  );
});
