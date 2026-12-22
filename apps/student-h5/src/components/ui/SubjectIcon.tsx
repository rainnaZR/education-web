import { findSubjectByLabel, resolveSubject } from '@education/common';

const ICON_PATHS: Record<string, string> = {
  chinese: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Zm3 4h8M8 12h8M8 16h5',
  math: 'M5 6h14M5 12h14M5 18h14M12 4v16M7 9l2 2-2 2M17 15l-2 2 2 2',
  english: 'M4 5h16v12H9l-5 4V5Zm4 4h8M8 12h5',
  physics: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5v4l3 2M4 12h2M18 12h2',
  chemistry: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 14h9',
  biology:
    'M12 21c5-2 8-5 8-10a8 8 0 0 0-16 0c0 5 3 8 8 10Zm0-15v12M8 10c1.5 0 3 1 4 2.5M16 10c-1.5 0-3 1-4 2.5',
  history: 'M12 7v5l3 2M4 12a8 8 0 1 0 2.3-5.6M4 5v4h4',
  geography:
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0c3-2.5 4.5-5.5 4.5-9S15 5.5 12 3M12 21c-3-2.5-4.5-5.5-4.5-9S9 5.5 12 3M4 12h16',
  politics: 'M12 3v18M5 9h14M6 9l-2 5a3 3 0 0 0 4 0L6 9Zm12 0-2 5a3 3 0 0 0 4 0l-2-5ZM8 21h8',
};

const FALLBACK_PATH = 'M5 5h14v14H5z';

interface SubjectIconProps {
  /** 可传学科 key（如 english）或中文名（如 英语） */
  subject: string;
  size?: number;
  className?: string;
}

/**
 * 学科图标：按学科主题色渲染浅色圆角底块 + 本地 SVG 线性图标，不依赖外部图标库。
 */
export function SubjectIcon({ subject, size = 44, className = '' }: SubjectIconProps) {
  const config = resolveSubject(subject) ?? findSubjectByLabel(subject);
  const color = config?.color ?? '#64748b';
  const iconKey = config?.iconKey ?? '';
  const path = ICON_PATHS[iconKey] ?? FALLBACK_PATH;
  const iconSize = Math.round(size * 0.54);

  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl ${className}`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${color}2b, ${color}10)`,
        color,
        boxShadow: `inset 0 0 0 1px ${color}14, 0 4px 12px ${color}1f`,
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width={iconSize}
        height={iconSize}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    </span>
  );
}
