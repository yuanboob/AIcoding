import type { ParsedOrder, ParsedSku, SkuSummaryItem } from '../types/panorama';

interface SkuCatalogEntry {
  keywords: string[];
  name: string;
  unit: string;
  price: number;
}

const SKU_CATALOG: SkuCatalogEntry[] = [
  { keywords: ['苹果', '红富士'], name: '红富士苹果', unit: '箱', price: 58 },
  { keywords: ['葡萄', '阳光玫瑰'], name: '阳光玫瑰葡萄', unit: '提', price: 48 },
  { keywords: ['鸡蛋', '土鸡蛋'], name: '生态土鸡蛋', unit: '盒', price: 32 },
  { keywords: ['碱水', '碱水面包'], name: '手作碱水面包', unit: '袋', price: 24 },
  { keywords: ['芝士', '巴斯克'], name: '巴斯克芝士蛋糕', unit: '个', price: 68 },
  { keywords: ['吐司'], name: '厚切生吐司', unit: '条', price: 28 },
];

const CN_NUM_MAP: Record<string, number> = {
  一: 1,
  两: 2,
  二: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function maskPhoneNumber(phone: string): string {
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

/**
 * Deterministic Chinese group-buy text parser used by the Order Assistant simulator.
 */
export function parseRawOrders(sourceText: string): ParsedOrder[] {
  const lines = sourceText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line, idx) => {
    const phoneMatch = line.match(/1[3-9]\d{9}/);
    const phone = phoneMatch ? maskPhoneNumber(phoneMatch[0]) : '待补全';
    const cleanedName =
      line.replace(/^\d+[.、\s]*/, '').split(/[\s，,]/)[0] || `团员${idx + 1}`;

    const matchedSkus: ParsedSku[] = [];
    for (const sku of SKU_CATALOG) {
      const hit = sku.keywords.find((kw) => line.includes(kw));
      if (!hit) continue;
      const escaped = escapeRegex(hit);
      const afterMatch = line.match(
        new RegExp(`${escaped}[^\\d一两二三四五六七八九]{0,4}([1-9一两二三四五六七八九])`)
      );
      const beforeMatch = line.match(
        new RegExp(`([1-9一两二三四五六七八九])[箱提盒袋个条份]?[^\\s，,+]{0,2}${escaped}`)
      );
      const rawQty = afterMatch?.[1] || beforeMatch?.[1] || '1';
      const qty = CN_NUM_MAP[rawQty] ?? (Number(rawQty) || 1);
      matchedSkus.push({ name: sku.name, qty, unit: sku.unit, price: sku.price });
    }

    if (matchedSkus.length === 0) {
      matchedSkus.push({ name: '自定义团购商品', qty: 1, unit: '份', price: 59 });
    }

    const amount = matchedSkus.reduce((sum, s) => sum + s.qty * s.price, 0);

    return {
      id: `ORD-${String(idx + 1).padStart(2, '0')}`,
      user: cleanedName.slice(0, 6),
      phone,
      skus: matchedSkus,
      amount,
      status: phone === '待补全' ? '缺手机号' : '已校验',
    };
  });
}

export function aggregateSkuSummary(orders: ParsedOrder[]): SkuSummaryItem[] {
  const map = new Map<string, SkuSummaryItem>();
  for (const order of orders) {
    for (const sku of order.skus) {
      const existing = map.get(sku.name);
      if (existing) {
        existing.qty += sku.qty;
        existing.subtotal += sku.qty * sku.price;
      } else {
        map.set(sku.name, {
          name: sku.name,
          qty: sku.qty,
          unit: sku.unit,
          subtotal: sku.qty * sku.price,
        });
      }
    }
  }
  return Array.from(map.values());
}

export function formatPickingListText(
  orders: ParsedOrder[],
  skuSummary: SkuSummaryItem[]
): string {
  const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
  const summaryLines = skuSummary.map(
    (s) => `- ${s.name}：${s.qty}${s.unit}（¥${s.subtotal}）`
  );
  return `【团长订单助手 · 供应商采购单】\n订单数：${orders.length} 笔 | 总营收：¥${totalRevenue}\n${summaryLines.join('\n')}`;
}
