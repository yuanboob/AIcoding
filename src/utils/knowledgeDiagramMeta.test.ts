import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARCHITECTURE_TRACES,
  DOMAIN_DIAGRAM_SPECS,
  FULLSTACK_NODE_BRIEFS,
  ROADMAP_LEARNING_PATHS,
  STAGE_FLOW_ANNOTATIONS,
} from '../data/knowledgeDiagramMeta.ts';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';

test('FULLSTACK_NODE_BRIEFS covers all 8 domains with concise non-empty labels', () => {
  for (let d = 1; d <= 8; d += 1) {
    const brief = FULLSTACK_NODE_BRIEFS[d];
    assert.ok(brief, `missing brief for domain ${d}`);
    assert.ok(brief.badge.trim().length > 0);
    assert.ok(brief.shortDesc.trim().length > 0 && brief.shortDesc.length <= 24);
    assert.ok(brief.layerRole.trim().length > 0);
  }
});

test('ARCHITECTURE_TRACES contain valid actors and step flows', () => {
  assert.ok(ARCHITECTURE_TRACES.length >= 4);
  for (const trace of ARCHITECTURE_TRACES) {
    assert.ok(trace.steps.length >= 3, `trace ${trace.id} needs >= 3 steps`);
    for (const step of trace.steps) {
      const valid = step.actor === 'user' || (step.actor >= 1 && step.actor <= 8);
      assert.ok(valid, `invalid actor in trace ${trace.id}: ${String(step.actor)}`);
      assert.ok(step.label.trim().length > 0);
      assert.ok(step.packet.trim().length > 0);
      assert.ok(step.detail.trim().length > 0);
    }
  }
});

test('DOMAIN_DIAGRAM_SPECS covers all 8 domains with valid real knowledge IDs', () => {
  for (let d = 1; d <= 8; d += 1) {
    const spec = DOMAIN_DIAGRAM_SPECS[d];
    assert.ok(spec, `missing diagram spec for domain ${d}`);
    assert.equal(spec.domainId, d);
    assert.ok(spec.nodes.length >= 4, `domain ${d} needs >= 4 diagram nodes`);
    assert.ok(spec.branch, `domain ${d} should declare a fallback/block/retry branch`);
    for (const node of spec.nodes) {
      assert.ok(node.roleDetail.trim().length >= 20);
      assert.ok(node.ioExample.trim().length > 0);
      assert.ok(node.pitfall.trim().length > 0);
      assert.ok(node.knowledgeIds.length > 0);
      for (const id of node.knowledgeIds) {
        assert.ok(
          REAL_KNOWLEDGE_BY_ID[id],
          `domain ${d} node ${node.title} references invalid knowledge ID: ${id}`
        );
      }
    }
  }
});

test('ROADMAP_LEARNING_PATHS and STAGE_FLOW_ANNOTATIONS cover stages 0..9 cleanly', () => {
  assert.ok(ROADMAP_LEARNING_PATHS.length >= 3);
  for (const preset of ROADMAP_LEARNING_PATHS) {
    assert.ok(preset.stages.length >= 5);
    for (const s of preset.stages) {
      assert.ok(s >= 0 && s <= 9);
    }
  }
  for (let s = 0; s <= 9; s += 1) {
    const notes = STAGE_FLOW_ANNOTATIONS[s];
    assert.ok(notes && notes.length === 4, `stage ${s} must have 4 flow annotations`);
    for (const n of notes) {
      assert.ok(n.deliverable.trim().length > 0);
      assert.ok(n.pitfall.trim().length > 0);
    }
  }
});
