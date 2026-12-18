/**
 * 归一化路径前缀：去掉末尾斜杠，根路径返回 '/'，并保证以 '/' 开头。
 */
export function normalizeBasePath(input: string): string {
  if (!input) return '/';
  let value = input.trim();
  if (!value.startsWith('/')) value = `/${value}`;
  value = value.replace(/\/+$/, '');
  return value === '' ? '/' : value;
}

/**
 * 校验登录后的回跳地址是否为站内安全路径，防止开放重定向。
 * 允许 /xxx、/xxx?y=1；拒绝 //evil.com、/\evil.com、http(s)://、javascript: 等。
 */
export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (!path) return false;
  if (!path.startsWith('/')) return false;
  if (path.startsWith('//')) return false;
  if (path.startsWith('/\\')) return false;
  return true;
}
