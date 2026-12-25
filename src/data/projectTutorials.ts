import type { ProjectTutorial, TutorialCategory, TutorialDifficulty } from '../types/projectTutorial';
import { FLAGSHIP_TUTORIALS } from './projectTutorialsFlagship';
import { MORE_PROJECT_TUTORIALS } from './projectTutorialsMore';
import { BOOKING_TUTORIAL } from './projectTutorialBooking';

export const PROJECT_TUTORIALS: ProjectTutorial[] = [
  ...FLAGSHIP_TUTORIALS,
  ...MORE_PROJECT_TUTORIALS,
  BOOKING_TUTORIAL,
];

export const TUTORIAL_DIFFICULTIES: TutorialDifficulty[] = ['入门', '进阶', '综合'];

export const TUTORIAL_CATEGORIES: TutorialCategory[] = [
  '全栈业务 SaaS',
  'AI 知识库 RAG',
  '静态内容站',
  '浏览器扩展',
  'CRUD 权限 SaaS',
  'AI Agent 工作流',
  '离线 PWA 应用',
  '交易与预约核销',
];

export function getTutorialById(id: string): ProjectTutorial | undefined {
  return PROJECT_TUTORIALS.find((t) => t.id === id);
}

export function getTutorialForFlagship(flagship: 'order' | 'zhida'): ProjectTutorial {
  return (
    PROJECT_TUTORIALS.find((t) => t.linkedFlagship === flagship) ?? PROJECT_TUTORIALS[0]
  );
}

export interface TutorialKnowledgeUsage {
  tutorial: ProjectTutorial;
  stepNos: number[];
}

export function getTutorialsUsingKnowledgeId(knowledgeId: string): TutorialKnowledgeUsage[] {
  const usages: TutorialKnowledgeUsage[] = [];
  for (const tutorial of PROJECT_TUTORIALS) {
    const stepNos = tutorial.steps
      .filter((step) => step.knowledgeIds.includes(knowledgeId))
      .map((step) => step.stepNo);
    if (stepNos.length > 0) {
      usages.push({ tutorial, stepNos });
    }
  }
  return usages;
}
