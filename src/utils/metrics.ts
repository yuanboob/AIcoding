import type { ErrorClinicEntry } from '../data/errorClinicData';
import type { KnowledgeWorkedExample } from '../data/knowledgeExamplesData';
import type { BizTemplateFull, TemplateItemFull } from '../data/repoTemplatesData';
import type { RealKnowledgeItem } from '../data/realKnowledgeIndex';
import type { TerminalCommandEntry } from '../data/terminalCommandsData';
import type { ProjectTutorial } from '../types/projectTutorial';
import type {
  ArchitectureLayer,
  CaseStudyStep,
  DeliveryStage,
  KnowledgeDomain,
  LifecycleStep,
  RevenueMetrics,
  SearchResultItem,
  SopStep,
} from '../types/panorama';
import { expandSearchTerms } from './repoAssets';

export function getTotalSopCount(steps: LifecycleStep[]): number {
  return steps.reduce((acc, s) => acc + s.sopSteps.length, 0);
}

export function getSopCompletionPercent(completedSops: string[], totalSops: number): number {
  if (totalSops <= 0) return 0;
  return Math.min(100, Math.round((completedSops.length / totalSops) * 100));
}

export function findNextPendingSop(
  steps: LifecycleStep[],
  completedSops: string[]
): { step: LifecycleStep; sop: SopStep } | null {
  for (const step of steps) {
    for (const sop of step.sopSteps) {
      if (!completedSops.includes(sop.key)) {
        return { step, sop };
      }
    }
  }
  return null;
}

export function getTotalModuleCount(domains: KnowledgeDomain[]): number {
  return domains.reduce((acc, d) => acc + d.modules.length, 0);
}

export function getDomainMasteryPercent(
  domain: KnowledgeDomain,
  completedModules: string[]
): number {
  if (domain.modules.length === 0) return 0;
  const done = domain.modules.filter((_, idx) =>
    completedModules.includes(`${domain.id}-${idx}`)
  ).length;
  return Math.round((done / domain.modules.length) * 100);
}

export function calculateRevenueProjection(params: {
  mau: number;
  conversionPct: number;
  arpu: number;
  monthlyGrowthPct: number;
  costPerUser: number;
  fixedCost?: number;
}): RevenueMetrics {
  const {
    mau,
    conversionPct,
    arpu,
    monthlyGrowthPct,
    costPerUser,
    fixedCost = 380,
  } = params;

  const paidUsers = Math.round((mau * conversionPct) / 100);
  const mrr = paidUsers * arpu;
  const monthlyCost = paidUsers * costPerUser + fixedCost;
  const monthlyNetProfit = mrr - monthlyCost;
  const grossMargin = mrr > 0 ? Math.max(0, Math.round((monthlyNetProfit / mrr) * 100)) : 0;

  const projection = Array.from({ length: 12 }, (_, idx) => {
    const factor = Math.pow(1 + monthlyGrowthPct / 100, idx);
    const rev = Math.round(mrr * factor);
    const cost = Math.round(monthlyCost * (0.35 + 0.65 * factor));
    return {
      month: `${idx + 1}月`,
      rev,
      cost,
      profit: Math.max(0, rev - cost),
    };
  });

  const maxRev = Math.max(...projection.map((p) => p.rev), 1000);
  const yearTotalRev = projection.reduce((acc, p) => acc + p.rev, 0);
  const yearTotalProfit = projection.reduce((acc, p) => acc + p.profit, 0);

  return {
    paidUsers,
    mrr,
    monthlyCost,
    monthlyNetProfit,
    grossMargin,
    projection,
    maxRev,
    yearTotalRev,
    yearTotalProfit,
  };
}

export function buildSearchResults(
  query: string,
  sources: {
    lifecycleSteps: LifecycleStep[];
    knowledgeDomains: KnowledgeDomain[];
    archLayers: ArchitectureLayer[];
    caseStudySteps: CaseStudyStep[];
    deliveryStages: DeliveryStage[];
    realKnowledgeItems?: RealKnowledgeItem[];
    workedExamples?: KnowledgeWorkedExample[];
    bizTemplates?: BizTemplateFull[];
    templateItems?: TemplateItemFull[];
    errorClinicEntries?: ErrorClinicEntry[];
    terminalCommands?: TerminalCommandEntry[];
    projectTutorials?: ProjectTutorial[];
  },
  limit = 12
): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = expandSearchTerms(query);
  const scored: Array<{ score: number; order: number; item: SearchResultItem }> = [];
  let order = 0;
  const pushResult = (item: SearchResultItem, primaryText: string, secondaryText: string) => {
    const pLower = primaryText.toLowerCase();
    const sLower = secondaryText.toLowerCase();
    const fullLower = `${pLower} ${sLower}`;
    if (!terms.some((t) => fullLower.includes(t))) return;
    let score = 10;
    if (pLower === q) score = 500;
    else if (pLower.includes(q)) score = 300;
    else if (sLower.includes(q)) score = 200;
    else if (terms.some((t) => t !== q && pLower.includes(t))) score = 40;
    scored.push({ score, order: order++, item });
  };

  for (const step of sources.lifecycleSteps) {
    pushResult(
      {
        id: `lifecycle-${step.id}`,
        type: `生命周期 ${step.num}`,
        title: `${step.title} · ${step.subtitle}`,
        data: { kind: 'lifecycle', payload: step },
      },
      `${step.title} ${step.subtitle}`,
      step.summary
    );
    for (const sop of step.sopSteps) {
      pushResult(
        {
          id: `sop-${sop.key}`,
          type: `19步 SOP · ${sop.key}`,
          title: `${sop.label}（归属 ${step.num} ${step.title}）`,
          data: { kind: 'lifecycle', payload: step, sopKey: sop.key },
        },
        `${sop.key} ${sop.label}`,
        sop.desc
      );
    }
  }

  for (const d of sources.knowledgeDomains) {
    pushResult(
      {
        id: `domain-${d.id}`,
        type: `知识领域 0${d.id}`,
        title: `${d.title} · ${d.subtitle}`,
        data: { kind: 'domain', payload: d },
      },
      `${d.title} ${d.subtitle}`,
      `${d.description} ${d.modules.join(' ')}`
    );
  }

  if (sources.errorClinicEntries) {
    for (const err of sources.errorClinicEntries) {
      const fallbackDomain =
        sources.knowledgeDomains.find((d) => d.id === err.domainId) ??
        sources.knowledgeDomains[0];
      pushResult(
        {
          id: `error-${err.id}`,
          type: `报错诊所 · ${err.code}`,
          title: `${err.title}（${err.layer}）`,
          data: { kind: 'domain', payload: fallbackDomain },
          navAction: {
            nav: 'knowledge',
            knowledgeTarget: {
              tab: 'explore',
              exploreSubTab: 'errors',
              errorQuery: err.code,
            },
          },
        },
        `${err.code} ${err.title}`,
        `${err.layer} ${err.symptom} ${err.rootCause} ${err.quickFix}`
      );
    }
  }

  if (sources.workedExamples) {
    for (const ex of sources.workedExamples) {
      const fallbackDomain =
        sources.knowledgeDomains.find((d) => d.id === ex.domainId) ??
        sources.knowledgeDomains[0];
      pushResult(
        {
          id: `example-${ex.id}`,
          type: `实战示例 · 0${ex.domainId} ${ex.language.toUpperCase()}`,
          title: `${ex.title}（${ex.scenario}）`,
          data: { kind: 'domain', payload: fallbackDomain },
          navAction: {
            nav: 'knowledge',
            knowledgeTarget: {
              domainId: ex.domainId,
              tab: 'handbook',
              exampleId: ex.id,
            },
          },
        },
        `${ex.id} ${ex.title}`,
        `${ex.scenario} ${ex.what} ${ex.why} ${ex.language} ${ex.code}`
      );
    }
  }

  if (sources.bizTemplates) {
    for (const tpl of sources.bizTemplates) {
      const fallbackDomain = sources.knowledgeDomains[1] ?? sources.knowledgeDomains[0];
      pushResult(
        {
          id: `biz-tpl-${tpl.id}`,
          type: `经营模板 · ${tpl.category}`,
          title: tpl.title,
          data: { kind: 'domain', payload: fallbackDomain },
          navAction: {
            nav: 'knowledge',
            knowledgeTarget: {
              tab: 'explore',
              exploreSubTab: 'templates',
              templateQuery: tpl.title,
            },
          },
        },
        `${tpl.id} ${tpl.title}`,
        `${tpl.category} ${tpl.purpose}`
      );
    }
  }

  if (sources.templateItems) {
    for (const tpl of sources.templateItems) {
      const fallbackDomain =
        sources.knowledgeDomains.find((d) => d.id === tpl.domain) ??
        sources.knowledgeDomains[0];
      pushResult(
        {
          id: `eng-tpl-${tpl.id}`,
          type: `工程模板 · 0${tpl.domain}`,
          title: tpl.title,
          data: { kind: 'domain', payload: fallbackDomain },
          navAction: {
            nav: 'knowledge',
            knowledgeTarget: {
              tab: 'explore',
              exploreSubTab: 'templates',
              templateQuery: tpl.title,
            },
          },
        },
        `${tpl.id} ${tpl.title}`,
        tpl.module
      );
    }
  }

  for (const l of sources.archLayers) {
    pushResult(
      {
        id: `arch-${l.id}`,
        type: '系统架构层',
        title: `${l.name} — ${l.stack}`,
        data: { kind: 'arch', payload: l },
      },
      `${l.name} ${l.stack}`,
      l.detail
    );
  }

  for (const c of sources.caseStudySteps) {
    pushResult(
      {
        id: `case-${c.id}`,
        type: '团长订单助手（演练）',
        title: `${c.id}. ${c.title} · ${c.subtitle}`,
        data: { kind: 'caseStep', payload: c },
      },
      `${c.title} ${c.subtitle}`,
      c.tech
    );
  }

  if (sources.projectTutorials) {
    const fallbackCase = sources.caseStudySteps[0];
    for (const tut of sources.projectTutorials) {
      pushResult(
        {
          id: `tutorial-${tut.id}`,
          type: `保姆级教程 · #${tut.no} ${tut.difficulty}`,
          title: `${tut.shortTitle}（${tut.category} · ${tut.steps.length}步）`,
          data: { kind: 'caseStep', payload: fallbackCase },
          navAction: {
            nav: 'projects',
            projectsTarget: {
              subTab: 'tutorial',
              tutorialId: tut.id,
              stepNo: 1,
            },
          },
        },
        `保姆级教程 ${tut.title} ${tut.shortTitle} ${tut.category} ${tut.techStack.join(' ')}`,
        `${tut.tagline} ${tut.whatYouBuild}`
      );
      for (const step of tut.steps) {
        pushResult(
          {
            id: `tutorial-${tut.id}-s${step.stepNo}`,
            type: `教程步骤 · #${tut.no} Step ${step.stepNo}`,
            title: `${tut.shortTitle}：${step.title}`,
            data: { kind: 'caseStep', payload: fallbackCase },
            navAction: {
              nav: 'projects',
              projectsTarget: {
                subTab: 'tutorial',
                tutorialId: tut.id,
                stepNo: step.stepNo,
              },
            },
          },
          `${tut.shortTitle} ${step.title} ${step.codeSnippet.filename}`,
          `${step.goal} ${step.verifyCommandOrCheck}`
        );
      }
    }
  }

  for (const d of sources.deliveryStages) {
    pushResult(
      {
        id: `delivery-${d.id}`,
        type: '开发交付流水线',
        title: `${d.title}${d.subtitle}`,
        data: { kind: 'delivery', payload: d },
      },
      `${d.title} ${d.subtitle}`,
      d.detail
    );
  }

  if (sources.terminalCommands) {
    const fallbackStage = sources.deliveryStages[0];
    for (const tc of sources.terminalCommands) {
      const cmdLineText = [
        tc.commands.macos.cmd,
        tc.commands.linux.cmd,
        tc.commands.powershell.cmd,
        tc.commands.cmd.cmd,
      ].join(' ');
      pushResult(
        {
          id: `terminal-${tc.id}`,
          type: '终端命令 · 跨系统',
          title: tc.title,
          data: { kind: 'delivery', payload: fallbackStage },
          navAction: {
            nav: 'delivery',
            deliveryTarget: {
              tab: 'terminal',
              terminalQuery: tc.title,
            },
          },
        },
        `${tc.title} ${tc.keywords.join(' ')} ${cmdLineText}`,
        `${tc.scenario} ${tc.tip}`
      );
    }
  }

  if (sources.realKnowledgeItems) {
    for (const k of sources.realKnowledgeItems) {
      pushResult(
        {
          id: `repo-${k.id}`,
          type: `真实条目 · ${k.id}`,
          title: k.title,
          data: { kind: 'knowledgeItem', payload: { id: k.id } },
        },
        `${k.id} ${k.title}`,
        `${k.category} ${k.summary}`
      );
    }
  }

  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  return scored.slice(0, limit).map((s) => s.item);
}

export function formatCurrency(value: number): string {
  return `¥${Math.round(value).toLocaleString('zh-CN')}`;
}
