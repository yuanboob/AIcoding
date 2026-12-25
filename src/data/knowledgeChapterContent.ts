/**
 * 知识体系正文展开层（只读聚合 REAL_KNOWLEDGE_ITEMS + ITEM_INDEX + ORIGINAL_SECTIONS）
 * - 不复制或篡改 431 锁定库条目，只提供按领域/模块、按阶段主归属模块的精准聚合与标题清洗
 */
import {
  REAL_KNOWLEDGE_BY_ID,
  type RealKnowledgeItem,
} from './realKnowledgeIndex.ts';
import { ITEM_INDEX } from './repoItemIndex.ts';
import type { OriginalSection } from './repoOriginalSections.ts';

export const SHORT_STAGE_NAMES: Record<number, string> = {
  0: '计算机与编程地基',
  1: '网页基础',
  2: '前端工程化',
  3: '后端与契约',
  4: '数据库与向量',
  5: '文档与数据处理',
  6: '服务部署',
  7: '工程化与可观测',
  8: 'AI 产品工程',
  9: '运营与可靠性',
};

/**
 * 清洗小节标题中与 secId 重复的前缀（如 `2-2` + `2. TypeScript...` 或 `p1-xxx` + `p1-xxx 标题`）
 */
export function formatSectionHeading(sec: OriginalSection): {
  code: string;
  cleanTitle: string;
} {
  let cleanTitle = sec.title.trim();
  const escapedId = sec.secId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // 去掉与 secId 完全一致的前缀
  cleanTitle = cleanTitle.replace(new RegExp(`^${escapedId}\\s*[:：·\\-]?\\s*`), '');
  // 去掉 `1. ` / `12. ` 这类重复序号
  cleanTitle = cleanTitle.replace(/^\d+\.\s*/, '');
  return {
    code: sec.secId,
    cleanTitle: cleanTitle.trim() || sec.title,
  };
}

export interface EnrichedKnowledgeEntry {
  item: RealKnowledgeItem;
  domainId: number;
  moduleName: string;
}

const STAGE_PRIMARY_MODULES: Record<number, string[]> = {
  0: ['操作系统', '编程基础与思维', '计算机原理', '开发环境'],
  1: ['网络基础', '开放互联网与数据基础', 'Web 前端'],
  2: ['前端框架与工程化', 'Web 前端', '实时通信 / 桌面与移动端'],
  3: [
    '后端开发',
    'API 开发',
    '身份与权限',
    '后端架构',
    '系统分析与架构',
    '软件工程基础',
    '架构决策',
    '第三方集成',
  ],
  4: ['数据库与数据访问', '数据架构', '知识库工程与 RAG'],
  5: ['知识库工程与 RAG', '文件系统与后台任务', '多模态'],
  6: ['服务器与容器化', '云平台与网络域名', '环境管理', '版本管理与构建发布'],
  7: [
    '软件测试',
    '软件质量与工程治理',
    'AI 代码验证',
    '安全工程与数据安全',
    '供应链安全',
    'AI 安全',
    '可靠性工程',
  ],
  8: [
    '大模型基础',
    '模型使用与 Prompt 应用',
    '知识库工程与 RAG',
    'Agent 应用与工作流',
    'AI 评测',
    '多模态',
    'AI 安全与成本优化',
  ],
  9: ['监控运维与故障恢复', '成本管理与持续演进', '持续运营与商业化（子层）', '可靠性工程'],
};

const LEVEL_RANK: Record<string, number> = {
  必备: 0,
  常用: 1,
  进阶: 2,
  选修: 3,
};

const ALL_ENTRIES: EnrichedKnowledgeEntry[] = ITEM_INDEX.map((row) => {
  const item = REAL_KNOWLEDGE_BY_ID[row[0]];
  return item
    ? {
        item,
        domainId: row[5],
        moduleName: row[6],
      }
    : null;
}).filter((e): e is EnrichedKnowledgeEntry => e !== null);

/**
 * 获取某领域（1-8）下全部真实知识条目，按 module 分组并按「必备→常用→进阶→选修」排序
 */
export function getDomainKnowledgeGroups(domainId: number): Array<{
  moduleName: string;
  entries: EnrichedKnowledgeEntry[];
}> {
  const map = new Map<string, EnrichedKnowledgeEntry[]>();
  for (const entry of ALL_ENTRIES) {
    if (entry.domainId !== domainId) continue;
    const list = map.get(entry.moduleName) ?? [];
    list.push(entry);
    map.set(entry.moduleName, list);
  }
  return [...map.entries()]
    .map(([moduleName, entries]) => ({
      moduleName,
      entries: [...entries].sort(
        (a, b) => (LEVEL_RANK[a.item.level] ?? 9) - (LEVEL_RANK[b.item.level] ?? 9)
      ),
    }))
    .sort((a, b) => b.entries.length - a.entries.length);
}

/**
 * 获取某阶段（0-9）直接对应的真实知识条目（基于 ITEM_INDEX 的模块归属精准映射，去重并按等级排序）
 */
export function getStageKnowledgeEntries(stageNo: number): EnrichedKnowledgeEntry[] {
  const targetModules = new Set(STAGE_PRIMARY_MODULES[stageNo] ?? []);
  if (targetModules.size === 0) return [];
  const seen = new Set<string>();
  const matched: EnrichedKnowledgeEntry[] = [];
  for (const entry of ALL_ENTRIES) {
    if (!targetModules.has(entry.moduleName)) continue;
    if (seen.has(entry.item.id)) continue;
    seen.add(entry.item.id);
    matched.push(entry);
  }
  return matched.sort(
    (a, b) => (LEVEL_RANK[a.item.level] ?? 9) - (LEVEL_RANK[b.item.level] ?? 9)
  );
}

export function getStageKnowledgeModules(stageNo: number): string[] {
  return STAGE_PRIMARY_MODULES[stageNo] ?? [];
}
