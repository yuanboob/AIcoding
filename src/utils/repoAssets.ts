import {
  BIZ_MODES,
  BIZ_QUESTIONS,
  type BizModeDetail,
} from '../data/repoBizDetailData.ts';
import { ITEM_INDEX, type ItemRow } from '../data/repoItemIndex.ts';
import { SEARCH_ALIASES } from '../data/repoSearchAliases.ts';

const ITEM_INDEX_MAP: Record<string, ItemRow> = Object.fromEntries(
  ITEM_INDEX.map((row) => [row[0], row])
);

export function getItemIndexMeta(id: string): {
  domainNo: number;
  moduleName: string;
  sourceFile: string;
  basis: string;
} | null {
  const row = ITEM_INDEX_MAP[id];
  if (!row) return null;
  return {
    domainNo: row[5],
    moduleName: row[6],
    sourceFile: row[7],
    basis: row[9],
  };
}

/**
 * 结合 254 条同义词别名索引扩展搜索词（例如搜“赚钱”可命中“变现/定价/收款/获客”）
 */
export function expandSearchTerms(query: string): string[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return [];
  const terms = new Set<string>([clean]);

  const directAliases = SEARCH_ALIASES[query.trim()] ?? SEARCH_ALIASES[clean];
  if (directAliases) {
    for (const a of directAliases) terms.add(a.toLowerCase());
  }

  const isCompoundAsciiCmd = /^[a-z0-9._-]+$/i.test(clean) && /[-_.]/.test(clean);

  for (const [key, list] of Object.entries(SEARCH_ALIASES)) {
    const kLow = key.toLowerCase();
    const isAsciiKey = /^[a-z0-9._-]+$/i.test(kLow);
    const reverseMatch =
      !isCompoundAsciiCmd &&
      clean.includes(kLow) &&
      (isAsciiKey ? kLow.length >= 3 && clean === kLow : kLow.length >= 2);
    if (clean.length >= 2 && (kLow.includes(clean) || reverseMatch)) {
      terms.add(kLow);
      for (const a of list) terms.add(a.toLowerCase());
    }
    if (terms.size >= 14) break;
  }

  return Array.from(terms);
}

/**
 * 提取模板正文中的 {{变量}} 占位符（去重保序）
 */
export function extractTemplateVars(body: string): string[] {
  const seen = new Set<string>();
  const vars: string[] = [];
  const re = /\{\{([^{}]+)\}\}/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(body)) !== null) {
    const key = match[1].trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      vars.push(key);
    }
  }
  return vars;
}

/**
 * 使用用户输入值替换模板 {{变量}}（未填者保留原占位符）
 */
export function renderTemplateBody(
  body: string,
  values: Record<string, string>
): string {
  return body.replace(/\{\{([^{}]+)\}\}/g, (raw, inner) => {
    const key = String(inner).trim();
    const val = values[key]?.trim();
    return val ? val : raw;
  });
}

/**
 * 基于六模式诊断作答记录计算推荐商业模式
 */
export function scoreBusinessModeDiagnosis(
  answers: Record<string, number>
): { mode: BizModeDetail; score: number; ranking: Array<{ mode: BizModeDetail; score: number }> } | null {
  const answeredKeys = Object.keys(answers);
  if (answeredKeys.length === 0) return null;

  const totals: Record<string, number> = {};
  for (const m of BIZ_MODES) totals[m.key] = 0;

  for (const q of BIZ_QUESTIONS) {
    const optIdx = answers[q.id];
    if (typeof optIdx !== 'number') continue;
    const opt = q.options[optIdx];
    if (!opt) continue;
    for (const [modeKey, pts] of Object.entries(opt.scores)) {
      if (modeKey in totals) {
        totals[modeKey] += pts;
      }
    }
  }

  const ranking = BIZ_MODES.map((mode) => ({ mode, score: totals[mode.key] ?? 0 })).sort(
    (a, b) => b.score - a.score
  );

  return {
    mode: ranking[0].mode,
    score: ranking[0].score,
    ranking,
  };
}
