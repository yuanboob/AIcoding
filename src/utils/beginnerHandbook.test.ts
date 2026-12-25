import assert from 'node:assert/strict';
import test from 'node:test';
import { HANDBOOK_CHAPTERS } from '../data/beginnerHandbookData.ts';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';
import { PRINCIPLE_LABS } from './principleLabs.ts';

test('beginner handbook covers all 8 domains with rich lessons, diagrams metadata, labs, and valid knowledge IDs', () => {
  assert.equal(HANDBOOK_CHAPTERS.length, 8);
  const labIds = new Set(PRINCIPLE_LABS.map((l) => l.id));
  const domainIds = HANDBOOK_CHAPTERS.map((c) => c.domainId).sort((a, b) => a - b);
  assert.deepEqual(domainIds, [1, 2, 3, 4, 5, 6, 7, 8]);

  for (const ch of HANDBOOK_CHAPTERS) {
    assert.ok(ch.metaphorBody.trim().length >= 40, `领域 ${ch.domainId} 类比过短`);
    assert.equal(ch.faqs.length, 3, `领域 ${ch.domainId} 应有 3 个小白常见问题`);
    assert.ok(ch.lessons.length >= 4, `领域 ${ch.domainId} 至少 4 节精讲`);
    assert.equal(ch.starterSteps.length, 3, `领域 ${ch.domainId} 应有 3 步最小上手路线`);
    assert.ok(labIds.has(ch.labId), `领域 ${ch.domainId} 引用无效实验室 ${ch.labId}`);

    for (const lesson of ch.lessons) {
      assert.ok(
        lesson.explanation.trim().length >= 60,
        `${lesson.id}: 精讲正文必须讲透（>=60字）`
      );
      assert.ok(lesson.realWorldApp.trim().length >= 25, `${lesson.id}: 缺少真实应用场景`);
      assert.ok(lesson.exampleCode.trim().length >= 20, `${lesson.id}: 缺少示例内容`);
      assert.ok(lesson.wrongWay.trim().length > 0 && lesson.rightWay.trim().length > 0);
      assert.ok(lesson.knowledgeIds.length > 0);
      for (const id of lesson.knowledgeIds) {
        assert.ok(
          REAL_KNOWLEDGE_BY_ID[id],
          `${lesson.id} 引用了不存在的真实知识 ID: ${id}`
        );
      }
    }
  }
});
