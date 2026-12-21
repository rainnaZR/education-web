export const TOKEN_KEY = 'token';
export const USER_KEY = 'user';

/** 全学科列表，顺序用于学科筛选与展示 */
export const SUBJECT_OPTIONS = [
  '语文',
  '数学',
  '英语',
  '物理',
  '化学',
  '生物',
  '历史',
  '地理',
  '道德与法治',
] as const;

/** 英语学科标识（单词专项模块仅归属该学科） */
export const ENGLISH_SUBJECT = '英语';

export type SubjectName = (typeof SUBJECT_OPTIONS)[number];
