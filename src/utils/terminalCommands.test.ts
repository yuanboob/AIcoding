import assert from 'node:assert/strict';
import test from 'node:test';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex.ts';
import {
  SHELL_SYNTAX_COMPARE_ROWS,
  TERMINAL_CATEGORIES,
  TERMINAL_COMMAND_ENTRIES,
  TERMINAL_OS_LIST,
} from '../data/terminalCommandsData.ts';
import {
  ARCHITECTURE_LAYERS,
  CASE_STUDY_STEPS,
  DELIVERY_STAGES,
  KNOWLEDGE_DOMAINS,
  LIFECYCLE_STEPS,
} from '../data/panoramaData.ts';
import { buildSearchResults } from './metrics.ts';
import {
  filterTerminalCommands,
  formatTerminalCommandsMarkdown,
  getCommandForOs,
  getTerminalCategoryCounts,
  getTerminalRiskCounts,
  validateTerminalCatalog,
} from './terminalCommands.ts';

test('TERMINAL_COMMAND_ENTRIES passes integrity validation and references valid 431 IDs', () => {
  const validIds = new Set(Object.keys(REAL_KNOWLEDGE_BY_ID));
  const errors = validateTerminalCatalog(TERMINAL_COMMAND_ENTRIES, validIds);
  assert.deepEqual(errors, [], `终端命令数据存在问题:\n${errors.join('\n')}`);
  assert.equal(TERMINAL_OS_LIST.length, 4);
  assert.equal(TERMINAL_CATEGORIES.length, 10);
  assert.ok(TERMINAL_COMMAND_ENTRIES.length >= 65);
  assert.ok(SHELL_SYNTAX_COMPARE_ROWS.length >= 6);
});

test('every category has at least two curated command entries', () => {
  const counts = getTerminalCategoryCounts(TERMINAL_COMMAND_ENTRIES);
  for (const cat of TERMINAL_CATEGORIES) {
    assert.ok((counts[cat.id] ?? 0) >= 2, `分类 ${cat.id} 条目不足 2 条`);
  }
});

test('risk counts sum to total and danger commands include warnings', () => {
  const risks = getTerminalRiskCounts(TERMINAL_COMMAND_ENTRIES);
  assert.equal(risks.safe + risks.modify + risks.danger, TERMINAL_COMMAND_ENTRIES.length);
  assert.ok(risks.safe > 0 && risks.modify > 0 && risks.danger > 0);
  for (const entry of TERMINAL_COMMAND_ENTRIES.filter((e) => e.risk === 'danger')) {
    assert.ok(entry.warning && entry.warning.length >= 10, `${entry.id} warning 过短`);
  }
});

test('filterTerminalCommands filters accurately by category, risk, and cross-OS keywords', () => {
  const portHits = filterTerminalCommands(TERMINAL_COMMAND_ENTRIES, { query: '端口' });
  assert.ok(portHits.some((e) => e.id === 'tc-port-check'));

  const psHits = filterTerminalCommands(TERMINAL_COMMAND_ENTRIES, { query: 'Get-NetTCPConnection' });
  assert.ok(psHits.some((e) => e.id === 'tc-port-check'));

  const cmdHits = filterTerminalCommands(TERMINAL_COMMAND_ENTRIES, { query: 'robocopy' });
  assert.ok(cmdHits.some((e) => e.id === 'tc-sync-dir'));

  const dangerOnly = filterTerminalCommands(TERMINAL_COMMAND_ENTRIES, { risk: 'danger' });
  assert.ok(dangerOnly.length >= 4);
  assert.ok(dangerOnly.every((e) => e.risk === 'danger'));

  const shortcutsOnly = filterTerminalCommands(TERMINAL_COMMAND_ENTRIES, {
    category: 'shortcuts',
  });
  assert.ok(shortcutsOnly.every((e) => e.category === 'shortcuts'));

  const portCmd = getCommandForOs(
    TERMINAL_COMMAND_ENTRIES.find((e) => e.id === 'tc-port-check')!,
    'cmd'
  );
  assert.ok(portCmd.cmd.includes('netstat -ano'));

  const netDiag = filterTerminalCommands(TERMINAL_COMMAND_ENTRIES, { category: 'network-diag' });
  assert.ok(netDiag.length >= 12);
  assert.ok(netDiag.some((e) => e.id === 'tc-traceroute'));
  assert.ok(netDiag.some((e) => e.id === 'tc-tcpdump-capture'));

  const sshOps = filterTerminalCommands(TERMINAL_COMMAND_ENTRIES, { category: 'ssh-ops' });
  assert.ok(sshOps.length >= 10);
  assert.ok(sshOps.some((e) => e.id === 'tc-ssh-copy-id'));
  assert.ok(sshOps.some((e) => e.id === 'tc-ssh-known-hosts'));
});

test('buildSearchResults indexes terminal commands with delivery deep-link target', () => {
  const sources = {
    lifecycleSteps: LIFECYCLE_STEPS,
    knowledgeDomains: KNOWLEDGE_DOMAINS,
    archLayers: ARCHITECTURE_LAYERS,
    caseStudySteps: CASE_STUDY_STEPS,
    deliveryStages: DELIVERY_STAGES,
    terminalCommands: TERMINAL_COMMAND_ENTRIES,
  };

  const robocopyHits = buildSearchResults('robocopy', sources);
  assert.ok(
    robocopyHits.some(
      (r) =>
        r.navAction?.nav === 'delivery' &&
        r.navAction?.deliveryTarget?.tab === 'terminal'
    )
  );

  const lsofHits = buildSearchResults('lsof', sources);
  assert.ok(lsofHits.some((r) => r.navAction?.deliveryTarget?.tab === 'terminal'));

  const sshCopyIdHits = buildSearchResults('ssh-copy-id', sources);
  assert.equal(sshCopyIdHits[0]?.id, 'terminal-tc-ssh-copy-id');

  const tracerouteHits = buildSearchResults('traceroute', sources);
  assert.equal(tracerouteHits[0]?.id, 'terminal-tc-traceroute');
});

test('filterTerminalCommands supports bookmarks and formatTerminalCommandsMarkdown exports cleanly', () => {
  const pinned = filterTerminalCommands(TERMINAL_COMMAND_ENTRIES, {
    onlyBookmarked: true,
    bookmarkedIds: ['tc-ssh-copy-id', 'tc-traceroute'],
  });
  assert.equal(pinned.length, 2);

  const singleMd = formatTerminalCommandsMarkdown(pinned, 'linux');
  assert.ok(singleMd.includes('# Linux (bash) 终端命令速查清单'));
  assert.ok(singleMd.includes('ssh-copy-id'));
  assert.ok(!singleMd.includes('### Windows PowerShell'));

  const compareMd = formatTerminalCommandsMarkdown(pinned.slice(0, 1), 'compare');
  assert.ok(compareMd.includes('### macOS (zsh)'));
  assert.ok(compareMd.includes('### Windows PowerShell'));
  assert.ok(compareMd.includes('### Windows CMD'));
});
