export type SequenceDirection = 'forward' | 'return' | 'self';

export interface SequenceArrowGeometry {
  fromIdx: number;
  toIdx: number;
  direction: SequenceDirection;
  /** Center percentage (0–100) of the origin lifeline */
  startPct: number;
  /** Center percentage (0–100) of the target lifeline */
  endPct: number;
  /** Left edge percentage (0–100) of the spanning bar */
  leftPct: number;
  /** Width percentage (0–100) of the spanning bar */
  widthPct: number;
}

/**
 * Computes normalized horizontal lane percentages for a UML-style sequence diagram arrow.
 */
export function computeSequenceArrow(
  fromIdx: number,
  toIdx: number,
  participantCount: number
): SequenceArrowGeometry {
  const safeCount = Math.max(1, participantCount);
  const clamp = (idx: number) => {
    if (!Number.isFinite(idx) || idx < 0) return 0;
    if (idx >= safeCount) return safeCount - 1;
    return Math.floor(idx);
  };

  const safeFrom = clamp(fromIdx);
  const safeTo = clamp(toIdx);
  const centerPct = (idx: number) => ((idx + 0.5) / safeCount) * 100;

  const startPct = centerPct(safeFrom);
  const endPct = centerPct(safeTo);

  if (safeFrom === safeTo) {
    return {
      fromIdx: safeFrom,
      toIdx: safeTo,
      direction: 'self',
      startPct,
      endPct,
      leftPct: startPct,
      widthPct: 0,
    };
  }

  return {
    fromIdx: safeFrom,
    toIdx: safeTo,
    direction: safeTo > safeFrom ? 'forward' : 'return',
    startPct,
    endPct,
    leftPct: Math.min(startPct, endPct),
    widthPct: Math.abs(endPct - startPct),
  };
}

/**
 * Maps a flagship flow ID to the most relevant interactive principle sandbox lab.
 */
export const ORDER_FLOW_TO_LAB: Record<
  'login' | 'import' | 'create' | 'payment' | 'ai-report',
  { labId: 'http-flow' | 'idempotency' | 'tenant-isolation' | 'money-boundary' | 'context-gate'; label: string }
> = {
  login: { labId: 'tenant-isolation', label: '多租户隔离' },
  import: { labId: 'http-flow', label: 'HTTPS 请求链路' },
  create: { labId: 'money-boundary', label: '整数分算账' },
  payment: { labId: 'idempotency', label: '支付回调幂等' },
  'ai-report': { labId: 'context-gate', label: '验证决策门' },
};

export const ZHIDA_FLOW_TO_LAB: Record<
  'ingest' | 'rag-stream' | 'tenant-auth' | 'billing' | 'eval-ops',
  { labId: 'rag-cost' | 'zhida-chunking' | 'zhida-hybrid' | 'zhida-safety' | 'tenant-isolation'; label: string }
> = {
  ingest: { labId: 'zhida-chunking', label: '文档切块与滑窗' },
  'rag-stream': { labId: 'zhida-hybrid', label: '混合检索融合' },
  'tenant-auth': { labId: 'tenant-isolation', label: '多租户隔离' },
  billing: { labId: 'zhida-safety', label: '防注入与限流降级' },
  'eval-ops': { labId: 'rag-cost', label: 'RAG 阈值与成本' },
};
