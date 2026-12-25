export type TutorialDifficulty = '入门' | '进阶' | '综合';

export type TutorialCategory =
  | '全栈业务 SaaS'
  | 'AI 知识库 RAG'
  | '静态内容站'
  | '浏览器扩展'
  | 'CRUD 权限 SaaS'
  | 'AI Agent 工作流'
  | '离线 PWA 应用'
  | '交易与预约核销';

export interface TutorialCodeSnippet {
  filename: string;
  language: 'ts' | 'tsx' | 'js' | 'sql' | 'bash' | 'json' | 'yaml' | 'md' | 'plain';
  code: string;
  explain: string;
}

export interface TutorialPitfall {
  symptom: string;
  cause: string;
  fix: string;
}

export interface TutorialStep {
  stepNo: number;
  title: string;
  goal: string;
  duration: string;
  exactActions: string[];
  codeSnippet: TutorialCodeSnippet;
  aiPrompt: string;
  verifyCommandOrCheck: string;
  expectedOutput: string;
  pitfalls: TutorialPitfall[];
  knowledgeIds: string[];
}

export interface ProjectTutorial {
  id: string;
  no: string;
  title: string;
  shortTitle: string;
  category: TutorialCategory;
  difficulty: TutorialDifficulty;
  estimatedTime: string;
  tagline: string;
  whatYouBuild: string;
  honestScopeNote: string;
  techStack: string[];
  prerequisites: string[];
  linkedFlagship?: 'order' | 'zhida';
  accent: 'blue' | 'sky' | 'emerald' | 'amber' | 'indigo' | 'violet' | 'cyan' | 'rose';
  directoryTree: string;
  envExample: string;
  coreSchemaOrConfig: {
    filename: string;
    language: 'sql' | 'json' | 'ts' | 'yaml' | 'md';
    code: string;
    note: string;
  };
  steps: TutorialStep[];
  finalChecklist: string[];
  nextExtensions: string[];
}
