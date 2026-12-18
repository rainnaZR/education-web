export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface AppStorage {
  /** 读取指定 key，自动 JSON 解析；不存在或解析失败返回 null */
  get<T>(key: string): T | null;
  /** 写入指定 key，自动 JSON 序列化 */
  set<T>(key: string, value: T): void;
  /** 删除指定 key */
  remove(key: string): void;
  /** 仅清理当前前缀下的所有 key */
  clear(): void;
}

/**
 * 创建带前缀的本地存储封装，用于隔离同一域名下不同端的登录态与缓存。
 */
export function createStorage(prefix: string, driver?: StorageLike): AppStorage {
  const resolveDriver = (): StorageLike | null => {
    if (driver) return driver;
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
      return null;
    }
  };

  const fullKey = (key: string) => `${prefix}${key}`;

  return {
    get<T>(key: string): T | null {
      const storage = resolveDriver();
      if (!storage) return null;
      try {
        const raw = storage.getItem(fullKey(key));
        if (raw === null) return null;
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    },
    set<T>(key: string, value: T): void {
      const storage = resolveDriver();
      if (!storage) return;
      try {
        storage.setItem(fullKey(key), JSON.stringify(value));
      } catch {
        // 存储不可用或超出配额时静默失败，不影响主流程
      }
    },
    remove(key: string): void {
      const storage = resolveDriver();
      if (!storage) return;
      try {
        storage.removeItem(fullKey(key));
      } catch {
        // ignore
      }
    },
    clear(): void {
      const storage = resolveDriver();
      if (!storage) return;
      try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < storage.length; i += 1) {
          const key = storage.key(i);
          if (key && key.startsWith(prefix)) keysToRemove.push(key);
        }
        keysToRemove.forEach((key) => storage.removeItem(key));
      } catch {
        // ignore
      }
    },
  };
}
