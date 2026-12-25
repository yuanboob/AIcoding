import type { ZhidaKbChunk } from '../data/zhidaCloudCaseData.ts';

export interface ZhidaRetrievalHit {
  chunk: ZhidaKbChunk;
  keywordScore: number;
  vectorScore: number;
  hybridScore: number;
}

export interface ZhidaSimulatedAnswer {
  query: string;
  refused: boolean;
  confidence: number;
  thresholdUsed: number;
  hits: ZhidaRetrievalHit[];
  allScored: ZhidaRetrievalHit[];
  answerText: string;
  promptTokens: number;
  completionTokens: number;
  estimatedCostCny: number;
}

export const ZHIDA_REFUSAL_THRESHOLD = 0.28;

function extractBigrams(text: string): Set<string> {
  const cleaned = text.toLowerCase().replace(/[\s，。？！、,.?!()（）"“”'‘’]/g, '');
  const set = new Set<string>();
  for (let i = 0; i < cleaned.length - 1; i += 1) {
    set.add(cleaned.slice(i, i + 2));
  }
  return set;
}

function scoreChunks(query: string, chunks: ZhidaKbChunk[]): ZhidaRetrievalHit[] {
  const qLower = query.trim().toLowerCase();
  if (!qLower) return [];

  const qBigrams = extractBigrams(qLower);

  const scored: ZhidaRetrievalHit[] = chunks.map((chunk) => {
    let kwHits = 0;
    for (const kw of chunk.keywords) {
      if (qLower.includes(kw.toLowerCase())) {
        kwHits += 1;
      }
    }
    const keywordScore = Math.min(1, kwHits / 2.2);

    const docBigrams = extractBigrams(`${chunk.docTitle} ${chunk.section} ${chunk.content}`);
    let overlap = 0;
    for (const bg of qBigrams) {
      if (docBigrams.has(bg)) overlap += 1;
    }
    const vectorScore =
      qBigrams.size > 0 ? Math.min(1, overlap / Math.max(4, qBigrams.size * 0.55)) : 0;

    const hybridScore = Number((keywordScore * 0.62 + vectorScore * 0.38).toFixed(2));
    return {
      chunk,
      keywordScore: Number(keywordScore.toFixed(2)),
      vectorScore: Number(vectorScore.toFixed(2)),
      hybridScore,
    };
  });

  return scored.sort((a, b) => b.hybridScore - a.hybridScore);
}

/**
 * 前端确定性混合检索模拟（非真实向量库 / 非真实 LLM 调用）
 * - keywordScore: 模拟 BM25 关键词命中
 * - vectorScore: 模拟语义向量余弦相似度（基于二元字符重合近似）
 * - hybridScore: RRF/加权融合分，低于阈值触发诚实拒答
 */
export function runDeterministicHybridSearch(
  query: string,
  chunks: ZhidaKbChunk[],
  topK = 2
): ZhidaRetrievalHit[] {
  return scoreChunks(query, chunks)
    .filter((item) => item.hybridScore > 0)
    .slice(0, topK);
}

export function buildSimulatedRagAnswer(
  query: string,
  chunks: ZhidaKbChunk[],
  opts?: { threshold?: number; topK?: number }
): ZhidaSimulatedAnswer {
  const cleanQuery = query.trim();
  const thresholdUsed = opts?.threshold ?? ZHIDA_REFUSAL_THRESHOLD;
  const topK = opts?.topK ?? 2;
  const allScored = scoreChunks(cleanQuery, chunks);
  const rawHits = allScored.filter((item) => item.hybridScore > 0).slice(0, topK);
  const topScore = rawHits[0]?.hybridScore ?? 0;
  const hits = rawHits.filter((h) => h.hybridScore >= thresholdUsed);
  const promptTokens = 180 + hits.reduce((sum, h) => sum + h.chunk.content.length, 0);

  if (hits.length === 0 || topScore < thresholdUsed) {
    const answerText = `当前企业知识库中未检索到足够相关的依据（最高匹配分低于拒答阈值 ${thresholdUsed.toFixed(2)}）。为避免产生幻觉，智答云已触发诚实拒答：建议换用业务关键词重试，或转接人工客服处理。`;
    const completionTokens = answerText.length;
    return {
      query: cleanQuery,
      refused: true,
      confidence: topScore,
      thresholdUsed,
      hits: [],
      allScored,
      answerText,
      promptTokens,
      completionTokens,
      estimatedCostCny: Number(((promptTokens * 0.002 + completionTokens * 0.006) / 1000).toFixed(5)),
    };
  }

  const lines = hits.map((hit, idx) => {
    const marker = `[${idx + 1}]`;
    return `${marker} 根据《${hit.chunk.docTitle}》（${hit.chunk.section}，P${hit.chunk.page}）：${hit.chunk.content}`;
  });

  const answerText = `基于已授权企业文档的确定性检索结果，整理如下：\n${lines.join('\n')}\n（点击下方引用编号可定位原文切片）`;
  const completionTokens = answerText.length;

  return {
    query: cleanQuery,
    refused: false,
    confidence: topScore,
    thresholdUsed,
    hits,
    allScored,
    answerText,
    promptTokens,
    completionTokens,
    estimatedCostCny: Number(((promptTokens * 0.002 + completionTokens * 0.006) / 1000).toFixed(5)),
  };
}
