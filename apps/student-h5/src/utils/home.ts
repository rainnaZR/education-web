import { DEFAULT_HOME_INSPIRATION, HOME_INSPIRATION_MESSAGES } from '@/constants';

/**
 * 从首页静态激励文案池中随机抽取一条；池为空时返回兜底文案。
 */
export function getRandomHomeInspiration(
  messages: readonly string[] = HOME_INSPIRATION_MESSAGES,
): string {
  const pool: readonly string[] = messages;
  if (pool.length === 0) return DEFAULT_HOME_INSPIRATION;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] ?? DEFAULT_HOME_INSPIRATION;
}
