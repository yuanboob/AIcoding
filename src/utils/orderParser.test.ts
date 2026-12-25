import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateSkuSummary,
  formatPickingListText,
  maskPhoneNumber,
  parseRawOrders,
} from './orderParser';

test('maskPhoneNumber masks middle 4 digits cleanly', () => {
  assert.equal(maskPhoneNumber('13800138001'), '138****8001');
});

test('parseRawOrders extracts SKUs, quantities, masked phones, and amounts', () => {
  const input = `1. 张敏 13800138001 山东红富士苹果 2箱，阳光玫瑰葡萄 1提（放门卫）
2. 李强 13912345678 阳光玫瑰葡萄 3提，土鸡蛋 1盒`;
  const orders = parseRawOrders(input);

  assert.equal(orders.length, 2);
  assert.equal(orders[0].id, 'ORD-01');
  assert.equal(orders[0].user, '张敏');
  assert.equal(orders[0].phone, '138****8001');
  assert.equal(orders[0].status, '已校验');
  assert.equal(orders[0].amount, 2 * 58 + 1 * 48);

  assert.equal(orders[1].user, '李强');
  assert.equal(orders[1].amount, 3 * 48 + 1 * 32);
});

test('parseRawOrders handles Chinese numerals and flags missing phones', () => {
  const input = `1、老赵 红富士苹果两箱 放菜鸟驿站（未留电话）
3. 匿名团友 想要一箱苹果和一盒鸡蛋 晚点发手机号`;
  const orders = parseRawOrders(input);

  assert.equal(orders.length, 2);
  assert.equal(orders[0].status, '缺手机号');
  assert.equal(orders[0].phone, '待补全');
  assert.equal(orders[0].skus[0].name, '红富士苹果');
  assert.equal(orders[0].skus[0].qty, 2);
  assert.equal(orders[0].amount, 116);

  assert.equal(orders[1].status, '缺手机号');
  assert.equal(orders[1].skus.length, 2);
  assert.equal(orders[1].amount, 58 + 32);
});

test('parseRawOrders falls back to custom SKU when line has unknown item', () => {
  const orders = parseRawOrders('1. 王五 13811112222 神秘礼盒 1份');
  assert.equal(orders.length, 1);
  assert.equal(orders[0].skus[0].name, '自定义团购商品');
  assert.equal(orders[0].amount, 59);
  assert.equal(orders[0].status, '已校验');
});

test('aggregateSkuSummary and formatPickingListText consolidate orders accurately', () => {
  const orders = parseRawOrders(`1. 张敏 13800138001 红富士苹果 2箱
2. 李强 13912345678 红富士苹果 1箱 + 土鸡蛋 2盒`);
  const summary = aggregateSkuSummary(orders);

  assert.equal(summary.length, 2);
  const apple = summary.find((item) => item.name === '红富士苹果');
  assert.deepEqual(apple, { name: '红富士苹果', qty: 3, unit: '箱', subtotal: 174 });

  const text = formatPickingListText(orders, summary);
  assert.match(text, /订单数：2 笔/);
  assert.match(text, /总营收：¥238/);
  assert.match(text, /红富士苹果：3箱/);
});
