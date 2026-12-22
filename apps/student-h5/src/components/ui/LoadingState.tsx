interface LoadingStateProps {
  variant?: 'list' | 'card' | 'cards';
}

/**
 * 统一加载骨架屏：列表 / 单卡 / 网格三种形态，避免首屏空白。
 */
export function LoadingState({ variant = 'list' }: LoadingStateProps) {
  const blockClass = 'animate-pulse rounded-badge bg-slate-200/70';

  if (variant === 'card') {
    return (
      <div className="rounded-card bg-white p-4 shadow-card" role="status" aria-label="加载中">
        <div className={`h-5 w-2/5 ${blockClass}`} />
        <div className={`mt-3 h-4 w-4/5 ${blockClass}`} />
        <div className={`mt-2 h-4 w-3/5 ${blockClass}`} />
      </div>
    );
  }

  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-3 gap-2.5" role="status" aria-label="加载中">
        {Array.from({ length: 9 }, (_, index) => (
          <div key={index} className={`h-[102px] rounded-panel ${blockClass}`} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3" role="status" aria-label="加载中">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="rounded-card bg-white p-4 shadow-card">
          <div className={`h-4 w-1/2 ${blockClass}`} />
          <div className={`mt-2 h-3 w-4/5 ${blockClass}`} />
        </div>
      ))}
    </div>
  );
}
