import { Outlet, useLocation } from 'react-router';
import { SafeArea } from 'antd-mobile';
import { BottomTabBar, type TabKey } from '@/components/ui/BottomTabBar';

function resolveActiveTab(pathname: string): TabKey {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/subjects')) return 'learn';
  if (pathname.startsWith('/review')) return 'review';
  return 'me';
}

/**
 * 一级页面外壳：承载 4 个 Tab 页面并显示底部 BottomTabBar，内容区底部预留安全间距。
 */
export function TabLayout() {
  const location = useLocation();
  const activeKey = resolveActiveTab(location.pathname);

  return (
    <div className="min-h-[100dvh] bg-[#f5f5f5] bg-gradient-to-b from-[#eef6ff] via-[#f5f5f5] to-[#fff8ef]">
      <SafeArea position="top" />
      <main
        className="mx-auto w-full max-w-[720px] px-4 pt-4"
        style={{ paddingBottom: 'calc(56px + env(safe-area-inset-bottom) + 16px)' }}
      >
        <Outlet />
      </main>
      <BottomTabBar activeKey={activeKey} />
    </div>
  );
}
