import { useMemo } from 'react';

interface Token {
  type: 'plain' | 'comment' | 'string' | 'keyword' | 'number' | 'flag';
  value: string;
}

const JS_KEYWORDS = new Set([
  'import', 'export', 'from', 'default', 'const', 'let', 'var', 'function', 'return',
  'async', 'await', 'try', 'catch', 'finally', 'throw', 'new', 'if', 'else', 'for',
  'while', 'of', 'in', 'switch', 'case', 'break', 'continue', 'type', 'interface',
  'extends', 'implements', 'true', 'false', 'null', 'undefined', 'void', 'readonly',
  'as', 'typeof', 'keyof', 'enum', 'class',
]);

const SQL_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
  'CREATE', 'TABLE', 'ALTER', 'DROP', 'INDEX', 'UNIQUE', 'PRIMARY', 'KEY', 'FOREIGN',
  'REFERENCES', 'NOT', 'NULL', 'DEFAULT', 'CHECK', 'BEGIN', 'COMMIT', 'ROLLBACK',
  'AND', 'OR', 'AS', 'ON', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'ORDER', 'BY', 'GROUP',
  'LIMIT', 'OFFSET', 'RETURNING', 'CONSTRAINT', 'CONFLICT', 'DO', 'NOTHING', 'INTEGER',
  'TEXT', 'BOOLEAN', 'TIMESTAMP', 'TIMESTAMPTZ', 'UUID', 'BIGINT', 'NUMERIC', 'JSONB',
  'EXISTS', 'CASCADE', 'USING', 'POLICY', 'ENABLE', 'ROW', 'LEVEL', 'SECURITY',
]);

const BASH_KEYWORDS = new Set([
  'git', 'docker', 'curl', 'npm', 'npx', 'pnpm', 'node', 'tsx', 'lsof', 'kill', 'cd',
  'ls', 'cat', 'echo', 'export', 'set', 'grep', 'ssh', 'scp', 'sudo', 'caddy', 'nginx',
  'psql', 'pg_dump', 'pg_restore', 'mkdir', 'cp', 'mv', 'rm', 'if', 'then', 'fi', 'for', 'do', 'done',
  'pwd', 'find', 'ln', 'head', 'tail', 'less', 'wc', 'jq', 'diff', 'whoami', 'id', 'groups',
  'chmod', 'chown', 'which', 'printenv', 'source', 'ss', 'netstat', 'ps', 'top', 'htop',
  'df', 'du', 'systemctl', 'journalctl', 'brew', 'apt', 'dnf', 'dig', 'ping', 'nc', 'hostname',
  'ipconfig', 'openssl', 'ufw', 'tar', 'zip', 'unzip', 'shasum', 'sha256sum', 'rsync', 'python3',
  'pip', 'open', 'xdg-open', 'sw_vers', 'uname', 'uptime', 'free', 'nproc', 'clear', 'history', 'tee',
  'traceroute', 'mtr', 'tcpdump', 'arp', 'ip', 'route', 'dscacheutil', 'killall', 'resolvectl',
  'awk', 'sort', 'uniq', 'timeout', 'ssh-keygen', 'ssh-copy-id', 'ssh-add', 'ssh-agent', 'sshd', 'umask',
]);

const PS_KEYWORDS = new Set([
  'Get-Location', 'Get-ChildItem', 'Set-Location', 'Invoke-Item', 'New-Item', 'Copy-Item',
  'Move-Item', 'Remove-Item', 'Get-Content', 'Select-String', 'Measure-Object', 'ConvertTo-Json',
  'Invoke-RestMethod', 'Compare-Object', 'Get-Command', 'Get-NetTCPConnection', 'Stop-Process',
  'Get-Process', 'Sort-Object', 'Select-Object', 'Get-PSDrive', 'Get-Service', 'Restart-Service',
  'Get-ComputerInfo', 'Test-NetConnection', 'Resolve-DnsName', 'Get-NetIPAddress', 'Where-Object',
  'Get-NetFirewallProfile', 'Compress-Archive', 'Expand-Archive', 'Get-FileHash', 'Clear-Host',
  'Get-History', 'Tee-Object', 'Get-NetRoute', 'Clear-DnsClientCache', 'Get-NetNeighbor',
  'Group-Object', 'Set-Service', 'Start-Service', 'pktmon', 'if', 'winget', 'wsl', 'git', 'docker',
  'node', 'npm', 'python', 'ssh', 'scp', 'ssh-keygen', 'ssh-add', 'robocopy', 'icacls', 'takeown',
  'curl.exe', 'whoami', 'pg_dump', 'nginx.exe',
]);

const CMD_KEYWORDS = new Set([
  'dir', 'cd', 'explorer', 'mkdir', 'copy', 'xcopy', 'move', 'rmdir', 'del', 'type', 'more',
  'findstr', 'find', 'fc', 'whoami', 'net', 'icacls', 'takeown', 'where', 'echo', 'set',
  'doskey', 'netstat', 'tasklist', 'taskkill', 'sort', 'fsutil', 'sc', 'systeminfo', 'curl',
  'ping', 'nslookup', 'ipconfig', 'ssh', 'scp', 'ssh-keygen', 'ssh-add', 'netsh', 'tar', 'certutil',
  'robocopy', 'tracert', 'route', 'arp', 'winget', 'node', 'npm', 'python', 'git', 'docker',
  'nginx.exe', 'pg_dump', 'wsl', 'cls', 'exit', 'mklink', 'powershell',
]);

function normalizeLang(language?: string): 'js' | 'sql' | 'bash' | 'yaml' | 'json' | 'md' | 'plain' {
  const l = (language ?? '').toLowerCase();
  if (['ts', 'tsx', 'js', 'jsx', 'typescript', 'javascript'].includes(l)) return 'js';
  if (['sql', 'postgres', 'postgresql'].includes(l)) return 'sql';
  if (['bash', 'sh', 'shell', 'zsh', 'powershell', 'pwsh', 'cmd', 'bat'].includes(l)) return 'bash';
  if (['yaml', 'yml', 'caddyfile', 'nginx', 'env', 'dotenv', 'toml', 'text'].includes(l)) return 'yaml';
  if (l === 'json') return 'json';
  if (['md', 'markdown'].includes(l)) return 'md';
  return 'plain';
}

function tokenizeLine(line: string, lang: ReturnType<typeof normalizeLang>): Token[] {
  if (lang === 'plain') return [{ type: 'plain', value: line }];

  // Full-line comments
  const trimmed = line.trimStart();
  if (
    (lang === 'js' && trimmed.startsWith('//')) ||
    (lang === 'sql' && trimmed.startsWith('--')) ||
    ((lang === 'bash' || lang === 'yaml') && trimmed.startsWith('#'))
  ) {
    return [{ type: 'comment', value: line }];
  }

  // Markdown headings / blockquotes
  if (lang === 'md') {
    if (trimmed.startsWith('#')) return [{ type: 'keyword', value: line }];
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\.\s/.test(trimmed)) {
      const m = line.match(/^(\s*(?:[-*]|\d+\.)\s)(.*)$/);
      if (m) {
        return [
          { type: 'flag', value: m[1] },
          { type: 'plain', value: m[2] },
        ];
      }
    }
    if (trimmed.startsWith('>')) return [{ type: 'comment', value: line }];
    return [{ type: 'plain', value: line }];
  }

  // Regex tokenizer — safe React spans only, never HTML strings
  const tokens: Token[] = [];
  const pattern =
    lang === 'js'
      ? /(\/\/.*$|`(?:\\.|[^`])*`|'(?:\\.|[^'])*'|"(?:\\.|[^"])*"|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b)/g
      : lang === 'sql'
      ? /(--.*$|'(?:''|[^'])*'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b)/g
      : lang === 'bash'
      ? /(#.*$|'(?:\\.|[^'])*'|"(?:\\.|[^"])*"|--?[A-Za-z][A-Za-z0-9_-]*|\b[A-Za-z_][A-Za-z0-9_-]*\b|\b\d+(?:\.\d+)?\b)/g
      : lang === 'json'
      ? /("(?:\\.|[^"])*"(?=\s*:)|"(?:\\.|[^"])*"|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?\b)/g
      : /(#.*$|'(?:\\.|[^'])*'|"(?:\\.|[^"])*"|^[A-Za-z0-9_.-]+(?=\s*[:=])|\b\d+(?:\.\d+)?\b)/g;

  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIdx) {
      tokens.push({ type: 'plain', value: line.slice(lastIdx, match.index) });
    }
    const raw = match[0];
    let type: Token['type'] = 'plain';

    if (
      (lang === 'js' && raw.startsWith('//')) ||
      (lang === 'sql' && raw.startsWith('--')) ||
      ((lang === 'bash' || lang === 'yaml') && raw.startsWith('#'))
    ) {
      type = 'comment';
    } else if (raw.startsWith('"') || raw.startsWith("'") || raw.startsWith('`')) {
      if (lang === 'json' && line.slice(match.index + raw.length).trimStart().startsWith(':')) {
        type = 'flag';
      } else {
        type = 'string';
      }
    } else if (lang === 'bash' && raw.startsWith('-')) {
      type = 'flag';
    } else if (lang === 'yaml' && match.index === line.search(/\S/) && line.slice(match.index + raw.length).trimStart().startsWith(':') || (lang === 'yaml' && line.slice(match.index + raw.length).startsWith('='))) {
      type = 'flag';
    } else if (/^-?\d+(\.\d+)?$/.test(raw)) {
      type = 'number';
    } else if (lang === 'js' && JS_KEYWORDS.has(raw)) {
      type = 'keyword';
    } else if (lang === 'sql' && SQL_KEYWORDS.has(raw.toUpperCase())) {
      type = 'keyword';
    } else if (
      lang === 'bash' &&
      (BASH_KEYWORDS.has(raw) || PS_KEYWORDS.has(raw) || CMD_KEYWORDS.has(raw))
    ) {
      type = 'keyword';
    } else if (lang === 'json' && (raw === 'true' || raw === 'false' || raw === 'null')) {
      type = 'keyword';
    }

    tokens.push({ type, value: raw });
    lastIdx = match.index + raw.length;
  }

  if (lastIdx < line.length) {
    tokens.push({ type: 'plain', value: line.slice(lastIdx) });
  }
  return tokens;
}

const TOKEN_CLASS: Record<Token['type'], string> = {
  plain: 'text-slate-100',
  comment: 'text-slate-400 italic',
  string: 'text-emerald-300',
  keyword: 'text-sky-300 font-semibold',
  number: 'text-amber-300',
  flag: 'text-indigo-300',
};

interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
  wrap?: boolean;
}

/**
 * Zero-dependency syntax-highlighted code block using pure React JSX spans.
 */
export function CodeBlock({ code, language, className = '', wrap = false }: CodeBlockProps) {
  const normalized = normalizeLang(language);
  const lines = useMemo(
    () => code.split('\n').map((line) => tokenizeLine(line, normalized)),
    [code, normalized]
  );

  return (
    <pre
      className={`p-4 text-[12px] leading-relaxed font-mono overflow-x-auto text-slate-100 ${
        wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
      } ${className}`}
    >
      <code>
        {lines.map((tokens, lineIdx) => (
          <span key={lineIdx} className="block min-h-[1.5em]">
            {tokens.length === 0 ? '\n' : null}
            {tokens.map((tok, tokIdx) => (
              <span key={tokIdx} className={TOKEN_CLASS[tok.type]}>
                {tok.value}
              </span>
            ))}
          </span>
        ))}
      </code>
    </pre>
  );
}
