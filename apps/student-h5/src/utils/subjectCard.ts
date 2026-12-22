import type { CSSProperties } from 'react';
import type { SubjectConfig } from '@education/common';

/**
 * 学科卡片精致贴纸样式：
 * 学科亮色渐变打底 + 顶部白色柔光高光 + 轻描边 + 柔和双层阴影，
 * 减少厚重多层投影，保持 9 张卡片色彩独立又统一。
 */
export function buildSubjectCardStyle(subject: SubjectConfig): CSSProperties {
  return {
    background: [
      'linear-gradient(150deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.18) 40%, rgba(255,255,255,0) 72%)',
      `linear-gradient(155deg, ${subject.cardBg} 0%, ${subject.cardBg} 55%, ${subject.color}26 100%)`,
    ].join(', '),
    border: '1px solid rgba(255, 255, 255, 0.86)',
    boxShadow: [
      'inset 0 1px 0 rgba(255, 255, 255, 0.95)',
      `inset 0 -2px 6px ${subject.color}12`,
      `0 1px 0 ${subject.color}24`,
      `0 6px 14px ${subject.color}1c`,
    ].join(', '),
  };
}
