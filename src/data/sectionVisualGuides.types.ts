/**
 * 章节学习轨（S0–S9 共 84 节 + 跨阶段专项 23 节 = 107 节）图解数据结构定义
 * 支持 4 类纯矢量 SVG 图解原型：
 * - flow：步骤流转图（可选回退/重试虚线环）
 * - compare：对照选型图（2–3 列横向对比）
 * - layers：分层架构图（3–4 层纵向栈）
 * - gate：门禁检查图（输入 → 校验/拦截/放行 → 安全产出）
 */

export type SectionDiagramArchetype = 'flow' | 'compare' | 'layers' | 'gate';

export interface FlowStep {
  code: string;
  title: string;
  sub: string;
  detail: string;
  tone?: 'input' | 'process' | 'core' | 'output' | 'warn';
}

export interface CompareColumn {
  title: string;
  subtitle: string;
  points: string[];
  whenToUse: string;
  tone?: 'blue' | 'emerald' | 'amber';
}

export interface LayerBand {
  level: string;
  title: string;
  summary: string;
  detail: string;
  tone?: 'sky' | 'indigo' | 'amber' | 'emerald';
}

export interface GateCheck {
  label: string;
  passRule: string;
  failAction: string;
  detail: string;
}

export type SectionVisualDiagram =
  | {
      kind: 'flow';
      caption: string;
      steps: FlowStep[];
      feedback?: {
        fromIdx: number;
        toIdx: number;
        label: string;
      };
    }
  | {
      kind: 'compare';
      caption: string;
      columns: CompareColumn[];
    }
  | {
      kind: 'layers';
      caption: string;
      layers: LayerBand[];
    }
  | {
      kind: 'gate';
      caption: string;
      inputLabel: string;
      outputLabel: string;
      checks: GateCheck[];
    };

export interface SectionVisualGuide {
  secId: string;
  diagram: SectionVisualDiagram;
  /** 2–3 条直白核心结论 */
  takeaways: string[];
  /** 一句最容易踩的坑 */
  pitfall: string;
  /** 学完可立即自检的动手标准 */
  checkItem: string;
  /** 优先关联的真实知识条目 ID（若匹配不足会按模块与关键词从本阶段真实条目补充） */
  relatedHints?: string[];
  /** 关键词（用于从本阶段真实条目中精准匹配补充） */
  keywords: string[];
}

export const DIAGRAM_KIND_LABELS: Record<SectionDiagramArchetype, string> = {
  flow: '流程图',
  compare: '对照图',
  layers: '分层图',
  gate: '门禁图',
};
