import type { ReactNode } from 'react';
import { SafeArea } from 'antd-mobile';
import { useNavigate } from 'react-router';

interface PageHeaderProps {
  title: string;
  /** 返回目标路由；传入后显示返回按钮并固定回到逻辑上级 */
  backTo?: string;
  extra?: ReactNode;
}

/**
 * 二级页面顶部栏：固定吸顶，包含顶部安全区、返回按钮、标题与可选右侧操作。
 */
export function PageHeader({ title, backTo, extra }: PageHeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-100 bg-white/95 shadow-card backdrop-blur">
      <SafeArea position="top" />
      <div className="mx-auto flex h-12 max-w-[720px] items-center gap-1 px-2">
        {backTo ? (
          <button
            type="button"
            aria-label="返回"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent p-0 text-slate-700 transition-transform duration-150 active:scale-95 active:bg-slate-100"
            onClick={() => navigate(backTo)}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M15 5 8 12l7 7" />
            </svg>
          </button>
        ) : (
          <span className="w-2 shrink-0" />
        )}
        <h1 className="m-0 min-w-0 flex-1 truncate text-base font-semibold text-slate-800">
          {title}
        </h1>
        {extra ? <div className="shrink-0">{extra}</div> : <span className="w-2 shrink-0" />}
      </div>
    </header>
  );
}
