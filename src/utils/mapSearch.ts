import { BUSINESS_FLOW_CASES } from '../data/businessFlowsData';
import { COVERAGE_ROWS } from '../data/coverageMatrixData';
import {
  DELIVERY_PIPELINE_STEPS,
  OPS_SYSTEM_ITEMS,
  QA_MATRIX_ROWS,
} from '../data/deliveryOpsData';
import { ALL_ARCH_NODES, PRODUCT_LIFECYCLE_STAGES } from '../data/fullstackMapData';
import { REAL_KNOWLEDGE_ITEMS } from '../data/realKnowledgeIndex';
import type { PrimaryViewId, UnifiedNodeDetail } from '../types/fullstackMap';

export interface GlobalMapSearchHit {
  id: string;
  view: PrimaryViewId;
  badge: string;
  title: string;
  subtitle: string;
  detail?: UnifiedNodeDetail;
  flowId?: string;
  knowledgeId?: string;
}

export function searchFullstackMap(query: string, limit = 14): GlobalMapSearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: GlobalMapSearchHit[] = [];

  for (const stage of PRODUCT_LIFECYCLE_STAGES) {
    if (
      stage.title.toLowerCase().includes(q) ||
      stage.summary.toLowerCase().includes(q) ||
      stage.deliverables.some((d) => d.toLowerCase().includes(q))
    ) {
      hits.push({
        id: `hit-${stage.id}`,
        view: 'panorama',
        badge: `阶段 ${stage.num}`,
        title: stage.title,
        subtitle: stage.summary,
        detail: stage.detail,
      });
    }
    for (const task of stage.tasks) {
      if (task.title.toLowerCase().includes(q) || task.output.toLowerCase().includes(q)) {
        hits.push({
          id: `hit-${task.id}`,
          view: 'panorama',
          badge: '任务',
          title: task.title,
          subtitle: `${stage.title} · ${task.output}`,
          detail: task.detail,
        });
      }
    }
  }

  for (const node of ALL_ARCH_NODES) {
    if (
      node.name.toLowerCase().includes(q) ||
      node.subtitle.toLowerCase().includes(q) ||
      node.techStack.some((t) => t.toLowerCase().includes(q))
    ) {
      hits.push({
        id: `hit-${node.id}`,
        view: 'architecture',
        badge: `Layer ${node.layerId}`,
        title: node.name,
        subtitle: `${node.implStatus} · ${node.subtitle}`,
        detail: node.detail,
      });
    }
  }

  for (const flow of BUSINESS_FLOW_CASES) {
    if (
      flow.title.toLowerCase().includes(q) ||
      flow.subtitle.toLowerCase().includes(q) ||
      flow.businessGoal.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `hit-flow-${flow.id}`,
        view: 'flows',
        badge: `Flow ${flow.code}`,
        title: flow.title,
        subtitle: flow.subtitle,
        flowId: flow.id,
        detail: flow.detail,
      });
    }
  }

  for (const step of DELIVERY_PIPELINE_STEPS) {
    if (step.title.toLowerCase().includes(q) || step.cmd.toLowerCase().includes(q)) {
      hits.push({
        id: `hit-${step.id}`,
        view: 'delivery',
        badge: 'CI/CD',
        title: step.title,
        subtitle: step.cmd,
        detail: step.detail,
      });
    }
  }

  for (const qa of QA_MATRIX_ROWS) {
    if (qa.dimension.toLowerCase().includes(q) || qa.toolOrMethod.toLowerCase().includes(q)) {
      hits.push({
        id: `hit-${qa.id}`,
        view: 'delivery',
        badge: 'QA',
        title: qa.dimension,
        subtitle: qa.toolOrMethod,
        detail: qa.detail,
      });
    }
  }

  for (const ops of OPS_SYSTEM_ITEMS) {
    if (ops.title.toLowerCase().includes(q) || ops.desc.toLowerCase().includes(q)) {
      hits.push({
        id: `hit-${ops.id}`,
        view: 'delivery',
        badge: '运维',
        title: ops.title,
        subtitle: ops.desc,
        detail: ops.detail,
      });
    }
  }

  for (const row of COVERAGE_ROWS) {
    if (
      row.task.toLowerCase().includes(q) ||
      row.techModule.toLowerCase().includes(q) ||
      row.knowledgeIds.some((id) => id.toLowerCase().includes(q))
    ) {
      hits.push({
        id: `hit-${row.id}`,
        view: 'mapping',
        badge: '映射',
        title: `${row.stageTitle} · ${row.task}`,
        subtitle: row.techModule,
      });
    }
  }

  for (const item of REAL_KNOWLEDGE_ITEMS) {
    if (
      item.id.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `hit-kb-${item.id}`,
        view: 'mapping',
        badge: item.id,
        title: item.title,
        subtitle: item.summary,
        knowledgeId: item.id,
      });
    }
  }

  return hits.slice(0, limit);
}
