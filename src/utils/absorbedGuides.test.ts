import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  DOMAIN_PRINCIPLE_GUIDES,
  SCALING_LADDER_GROUPS,
  CROSS_BORDER_TAX_CHECKLIST,
  ORDER_BACKEND_BLUEPRINT,
  GOLDEN_EVAL_SPEC,
  REFINED_NODE_TO_DOMAIN,
} from '../data/absorbedGuidesData.ts';
import { COVERAGE_ROWS } from '../data/coverageMatrixData.ts';
import { GAP_REFINED_NODES } from '../data/repoSynthesisData.ts';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';

describe('absorbedGuidesData integrity & no dangling GAP references', () => {
  it('references only verified knowledge IDs from REAL_KNOWLEDGE_BY_ID', () => {
    const missing: string[] = [];

    const checkIds = (label: string, ids: string[]) => {
      for (const id of ids) {
        if (!REAL_KNOWLEDGE_BY_ID[id]) {
          missing.push(`${label}: ${id}`);
        }
      }
    };

    for (const g of DOMAIN_PRINCIPLE_GUIDES) {
      checkIds(`DOMAIN_PRINCIPLE_GUIDES[${g.id}]`, g.knowledgeIds);
    }
    for (const s of SCALING_LADDER_GROUPS) {
      checkIds(`SCALING_LADDER_GROUPS[${s.id}]`, s.knowledgeIds);
    }
    checkIds('ORDER_BACKEND_BLUEPRINT', ORDER_BACKEND_BLUEPRINT.knowledgeIds);
    checkIds('GOLDEN_EVAL_SPEC', GOLDEN_EVAL_SPEC.knowledgeIds);

    assert.deepEqual(missing, [], `Missing knowledge IDs: ${missing.join(', ')}`);
  });

  it('maps all 7 GAP_REFINED_NODES to valid domains 1..8', () => {
    assert.equal(GAP_REFINED_NODES.length, 7);
    const mappedKeys = Object.keys(REFINED_NODE_TO_DOMAIN).sort();
    const expectedKeys = GAP_REFINED_NODES.map((n) => n.key).sort();
    assert.deepEqual(mappedKeys, expectedKeys);

    for (const [id, domainId] of Object.entries(REFINED_NODE_TO_DOMAIN)) {
      assert.ok(domainId >= 1 && domainId <= 8, `${id} has invalid domainId ${domainId}`);
    }
  });

  it('contains complete absorbed sections and zero unmapped coverage rows', () => {
    assert.equal(DOMAIN_PRINCIPLE_GUIDES.length, 5);
    assert.equal(SCALING_LADDER_GROUPS.length, 3);
    assert.ok(CROSS_BORDER_TAX_CHECKLIST.length >= 4);
    assert.ok(ORDER_BACKEND_BLUEPRINT.errorCodes.length >= 5);
    assert.ok(ORDER_BACKEND_BLUEPRINT.integrationTests.length >= 5);
    assert.equal(GOLDEN_EVAL_SPEC.buckets.length, 6);

    const unmapped = COVERAGE_ROWS.filter((r) => r.status === '待补充知识');
    assert.deepEqual(
      unmapped.map((r) => r.id),
      [],
      'All coverage rows should be mapped after absorbing gaps into modules'
    );
  });

  it('has no dangling GAP-01..06 pointers in UI-facing modules and bridge data', () => {
    const filesToCheck = [
      'src/components/views/RoadmapView.tsx',
      'src/data/fullstackMapData.ts',
      'src/data/deliveryOpsData.ts',
      'src/data/prototypeKnowledgeBridge.ts',
      'src/data/masterSpecData.ts',
      'src/data/zhidaCloudCaseData.ts',
    ];

    const violations: string[] = [];
    const pattern = /GAP-0[1-6]/g;

    for (const rel of filesToCheck) {
      const content = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf-8');
      const matches = content.match(pattern);
      if (matches) {
        violations.push(`${rel}: ${matches.join(', ')}`);
      }
    }

    assert.deepEqual(violations, [], `Found dangling GAP refs: ${violations.join(' | ')}`);
  });
});
