/**
 * 按设备本地时间返回问候语：
 * 05:00–11:59 早上好，12:00–17:59 下午好，其余时间晚上好。
 */
export function getTimeGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return '早上好';
  if (hour >= 12 && hour < 18) return '下午好';
  return '晚上好';
}

const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;

/**
 * 返回首页日期角标文案，例如「12月22日 周二」。
 */
export function getDateLabel(date: Date = new Date()): string {
  const weekday = WEEKDAY_LABELS[date.getDay()] ?? '';
  return `${date.getMonth() + 1}月${date.getDate()}日 ${weekday}`;
}
