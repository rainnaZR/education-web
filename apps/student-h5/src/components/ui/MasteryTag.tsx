import { findSubjectByLabel, resolveSubject } from '@education/common';

interface MasteryTagProps {
  mastery: number;
  /** 学科 key 或中文名；用于读取学科 masteryLabels 文案 */
  subject: string;
  size?: 'sm' | 'md';
}

const STYLE_BY_MASTERY: Record<number, string> = {
  0: 'bg-slate-100 text-slate-500',
  1: 'bg-blue-50 text-primary',
  2: 'bg-green-50 text-green-600',
  3: 'bg-green-100 text-green-700',
};

/**
 * 掌握度标签：按学科模板文案展示 0 未学 / 1 理解(认识) / 2 会做(会拼) / 3 熟练(会用)。
 */
export function MasteryTag({ mastery, subject, size = 'sm' }: MasteryTagProps) {
  const config = resolveSubject(subject) ?? findSubjectByLabel(subject);
  const level = Math.min(3, Math.max(0, Math.round(mastery)));
  const label = config?.masteryLabels[level] ?? ['未学', '理解', '会做', '熟练'][level];
  const style = STYLE_BY_MASTERY[level] ?? STYLE_BY_MASTERY[0];
  const sizeClass = size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]';

  return (
    <span className={`inline-flex shrink-0 items-center rounded-full ${sizeClass} ${style}`}>
      {label}
    </span>
  );
}
