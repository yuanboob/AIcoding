import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BUSINESS_FLOW_CASES,
} from '../data/businessFlowsData';
import { ZHIDA_FLOWS } from '../data/zhidaCloudCaseData';
import {
  computeSequenceArrow,
  ORDER_FLOW_TO_LAB,
  ZHIDA_FLOW_TO_LAB,
} from './flowGeometry';

test('computeSequenceArrow computes accurate forward, return, and self-loop lane positions', () => {
  const fwd = computeSequenceArrow(0, 2, 5);
  assert.equal(fwd.direction, 'forward');
  assert.equal(fwd.startPct, 10);
  assert.equal(fwd.endPct, 50);
  assert.equal(fwd.leftPct, 10);
  assert.equal(fwd.widthPct, 40);

  const ret = computeSequenceArrow(4, 1, 5);
  assert.equal(ret.direction, 'return');
  assert.equal(ret.startPct, 90);
  assert.equal(ret.endPct, 30);
  assert.equal(ret.leftPct, 30);
  assert.equal(ret.widthPct, 60);

  const self = computeSequenceArrow(2, 2, 5);
  assert.equal(self.direction, 'self');
  assert.equal(self.widthPct, 0);
  assert.equal(self.startPct, 50);
});

test('computeSequenceArrow clamps out-of-range participant indices safely', () => {
  const clamped = computeSequenceArrow(-1, 99, 4);
  assert.equal(clamped.fromIdx, 0);
  assert.equal(clamped.toIdx, 3);
  assert.equal(clamped.direction, 'forward');
  assert.equal(clamped.leftPct, 12.5);
  assert.equal(clamped.widthPct, 75);
});

test('all Order Assistant and Zhida Cloud flows map cleanly to interactive sandboxes and valid participants', () => {
  for (const flow of BUSINESS_FLOW_CASES) {
    assert.ok(
      ORDER_FLOW_TO_LAB[flow.id as keyof typeof ORDER_FLOW_TO_LAB],
      `missing lab mapping for order flow ${flow.id}`
    );
    const ids = new Set(flow.participants.map((p) => p.id));
    for (const step of flow.steps) {
      assert.ok(ids.has(step.from), `unknown from participant ${step.from} in ${flow.id}`);
      assert.ok(ids.has(step.to), `unknown to participant ${step.to} in ${flow.id}`);
    }
  }

  for (const flow of ZHIDA_FLOWS) {
    assert.ok(
      ZHIDA_FLOW_TO_LAB[flow.id],
      `missing lab mapping for zhida flow ${flow.id}`
    );
    const ids = new Set(flow.participants.map((p) => p.id));
    for (const step of flow.steps) {
      assert.ok(ids.has(step.from), `unknown from participant ${step.from} in ${flow.id}`);
      assert.ok(ids.has(step.to), `unknown to participant ${step.to} in ${flow.id}`);
    }
  }
});
