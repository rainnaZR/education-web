import type { CSSProperties, ReactNode } from 'react';

interface SectionCardProps {
  title?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

/**
 * 统一白色圆角卡片；传入 onClick 时渲染为整卡可点击按钮并带按压反馈。
 */
export function SectionCard({
  title,
  extra,
  children,
  onClick,
  className = '',
  style,
}: SectionCardProps) {
  const hasHeader = title !== undefined || extra !== undefined;
  const baseClass = 'rounded-card bg-white p-4 shadow-card transition-transform duration-150';

  const body = (
    <>
      {hasHeader && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title !== undefined ? (
            <h2 className="m-0 flex items-center gap-2 text-base font-semibold text-slate-800">
              <span className="inline-block h-2 w-2 rounded-full bg-[#1677ff]" aria-hidden />
              {title}
            </h2>
          ) : (
            <span />
          )}
          {extra ? <div className="shrink-0 text-xs text-slate-500">{extra}</div> : null}
        </div>
      )}
      {children}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={style}
        className={`block w-full cursor-pointer border-0 text-left active:scale-[0.99] active:bg-slate-50 ${baseClass} ${className}`}
      >
        {body}
      </button>
    );
  }

  return (
    <section style={style} className={`${baseClass} ${className}`}>
      {body}
    </section>
  );
}
