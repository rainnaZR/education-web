import type { ReactNode } from 'react';

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * 页面内容容器：手机铺满左右留白，iPad/宽屏居中限宽 720px。
 */
export function PageContainer({ children, className = '' }: PageContainerProps) {
  return <div className={`mx-auto w-full max-w-[720px] px-4 pb-6 ${className}`}>{children}</div>;
}
