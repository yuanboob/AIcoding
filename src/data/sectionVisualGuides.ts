import type { EnrichedKnowledgeEntry } from './knowledgeChapterContent.ts';
import { REAL_KNOWLEDGE_BY_ID, type RealKnowledgeItem } from './realKnowledgeIndex.ts';
import type { OriginalSection } from './repoOriginalSections.ts';
import { SECTION_VISUAL_GUIDES_A } from './sectionVisualGuidesA.ts';
import { SECTION_VISUAL_GUIDES_B } from './sectionVisualGuidesB.ts';
import { SECTION_VISUAL_GUIDES_C } from './sectionVisualGuidesC.ts';
import type { SectionVisualGuide } from './sectionVisualGuides.types.ts';

export * from './sectionVisualGuides.types.ts';

/** 全部 107 节（Stage 0–9 共 84 节 + 跨阶段专项 p1-* 共 23 节）定制图解注册表 */
export const SECTION_VISUAL_GUIDES: Record<string, SectionVisualGuide> = {
  ...SECTION_VISUAL_GUIDES_A,
  ...SECTION_VISUAL_GUIDES_B,
  ...SECTION_VISUAL_GUIDES_C,
};

export function getSectionVisualGuide(secId: string): SectionVisualGuide | undefined {
  return SECTION_VISUAL_GUIDES[secId];
}

/**
 * 为某个小节精选 2–4 条真实知识库关联条目：
 * 1. 优先采用经 unit test 校验的 relatedHints 真实 ID
 * 2. 若不足 limit 条，再按 keywords 与本阶段/全库真实条目打分补齐（绝不编造虚假 ID）
 */
export function getMatchedKnowledgeForSection(
  sec: OriginalSection,
  guide: SectionVisualGuide | undefined,
  stageEntries: EnrichedKnowledgeEntry[],
  limit = 4
): RealKnowledgeItem[] {
  const result: RealKnowledgeItem[] = [];
  const seen = new Set<string>();

  const pushItem = (item: RealKnowledgeItem | undefined) => {
    if (!item || seen.has(item.id) || result.length >= limit) return;
    seen.add(item.id);
    result.push(item);
  };

  if (guide?.relatedHints) {
    for (const id of guide.relatedHints) {
      pushItem(REAL_KNOWLEDGE_BY_ID[id]);
    }
  }

  if (result.length >= limit || stageEntries.length === 0) return result;

  const keywords = (guide?.keywords ?? []).map((k) => k.toLowerCase());
  const titleHint = sec.title.toLowerCase();

  const scored = stageEntries
    .filter((e) => !seen.has(e.item.id))
    .map((e) => {
      const hay = `${e.item.title} ${e.item.summary} ${e.moduleName}`.toLowerCase();
      let score = 0;
      for (const kw of keywords) {
        if (kw && hay.includes(kw)) score += 2;
      }
      if (e.item.title && titleHint.includes(e.item.title.toLowerCase().slice(0, 4))) {
        score += 1;
      }
      if (e.item.level === '必备') score += 0.3;
      return { item: e.item, score };
    })
    .filter((s) => s.score >= 2)
    .sort((a, b) => b.score - a.score);

  for (const s of scored) {
    pushItem(s.item);
    if (result.length >= limit) break;
  }

  return result;
}
