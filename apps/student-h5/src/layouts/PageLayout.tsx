import type { ReactNode } from 'react';
import { SafeArea } from 'antd-mobile';
import { PageContainer } from '@/components/ui/PageContainer';
import { PageHeader } from '@/components/ui/PageHeader';

interface PageLayoutProps {
  title: string;
  backTo: string;
  extra?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * 二级页面外壳：吸顶 PageHeader + 内容容器 + 可选底部固定操作条；不渲染 BottomTabBar。
 */
export function PageLayout({ title, backTo, extra, footer, children }: PageLayoutProps) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f5] bg-gradient-to-b from-[#eef6ff] via-[#f5f5f5] to-[#fff8ef]">
      <PageHeader title={title} backTo={backTo} extra={extra} />
      <main className="flex-1 pt-3">
        <PageContainer>{children}</PageContainer>
      </main>
      {footer ? (
        <div
          className="sticky bottom-0 z-10 border-t border-slate-100 bg-white px-4 pt-3"
          style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto w-full max-w-[720px]">{footer}</div>
        </div>
      ) : (
        <SafeArea position="bottom" />
      )}
    </div>
  );
}
