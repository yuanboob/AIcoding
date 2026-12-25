import { STORAGE_KEYS } from '../data/panoramaData';
import { EXTRA_STORAGE_KEYS } from './learningSystem';

export const BACKUP_SCHEMA_VERSION = 1 as const;
export const BACKUP_FORMAT_TAG = 'alvibecoding-learning-backup' as const;

export const APP_WATCHLIST_KEY = 'alvibecoding_watchlist_v2';
export const APP_TOOL_REVIEWS_KEY = 'alvibecoding_tool_reviews_v1';
export const APP_BIZ_WORKBENCH_KEY = 'alvibecoding_biz_workbench_v1';

export const BACKUP_STORAGE_KEYS = [
  STORAGE_KEYS.theme,
  STORAGE_KEYS.sops,
  STORAGE_KEYS.modules,
  APP_WATCHLIST_KEY,
  APP_TOOL_REVIEWS_KEY,
  APP_BIZ_WORKBENCH_KEY,
  EXTRA_STORAGE_KEYS.projectWorkbench,
  EXTRA_STORAGE_KEYS.templateDrafts,
  EXTRA_STORAGE_KEYS.projectTutorials,
  EXTRA_STORAGE_KEYS.dailyReview,
] as const;

export type BackupStorageKey = (typeof BACKUP_STORAGE_KEYS)[number];

export interface BackupPayload {
  format: typeof BACKUP_FORMAT_TAG;
  version: typeof BACKUP_SCHEMA_VERSION;
  exportedAt: string;
  data: Partial<Record<BackupStorageKey, string>>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const ALLOWED_KEY_SET = new Set<string>(BACKUP_STORAGE_KEYS);
const MAX_VALUE_LENGTH = 500_000;

export function buildBackupPayload(
  storage: Pick<StorageLike, 'getItem'>,
  now: Date = new Date()
): BackupPayload {
  const data: Partial<Record<BackupStorageKey, string>> = {};
  for (const key of BACKUP_STORAGE_KEYS) {
    const raw = storage.getItem(key);
    if (typeof raw === 'string' && raw.length > 0) {
      data[key] = raw;
    }
  }
  return {
    format: BACKUP_FORMAT_TAG,
    version: BACKUP_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    data,
  };
}

export function serializeBackup(storage: Pick<StorageLike, 'getItem'>): string {
  return JSON.stringify(buildBackupPayload(storage), null, 2);
}

function isValidSerializedValue(key: BackupStorageKey, raw: string): boolean {
  if (raw.length > MAX_VALUE_LENGTH) return false;
  if (key === STORAGE_KEYS.theme) {
    return raw === 'light' || raw === 'dark';
  }
  try {
    const parsed = JSON.parse(raw);
    if (
      key === STORAGE_KEYS.sops ||
      key === STORAGE_KEYS.modules ||
      key === APP_WATCHLIST_KEY
    ) {
      return Array.isArray(parsed) && parsed.every((item) => typeof item === 'string');
    }
    return parsed !== null && typeof parsed === 'object';
  } catch {
    return false;
  }
}

export function parseAndValidateBackup(
  rawJson: string
): { ok: true; payload: BackupPayload; keyCount: number } | { ok: false; error: string } {
  if (!rawJson || rawJson.length > 3_000_000) {
    return { ok: false, error: '备份文件为空或体积超出限制' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'JSON 格式无法解析，请确认选择了正确的备份文件' };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: '备份数据结构无效' };
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.format !== BACKUP_FORMAT_TAG) {
    return { ok: false, error: '不是 Alvibecoding 学习进度备份文件' };
  }
  if (obj.version !== BACKUP_SCHEMA_VERSION) {
    return { ok: false, error: `不支持的备份版本：${String(obj.version)}` };
  }
  if (!obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) {
    return { ok: false, error: '备份文件缺少有效 data 字段' };
  }

  const sanitized: Partial<Record<BackupStorageKey, string>> = {};
  for (const [key, value] of Object.entries(obj.data as Record<string, unknown>)) {
    if (!ALLOWED_KEY_SET.has(key)) continue;
    if (typeof value !== 'string') continue;
    const typedKey = key as BackupStorageKey;
    if (!isValidSerializedValue(typedKey, value)) {
      return { ok: false, error: `备份字段 ${key} 内容校验失败` };
    }
    sanitized[typedKey] = value;
  }

  const keyCount = Object.keys(sanitized).length;
  if (keyCount === 0) {
    return { ok: false, error: '备份文件中没有可恢复的有效学习记录' };
  }

  return {
    ok: true,
    keyCount,
    payload: {
      format: BACKUP_FORMAT_TAG,
      version: BACKUP_SCHEMA_VERSION,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      data: sanitized,
    },
  };
}

export function applyBackupPayload(
  payload: BackupPayload,
  storage: Pick<StorageLike, 'setItem'>
): number {
  let restored = 0;
  for (const key of BACKUP_STORAGE_KEYS) {
    const val = payload.data[key];
    if (typeof val === 'string') {
      storage.setItem(key, val);
      restored += 1;
    }
  }
  return restored;
}
