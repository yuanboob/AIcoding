import type { ProjectTutorial } from '../types/projectTutorial';

export interface TutorialProgressState {
  completedSteps: Record<string, boolean>;
  completedChecks: Record<string, boolean>;
  stepNotes?: Record<string, string>;
}

export const EMPTY_TUTORIAL_PROGRESS: TutorialProgressState = {
  completedSteps: {},
  completedChecks: {},
  stepNotes: {},
};

export function tutorialStepKey(tutorialId: string, stepNo: number): string {
  return `${tutorialId}:step:${stepNo}`;
}

export function tutorialCheckKey(tutorialId: string, idx: number): string {
  return `${tutorialId}:check:${idx}`;
}

export function tutorialNoteKey(tutorialId: string, stepNo: number): string {
  return `${tutorialId}:note:${stepNo}`;
}

export function getTutorialProgress(
  tutorial: ProjectTutorial,
  state: TutorialProgressState
): {
  doneSteps: number;
  totalSteps: number;
  doneChecks: number;
  totalChecks: number;
  notesCount: number;
  firstPendingStepIdx: number;
  percent: number;
} {
  const totalSteps = tutorial.steps.length;
  let firstPendingStepIdx = 0;
  let foundPending = false;
  let doneSteps = 0;
  let notesCount = 0;

  tutorial.steps.forEach((step, idx) => {
    const done = Boolean(state.completedSteps[tutorialStepKey(tutorial.id, step.stepNo)]);
    if (done) doneSteps += 1;
    else if (!foundPending) {
      firstPendingStepIdx = idx;
      foundPending = true;
    }
    if (state.stepNotes?.[tutorialNoteKey(tutorial.id, step.stepNo)]?.trim()) {
      notesCount += 1;
    }
  });

  const totalChecks = tutorial.finalChecklist.length;
  const doneChecks = tutorial.finalChecklist.filter(
    (_, idx) => Boolean(state.completedChecks[tutorialCheckKey(tutorial.id, idx)])
  ).length;
  const total = totalSteps + totalChecks;
  const percent = total === 0 ? 0 : Math.round(((doneSteps + doneChecks) / total) * 100);
  return { doneSteps, totalSteps, doneChecks, totalChecks, notesCount, firstPendingStepIdx, percent };
}

export function getAllTutorialsSummary(
  tutorials: ProjectTutorial[],
  state: TutorialProgressState
): {
  doneSteps: number;
  totalSteps: number;
  doneChecks: number;
  totalChecks: number;
  notesCount: number;
  completedTutorials: number;
  percent: number;
} {
  let doneSteps = 0;
  let totalSteps = 0;
  let doneChecks = 0;
  let totalChecks = 0;
  let notesCount = 0;
  let completedTutorials = 0;

  for (const t of tutorials) {
    const p = getTutorialProgress(t, state);
    doneSteps += p.doneSteps;
    totalSteps += p.totalSteps;
    doneChecks += p.doneChecks;
    totalChecks += p.totalChecks;
    notesCount += p.notesCount;
    if (p.totalSteps > 0 && p.doneSteps === p.totalSteps) completedTutorials += 1;
  }

  const total = totalSteps + totalChecks;
  const percent = total === 0 ? 0 : Math.round(((doneSteps + doneChecks) / total) * 100);
  return { doneSteps, totalSteps, doneChecks, totalChecks, notesCount, completedTutorials, percent };
}

export function buildTutorialMarkdown(
  tutorial: ProjectTutorial,
  resolveKnowledgeTitle?: (id: string) => string,
  notesByStepNo?: Record<number, string>
): string {
  const lines: string[] = [
    `# ${tutorial.no} ${tutorial.title} — 保姆级实战教程`,
    '',
    `> 类型：${tutorial.category} ｜ 难度：${tutorial.difficulty} ｜ 预计耗时：${tutorial.estimatedTime}`,
    `> 诚实说明：${tutorial.honestScopeNote}`,
    '',
    `## 你将做出什么`,
    tutorial.whatYouBuild,
    '',
    `## 技术栈`,
    tutorial.techStack.map((t) => `- ${t}`).join('\n'),
    '',
    `## 开始前准备`,
    tutorial.prerequisites.map((p) => `- [ ] ${p}`).join('\n'),
    '',
    `## 目录结构`,
    '```text',
    tutorial.directoryTree,
    '```',
    '',
    `## 环境变量模板 (.env.example)`,
    '```env',
    tutorial.envExample,
    '```',
    '',
    `## 核心配置 / 数据表 (${tutorial.coreSchemaOrConfig.filename})`,
    tutorial.coreSchemaOrConfig.note,
    `\`\`\`${tutorial.coreSchemaOrConfig.language}`,
    tutorial.coreSchemaOrConfig.code,
    '```',
    '',
    `## 分步保姆级实操`,
  ];

  for (const step of tutorial.steps) {
    lines.push(
      '',
      `### Step ${step.stepNo}：${step.title}（${step.duration}）`,
      `**目标**：${step.goal}`,
      '',
      '**具体操作**：',
      ...step.exactActions.map((act, i) => `${i + 1}. ${act}`),
      '',
      `**关键代码（${step.codeSnippet.filename}）**：${step.codeSnippet.explain}`,
      `\`\`\`${step.codeSnippet.language}`,
      step.codeSnippet.code,
      '```',
      '',
      '**可直接复制给 AI 的提示词**：',
      '```text',
      step.aiPrompt,
      '```',
      '',
      '**验证命令 / 检查动作**：',
      `\`${step.verifyCommandOrCheck}\``,
      '',
      `**预期结果**：${step.expectedOutput}`,
      '',
      '**新手高频踩坑**：',
      ...step.pitfalls.map(
        (p) => `- **现象**：${p.symptom}｜**原因**：${p.cause}｜**修复**：${p.fix}`
      )
    );

    const personalNote = notesByStepNo?.[step.stepNo]?.trim();
    if (personalNote) {
      lines.push('', '**我的实操笔记**：', personalNote);
    }

    if (step.knowledgeIds.length > 0) {
      const refs = step.knowledgeIds.map((id) =>
        resolveKnowledgeTitle ? `${resolveKnowledgeTitle(id)} (${id})` : id
      );
      lines.push('', `**关联知识条目**：${refs.join('、')}`);
    }
  }

  lines.push(
    '',
    '## 上线前最终验收清单',
    ...tutorial.finalChecklist.map((item) => `- [ ] ${item}`),
    '',
    '## 可选 V2 升级方向',
    ...tutorial.nextExtensions.map((ext) => `- ${ext}`),
    ''
  );

  return lines.join('\n');
}

export function buildStepTaskMarkdown(
  tutorial: ProjectTutorial,
  step: ProjectTutorial['steps'][number],
  resolveKnowledgeTitle?: (id: string) => string,
  personalNote?: string
): string {
  const lines: string[] = [
    `# 任务单：${tutorial.no} ${tutorial.shortTitle} · Step ${step.stepNo} ${step.title}`,
    '',
    `> 项目类型：${tutorial.category} ｜ 技术栈：${tutorial.techStack.join(' / ')} ｜ 预计耗时：${step.duration}`,
    `> 本步目标：${step.goal}`,
    '',
    '## 执行步骤',
    ...step.exactActions.map((act, i) => `${i + 1}. ${act}`),
    '',
    `## 参考实现 (${step.codeSnippet.filename})`,
    step.codeSnippet.explain,
    `\`\`\`${step.codeSnippet.language}`,
    step.codeSnippet.code,
    '```',
    '',
    '## 给编程助手的指令',
    step.aiPrompt,
    '',
    '## 验收命令与通过标准',
    `- 验证命令：\`${step.verifyCommandOrCheck}\``,
    `- 预期结果：${step.expectedOutput}`,
    '',
    '## 需要避免的高频踩坑',
    ...step.pitfalls.map((p) => `- ${p.symptom} → 原因：${p.cause}；修复：${p.fix}`),
  ];

  if (personalNote?.trim()) {
    lines.push('', '## 我的补充约束 / 笔记', personalNote.trim());
  }

  if (step.knowledgeIds.length > 0) {
    const refs = step.knowledgeIds.map((id) =>
      resolveKnowledgeTitle ? `${resolveKnowledgeTitle(id)} (${id})` : id
    );
    lines.push('', `## 关联知识参考\n${refs.join('、')}`);
  }

  return lines.join('\n');
}

export function buildAllTutorialNotesMarkdown(
  tutorials: ProjectTutorial[],
  state: TutorialProgressState
): string {
  const sections: string[] = [
    '# Alvibecoding · 我的全部实战教程笔记与打卡汇总',
    '',
    `> 导出时间：${new Date().toISOString().slice(0, 10)}`,
  ];

  let totalNotes = 0;
  for (const tutorial of tutorials) {
    const notedSteps = tutorial.steps
      .map((step) => ({
        step,
        note: state.stepNotes?.[tutorialNoteKey(tutorial.id, step.stepNo)]?.trim() ?? '',
        done: Boolean(state.completedSteps[tutorialStepKey(tutorial.id, step.stepNo)]),
      }))
      .filter((entry) => entry.note.length > 0);

    if (notedSteps.length === 0) continue;
    totalNotes += notedSteps.length;
    sections.push('', `## #${tutorial.no} ${tutorial.title}`);
    for (const { step, note, done } of notedSteps) {
      sections.push(
        '',
        `### [${done ? 'x' : ' '}] Step ${step.stepNo}：${step.title}`,
        note
      );
    }
  }

  if (totalNotes === 0) {
    sections.push('', '暂无已保存的实操笔记。在任意教程步骤底部的笔记框中输入内容后会自动保存在本地。');
  }

  sections.push('');
  return sections.join('\n');
}
