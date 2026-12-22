export type SubjectKey =
  | 'chinese'
  | 'math'
  | 'english'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'history'
  | 'geography'
  | 'politics';

export type SubjectModuleKey = 'units' | 'wordCards' | 'dictation' | 'knowledge' | 'practice';

export interface SubjectConfig {
  /** 路由参数使用的学科 key */
  key: SubjectKey;
  /** 学科中文名，同时作为接口 subject 参数值 */
  label: string;
  /** 展示顺序，越小越靠前 */
  order: number;
  /** 学科主题色 */
  color: string;
  /** SubjectIcon 内部图标映射 key */
  iconKey: string;
  /** 学科主页展示的模块入口 */
  modules: readonly SubjectModuleKey[];
  /** 掌握度 0..3 的展示文案 */
  masteryLabels: readonly [string, string, string, string];
  /** 无内容时提示文案 */
  emptyHint: string;
}

const GENERAL_MASTERY_LABELS = ['未学', '理解', '会做', '熟练'] as const;
const ENGLISH_MASTERY_LABELS = ['未学', '认识', '会拼', '会用'] as const;

/** 全学科配置，9 学科全部平铺、不做分类；仅英语启用单词记忆卡与听音写词模块 */
export const SUBJECTS: readonly SubjectConfig[] = [
  {
    key: 'chinese',
    label: '语文',
    order: 1,
    color: '#e5484d',
    iconKey: 'chinese',
    modules: ['units'],
    masteryLabels: GENERAL_MASTERY_LABELS,
    emptyHint: '语文学科学习内容持续建设中',
  },
  {
    key: 'math',
    label: '数学',
    order: 2,
    color: '#1677ff',
    iconKey: 'math',
    modules: ['units'],
    masteryLabels: GENERAL_MASTERY_LABELS,
    emptyHint: '数学学科学习内容持续建设中',
  },
  {
    key: 'english',
    label: '英语',
    order: 3,
    color: '#3b82f6',
    iconKey: 'english',
    modules: ['units', 'wordCards', 'dictation'],
    masteryLabels: ENGLISH_MASTERY_LABELS,
    emptyHint: '英语学科暂无学习内容',
  },
  {
    key: 'physics',
    label: '物理',
    order: 4,
    color: '#7c3aed',
    iconKey: 'physics',
    modules: ['units'],
    masteryLabels: GENERAL_MASTERY_LABELS,
    emptyHint: '物理学科学习内容持续建设中',
  },
  {
    key: 'chemistry',
    label: '化学',
    order: 5,
    color: '#0f9d8a',
    iconKey: 'chemistry',
    modules: ['units'],
    masteryLabels: GENERAL_MASTERY_LABELS,
    emptyHint: '化学学科学习内容持续建设中',
  },
  {
    key: 'biology',
    label: '生物',
    order: 6,
    color: '#1a9e5c',
    iconKey: 'biology',
    modules: ['units'],
    masteryLabels: GENERAL_MASTERY_LABELS,
    emptyHint: '生物学科学习内容持续建设中',
  },
  {
    key: 'history',
    label: '历史',
    order: 7,
    color: '#b7791f',
    iconKey: 'history',
    modules: ['units'],
    masteryLabels: GENERAL_MASTERY_LABELS,
    emptyHint: '历史学科学习内容持续建设中',
  },
  {
    key: 'geography',
    label: '地理',
    order: 8,
    color: '#0284c7',
    iconKey: 'geography',
    modules: ['units'],
    masteryLabels: GENERAL_MASTERY_LABELS,
    emptyHint: '地理学科学习内容持续建设中',
  },
  {
    key: 'politics',
    label: '道德与法治',
    order: 9,
    color: '#c2410c',
    iconKey: 'politics',
    modules: ['units'],
    masteryLabels: GENERAL_MASTERY_LABELS,
    emptyHint: '道德与法治学科学习内容持续建设中',
  },
];

export const SUBJECT_MAP: Record<SubjectKey, SubjectConfig> = SUBJECTS.reduce(
  (map, subject) => ({ ...map, [subject.key]: subject }),
  {} as Record<SubjectKey, SubjectConfig>,
);

/** 按路由 param 解析学科配置，非法或指定不存在时返回 undefined */
export function resolveSubject(key: string | undefined | null): SubjectConfig | undefined {
  if (!key) return undefined;
  return SUBJECT_MAP[key as SubjectKey];
}

/** 按学科中文名（接口 subject 字段）反查学科配置 */
export function findSubjectByLabel(label: string | undefined | null): SubjectConfig | undefined {
  if (!label) return undefined;
  return SUBJECTS.find((subject) => subject.label === label);
}
