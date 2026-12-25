import type {
  TerminalCategoryId,
  TerminalCommandEntry,
  TerminalOsId,
  TerminalRiskLevel,
} from '../data/terminalCommandsData';

export interface TerminalFilterOptions {
  category?: 'all' | TerminalCategoryId;
  risk?: 'all' | TerminalRiskLevel;
  query?: string;
  onlyBookmarked?: boolean;
  bookmarkedIds?: Set<string> | string[];
}

export function filterTerminalCommands(
  entries: TerminalCommandEntry[],
  options: TerminalFilterOptions = {}
): TerminalCommandEntry[] {
  const { category = 'all', risk = 'all', query = '', onlyBookmarked = false, bookmarkedIds } =
    options;
  const q = query.trim().toLowerCase();
  const bookmarkSet =
    bookmarkedIds instanceof Set ? bookmarkedIds : new Set(bookmarkedIds ?? []);

  return entries.filter((entry) => {
    if (onlyBookmarked && !bookmarkSet.has(entry.id)) return false;
    if (category !== 'all' && entry.category !== category) return false;
    if (risk !== 'all' && entry.risk !== risk) return false;
    if (!q) return true;

    const haystacks = [
      entry.id,
      entry.title,
      entry.scenario,
      entry.tip,
      entry.warning ?? '',
      entry.category,
      ...entry.keywords,
      entry.commands.macos.cmd,
      entry.commands.macos.note ?? '',
      entry.commands.linux.cmd,
      entry.commands.linux.note ?? '',
      entry.commands.powershell.cmd,
      entry.commands.powershell.note ?? '',
      entry.commands.cmd.cmd,
      entry.commands.cmd.note ?? '',
    ];

    return haystacks.some((h) => h.toLowerCase().includes(q));
  });
}

const OS_EXPORT_LABELS: Record<TerminalOsId, { label: string; lang: string }> = {
  macos: { label: 'macOS (zsh)', lang: 'bash' },
  linux: { label: 'Linux (bash)', lang: 'bash' },
  powershell: { label: 'Windows PowerShell', lang: 'powershell' },
  cmd: { label: 'Windows CMD', lang: 'cmd' },
};

export function formatTerminalCommandsMarkdown(
  entries: TerminalCommandEntry[],
  viewMode: 'compare' | TerminalOsId
): string {
  const heading =
    viewMode === 'compare'
      ? '# 跨系统终端命令速查清单（四系统对照）'
      : `# ${OS_EXPORT_LABELS[viewMode].label} 终端命令速查清单`;
  const sections = entries.map((entry) => {
    const lines: string[] = [`## ${entry.title}`, '', `> ${entry.scenario}`];
    if (entry.warning) {
      lines.push('', `> **高危提示**：${entry.warning}`);
    }
    const osTargets: TerminalOsId[] =
      viewMode === 'compare' ? ['macos', 'linux', 'powershell', 'cmd'] : [viewMode];
    for (const os of osTargets) {
      const meta = OS_EXPORT_LABELS[os];
      const variant = entry.commands[os];
      lines.push('', `### ${meta.label}`, `\`\`\`${meta.lang}`, variant.cmd, '```');
      if (variant.note) lines.push(`- 备注：${variant.note}`);
    }
    lines.push('', `- 提示：${entry.tip}`);
    return lines.join('\n');
  });
  return [heading, '', ...sections].join('\n\n').trim();
}

export function getCommandForOs(entry: TerminalCommandEntry, os: TerminalOsId) {
  return entry.commands[os];
}

export function getTerminalRiskCounts(entries: TerminalCommandEntry[]): Record<TerminalRiskLevel, number> {
  return entries.reduce(
    (acc, item) => {
      acc[item.risk] += 1;
      return acc;
    },
    { safe: 0, modify: 0, danger: 0 }
  );
}

export function getTerminalCategoryCounts(
  entries: TerminalCommandEntry[]
): Record<TerminalCategoryId, number> {
  const counts = {} as Record<TerminalCategoryId, number>;
  for (const item of entries) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts;
}

export function validateTerminalCatalog(
  entries: TerminalCommandEntry[],
  validKnowledgeIds: Set<string>
): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const osList: TerminalOsId[] = ['macos', 'linux', 'powershell', 'cmd'];

  for (const entry of entries) {
    if (seenIds.has(entry.id)) errors.push(`重复 ID: ${entry.id}`);
    seenIds.add(entry.id);

    if (!entry.title.trim()) errors.push(`${entry.id}: 缺少标题`);
    if (!entry.scenario.trim()) errors.push(`${entry.id}: 缺少场景说明`);
    if (!entry.tip.trim()) errors.push(`${entry.id}: 缺少提示`);
    if (entry.risk === 'danger' && !entry.warning?.trim()) {
      errors.push(`${entry.id}: 高危命令缺少 warning 风险提示`);
    }
    if (entry.knowledgeIds.length === 0) {
      errors.push(`${entry.id}: 缺少关联 knowledgeIds`);
    }
    for (const kid of entry.knowledgeIds) {
      if (!validKnowledgeIds.has(kid)) {
        errors.push(`${entry.id}: 引用了不存在的知识 ID "${kid}"`);
      }
    }
    for (const os of osList) {
      if (!entry.commands[os]?.cmd.trim()) {
        errors.push(`${entry.id}: 缺少 ${os} 命令`);
      }
    }
  }

  return errors;
}
